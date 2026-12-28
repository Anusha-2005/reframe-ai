
from io import BytesIO
from PIL import Image, ImageOps, UnidentifiedImageError

SUPPORTED_FORMATS = {"JPEG", "PNG", "WEBP"}
MAX_FILE_SIZE = 10 * 1024 * 1024


def analyze_image(image_bytes: bytes) -> dict:

    if len(image_bytes) > MAX_FILE_SIZE:
        raise ValueError("Image exceeds the 10 MB limit.")

    try:
        with Image.open(BytesIO(image_bytes)) as image:

            original_format = image.format

            if original_format not in SUPPORTED_FORMATS:
                raise ValueError("Unsupported image format.")

            image = ImageOps.exif_transpose(image)

            width, height = image.size

            if width < 2 or height < 2:
                raise ValueError("Image dimensions are too small.")

            if width > height:
                orientation = "landscape"
            elif height > width:
                orientation = "portrait"
            else:
                orientation = "square"

            return {
                "width": width,
                "height": height,
                "orientation": orientation,
                "format": original_format,
                "aspect_ratio": round(width / height, 3)
            }

    except UnidentifiedImageError:
        raise ValueError("Invalid or corrupted image.")
