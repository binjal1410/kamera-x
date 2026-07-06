import os
import argparse
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("model_converter")

try:
    import torch
    import torch.nn as nn
except ImportError:
    torch = None
    logger.warning("PyTorch is not installed. The converter script requires PyTorch to execute model exports.")

try:
    import onnx
    from onnxconverter_common import float16
except ImportError:
    onnx = None
    logger.warning("onnx or onnxconverter_common is not installed. Quantization will require these libraries.")

# Define a standard TransformerNet architecture for Fast Style Transfer (Johnson et al. 2016)
# so the script is self-contained and reproducible.
class ConvBlock(nn.Module) if torch else object:
    def __init__(self, in_channels, out_channels, kernel_size, stride):
        super().__init__()
        reflection_padding = kernel_size // 2
        self.reflection_pad = nn.ReflectionPad2d(reflection_padding)
        self.conv2d = nn.Conv2d(in_channels, out_channels, kernel_size, stride)

    def forward(self, x):
        out = self.reflection_pad(x)
        out = self.conv2d(out)
        return out

class ResidualBlock(nn.Module) if torch else object:
    def __init__(self, channels):
        super().__init__()
        self.conv1 = ConvBlock(channels, channels, kernel_size=3, stride=1)
        self.in1 = nn.InstanceNorm2d(channels, affine=True)
        self.conv2 = ConvBlock(channels, channels, kernel_size=3, stride=1)
        self.in2 = nn.InstanceNorm2d(channels, affine=True)
        self.relu = nn.ReLU()

    def forward(self, x):
        residual = x
        out = self.relu(self.in1(self.conv1(x)))
        out = self.in2(self.conv2(out))
        out = out + residual
        return out

class UpsampleBlock(nn.Module) if torch else object:
    def __init__(self, in_channels, out_channels, kernel_size, stride, upsample=2):
        super().__init__()
        self.upsample = upsample
        self.conv = ConvBlock(in_channels, out_channels, kernel_size, stride)

    def forward(self, x):
        x_upsampled = nn.functional.interpolate(x, scale_factor=self.upsample, mode='nearest')
        return self.conv(x_upsampled)

class TransformerNet(nn.Module) if torch else object:
    def __init__(self):
        super().__init__()
        # Initial convolution blocks
        self.conv1 = ConvBlock(3, 32, kernel_size=9, stride=1)
        self.in1 = nn.InstanceNorm2d(32, affine=True)
        self.conv2 = ConvBlock(32, 64, kernel_size=3, stride=2)
        self.in2 = nn.InstanceNorm2d(64, affine=True)
        self.conv3 = ConvBlock(64, 128, kernel_size=3, stride=2)
        self.in3 = nn.InstanceNorm2d(128, affine=True)
        # Residual blocks
        self.res1 = ResidualBlock(128)
        self.res2 = ResidualBlock(128)
        self.res3 = ResidualBlock(128)
        self.res4 = ResidualBlock(128)
        self.res5 = ResidualBlock(128)
        # Upsampling Blocks
        self.up1 = UpsampleBlock(128, 64, kernel_size=3, stride=1)
        self.in4 = nn.InstanceNorm2d(64, affine=True)
        self.up2 = UpsampleBlock(64, 32, kernel_size=3, stride=1)
        self.in5 = nn.InstanceNorm2d(32, affine=True)
        self.conv4 = ConvBlock(32, 3, kernel_size=9, stride=1)
        self.relu = nn.ReLU()

    def forward(self, x):
        out = self.relu(self.in1(self.conv1(x)))
        out = self.relu(self.in2(self.conv2(out)))
        out = self.relu(self.in3(self.conv3(out)))
        out = self.res1(out)
        out = self.res2(out)
        out = self.res3(out)
        out = self.res4(out)
        out = self.res5(out)
        out = self.relu(self.in4(self.up1(out)))
        out = self.relu(self.in5(self.up2(out)))
        out = self.conv4(out)
        return out

def convert_model(input_pt_path: str, output_onnx_path: str, quantize: bool = True):
    if not torch:
        logger.error("Cannot perform export: PyTorch is missing.")
        return False
        
    logger.info(f"Loading PyTorch checkpoint from: {input_pt_path}")
    model = TransformerNet()
    
    # Check if checkpoint exists
    if os.path.exists(input_pt_path):
        state_dict = torch.load(input_pt_path, map_location="cpu")
        # Remove saved deprecation configs if any
        for key in list(state_dict.keys()):
            if key not in model.state_dict():
                state_dict.pop(key)
        model.load_state_dict(state_dict)
    else:
        logger.warning(f"Checkpoint {input_pt_path} not found! Exporting an un-trained base model for verification.")

    model.eval()
    
    # Define dummy input matching model resolution (512x512 NCHW float32)
    dummy_input = torch.randn(1, 3, 512, 512, requires_grad=False)
    
    logger.info(f"Exporting model to ONNX format: {output_onnx_path}")
    os.makedirs(os.path.dirname(output_onnx_path) or ".", exist_ok=True)
    
    # Export to raw ONNX
    torch.onnx.export(
        model,
        dummy_input,
        output_onnx_path,
        export_params=True,
        opset_version=14,
        do_constant_folding=True,
        input_names=["input_image"],
        output_names=["output_image"],
        dynamic_axes={"input_image": {0: "batch_size"}, "output_image": {0: "batch_size"}}
    )
    
    # Apply float16 quantization if required
    if quantize:
        if not onnx:
            logger.error("ONNX library is missing. Skipping float16 quantization.")
            return True
            
        logger.info("Applying Float16 quantization to optimize for mobile GPU Execution...")
        try:
            onnx_model = onnx.load(output_onnx_path)
            # Convert to float16 weights
            onnx_model_fp16 = float16.convert_float_to_float16(onnx_model)
            onnx.save(onnx_model_fp16, output_onnx_path)
            
            size_mb = os.path.getsize(output_onnx_path) / (1024 * 1024)
            logger.info(f"Quantized model successfully saved! Size: {size_mb:.2f} MB")
        except Exception as q_err:
            logger.error(f"Quantization failed: {q_err}. Original float32 ONNX model preserved.")
            
    return True

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Convert and Quantize Fast Style Transfer model from PyTorch to ONNX.")
    parser.add_argument("--input", type=str, default="models/expressionism.pt", help="Path to PyTorch checkpoint (.pt)")
    parser.add_argument("--output", type=str, default="models/expressionism.onnx", help="Target path for ONNX model (.onnx)")
    parser.add_argument("--no-quantize", action="store_true", help="Disable float16 quantization")
    
    args = parser.parse_args()
    convert_model(args.input, args.output, quantize=not args.no_quantize)
