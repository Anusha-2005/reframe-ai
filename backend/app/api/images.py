
from io import BytesIO

from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from fastapi.responses import StreamingResponse
from PIL import Image, ImageOps, UnidentifiedImageError

from app.core.image_utils import analyze_image
from app.engines.preservation import create_expanded_canvas

router = APIRouter(
    prefix="/api/images",
    tags=["Images"]
)

MAX_FILE_SIZE = 10 * 1024 * 1024


@router.post("/analyze")
async def analyze_uploaded_image(
    file: UploadFile = File(...)
):
    try:
        image_bytes = await file.read()

        result = analyze_image(image_bytes)

        return {
            "success": True,
            "filename": file.filename,
            "image_details": result
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    finally:
        await file.close()


@router.post("/expand")
async def expand_uploaded_image(
    file: UploadFile = File(...),
    target_orientation: str = Form(...),
    asset: str = Form("image")
):
    try:
        target_orientation = target_orientation.strip().lower()

        print("DEBUG orientation received:", repr(target_orientation))

        if target_orientation not in ("portrait", "landscape"):
            raise ValueError(
                f"Invalid orientation received: {repr(target_orientation)}"
            )

        if asset not in {"image", "mask"}:
            raise ValueError(
                "Asset must be image or mask."
            )

        image_bytes = await file.read()

        if len(image_bytes) > MAX_FILE_SIZE:
            raise ValueError("Image exceeds the 10 MB limit.")

        with Image.open(BytesIO(image_bytes)) as source:
            if source.format not in {"JPEG", "PNG", "WEBP"}:
                raise ValueError("Unsupported image format.")

            original = ImageOps.exif_transpose(source).convert("RGB")

        expanded_image, generation_mask = create_expanded_canvas(
            original,
            target_orientation
        )

        output = BytesIO()

        if asset == "image":
            expanded_image.save(output, format="PNG")
            filename = "expanded_image.png"
        else:
            generation_mask.save(output, format="PNG")
            filename = "generation_mask.png"

        output.seek(0)

        return StreamingResponse(
            output,
            media_type="image/png",
            headers={
                "Content-Disposition": f'inline; filename="{filename}"',
                "X-Canvas-Width": str(expanded_image.width),
                "X-Canvas-Height": str(expanded_image.height),
                "X-Target-Orientation": target_orientation
            }
        )

    except (ValueError, UnidentifiedImageError) as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    finally:
        await file.close()
