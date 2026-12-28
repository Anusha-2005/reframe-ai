
from PIL import Image, ImageDraw
import math


def create_expanded_canvas(
    image: Image.Image,
    target_orientation: str
):
    """
    Expand an image canvas while keeping all original
    pixels unchanged and at their original scale.

    Returns:
        expanded_image: Original image on a larger canvas.
        mask: White = area to generate, black = original area.
    """

    image = image.convert("RGB")

    original_width, original_height = image.size

    if target_orientation == "portrait":
        target_ratio = 9 / 16

        canvas_width = max(
            original_width,
            math.ceil(original_height * target_ratio)
        )

        canvas_height = math.ceil(canvas_width / target_ratio)

    elif target_orientation == "landscape":
        target_ratio = 16 / 9

        canvas_height = max(
            original_height,
            math.ceil(original_width / target_ratio)
        )

        canvas_width = math.ceil(canvas_height * target_ratio)

    else:
        raise ValueError(
            "Target orientation must be portrait or landscape."
        )

    # Create expanded canvas
    canvas = Image.new(
        "RGB",
        (canvas_width, canvas_height),
        (0, 0, 0)
    )

    # Center the original photograph
    x_offset = (canvas_width - original_width) // 2
    y_offset = (canvas_height - original_height) // 2

    canvas.paste(image, (x_offset, y_offset))

    # White = AI generation area
    # Black = original photograph area
    mask = Image.new(
        "L",
        (canvas_width, canvas_height),
        255
    )

    draw = ImageDraw.Draw(mask)

    draw.rectangle(
        (
            x_offset,
            y_offset,
            x_offset + original_width - 1,
            y_offset + original_height - 1
        ),
        fill=0
    )

    return canvas, mask
