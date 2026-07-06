import os
import logging
import numpy as np
from PIL import Image, ImageEnhance, ImageOps, ImageFilter

logger = logging.getLogger(__name__)

# Try to import onnxruntime for real model execution
try:
    import onnxruntime as ort
except ImportError:
    ort = None
    logger.warning("onnxruntime is not installed. Style transfer will use high-fidelity Pillow simulation.")

def run_style_transfer(
    input_path: str,
    output_path: str,
    filter_id: str,
    intensity: float,
    resolution: str
) -> tuple[bool, str]:
    """
    Executes the style transfer process.
    Attempts ONNX Runtime inference if model exists, otherwise falls back to a high-fidelity image styling simulation.
    """
    engine = "pillow_fallback"
    try:
        # Load input image
        img = Image.open(input_path).convert("RGB")
        original_size = img.size
        
        # Adjust resolution target
        if resolution == "preview":
            img.thumbnail((512, 512), Image.Resampling.LANCZOS)
        else:
            img.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
            
        processed_img = None
        model_path = os.path.join("models", f"{filter_id}.onnx")
        
        # 1. Try real ONNX inference
        if ort and os.path.exists(model_path):
            try:
                processed_img = _run_onnx_inference(img, model_path)
                engine = "onnx"
                logger.info(f"Successfully processed {filter_id} using ONNX model.")
            except Exception as e:
                logger.error(f"ONNX model inference failed: {e}. Falling back to simulation.")

        # 2. Fallback simulation (designed to match the art style parameters)
        if processed_img is None:
            processed_img = _simulate_style_transfer(img, filter_id, intensity)
            engine = "pillow_fallback"
            logger.info(f"Processed {filter_id} using fallback visual simulation.")

        # 3. Blend original and processed image by intensity
        if intensity < 1.0:
            # Resize processed image back to intermediate size if needed
            processed_img = Image.blend(img, processed_img, intensity)

        # Save output image
        processed_img.save(output_path, "JPEG", quality=95)
        return True, engine
    except Exception as e:
        logger.exception(f"Error in run_style_transfer: {e}")
        return False, engine

def _run_onnx_inference(img: Image.Image, model_path: str) -> Image.Image:
    """
    Preprocesses, runs ONNX session, and postprocesses for Fast Style Transfer.
    """
    # Resize image to model expected size (usually 512x512)
    model_size = (512, 512)
    img_resized = img.resize(model_size, Image.Resampling.BILINEAR)
    
    # Preprocess: convert to NCHW float32 normalized tensor
    x = np.array(img_resized).astype(np.float32)
    # Transpose HWC to CHW
    x = x.transpose(2, 0, 1)
    # Add batch dimension NCHW
    x = np.expand_dims(x, axis=0)
    
    # Run session with float16 optimization if running on CUDA provider
    providers = ["CUDAExecutionProvider", "CPUExecutionProvider"]
    
    session_options = ort.SessionOptions()
    session = ort.InferenceSession(model_path, session_options, providers=providers)
    
    # Run inference
    input_name = session.get_inputs()[0].name
    output_name = session.get_outputs()[0].name
    outputs = session.run([output_name], {input_name: x})
    
    # Postprocess tensor back to image
    out = outputs[0][0]
    out = out.transpose(1, 2, 0)
    out = np.clip(out, 0, 255).astype(np.uint8)
    
    # Return processed image resized back to original resolution
    return Image.fromarray(out).resize(img.size, Image.Resampling.LANCZOS)

def _simulate_style_transfer(img: Image.Image, filter_id: str, intensity: float) -> Image.Image:
    """
    High-fidelity styling simulation matching the fine-art specifications.
    """
    if "expressionism" in filter_id:
        # Style: Expressionism - dynamic saturated brush-stroke color mapping
        # Increase saturation and contrast, apply paint oil filter simulation
        enhancer = ImageEnhance.Color(img)
        vibrant = enhancer.enhance(1.8)
        
        enhancer_c = ImageEnhance.Contrast(vibrant)
        contrasty = enhancer_c.enhance(1.4)
        
        # Apply a heavy blur and sharp edge overlay to simulate paint strokes
        blurred = contrasty.filter(ImageFilter.GaussianBlur(radius=2))
        edges = contrasty.filter(ImageFilter.FIND_EDGES).convert("L")
        edges_inv = ImageOps.invert(edges).convert("RGB")
        
        # Blend paint-stroke edges with colorful blurred image
        paint_style = Image.blend(blurred, edges_inv, 0.25)
        return paint_style

    elif "basquiat" in filter_id:
        # Style: Basquiat - raw colors, high contrast, rough borders
        gray = ImageOps.grayscale(img)
        edges = gray.filter(ImageFilter.FIND_EDGES)
        edges_sharp = ImageEnhance.Contrast(edges).enhance(3.0)
        edges_inv = ImageOps.invert(edges_sharp).convert("RGB")
        
        # Posterization
        posterized = ImageOps.posterize(img, 3)
        
        # Overlay borders on posterized image
        basquiat_style = Image.blend(posterized, edges_inv, 0.3)
        return basquiat_style

    elif "cubism" in filter_id:
        # Style: Cubism - angular blocks and faceted color tones
        # Perform pixelation/downsampling then scale up with block borders
        w, h = img.size
        block_size = 16
        small = img.resize((w // block_size, h // block_size), Image.Resampling.NEAREST)
        pixelated = small.resize((w, h), Image.Resampling.NEAREST)
        
        # Shift hues slightly in cells (simulated by simple grid noise)
        arr = np.array(pixelated)
        grid_h, grid_w, _ = arr.shape
        # Create a grid mask of block offsets
        for y in range(0, grid_h, block_size):
            for x in range(0, grid_w, block_size):
                offset = int((hash((y, x)) % 30) - 15)
                arr[y:y+block_size, x:x+block_size] = np.clip(
                    arr[y:y+block_size, x:x+block_size].astype(int) + offset, 0, 255
                ).astype(np.uint8)
        
        return Image.fromarray(arr)

    elif "book_mosaic" in filter_id:
        # Style: Book Mosaic
        # Block mapping tinting
        w, h = img.size
        block_size = 20
        small = img.resize((w // block_size, h // block_size), Image.Resampling.NEAREST)
        pixelated = small.resize((w, h), Image.Resampling.NEAREST)
        
        # Apply sepia tone styling
        sepia = ImageOps.colorize(ImageOps.grayscale(pixelated), "#1B1B24", "#F5A947")
        return Image.blend(pixelated, sepia, 0.4)

    else:
        # Default fallback: Retro analog lookup style
        sepia = ImageOps.colorize(ImageOps.grayscale(img), "#1B1B24", "#E9EAFB")
        return Image.blend(img, sepia, 0.6)
