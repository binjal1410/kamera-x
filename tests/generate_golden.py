import os
import zlib
import struct

def make_png(width, height, color):
    raw_data = b""
    for _ in range(height):
        raw_data += b"\x00"  # Filter type 0
        raw_data += bytes(color) * width
        
    png_data = b"\x89PNG\r\n\x1a\n"
    
    # IHDR chunk
    ihdr_data = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    png_data += struct.pack(">I", 13) + b"IHDR" + ihdr_data + struct.pack(">I", zlib.crc32(b"IHDR" + ihdr_data))
    
    # IDAT chunk
    compressed = zlib.compress(raw_data)
    png_data += struct.pack(">I", len(compressed)) + b"IDAT" + compressed + struct.pack(">I", zlib.crc32(b"IDAT" + compressed))
    
    # IEND chunk
    png_data += struct.pack(">I", 0) + b"IEND" + struct.pack(">I", zlib.crc32(b"IEND"))
    return png_data

os.makedirs("tests/fixtures/golden-images", exist_ok=True)
# Save original red PNG
with open("tests/fixtures/golden-images/original.png", "wb") as f:
    f.write(make_png(100, 100, (255, 0, 0)))

# Save expected vintage retro filter styled golden image (sepia shifted)
with open("tests/fixtures/golden-images/expected_retro.png", "wb") as f:
    f.write(make_png(100, 100, (120, 100, 80)))

print("Golden images generated successfully at tests/fixtures/golden-images/")
