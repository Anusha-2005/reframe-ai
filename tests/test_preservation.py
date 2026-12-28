
from PIL import Image, ImageChops

from backend.app.engines.preservation import create_expanded_canvas


def test_landscape_to_portrait():

    original = Image.new(
        "RGB",
        (1600, 900),
        (255, 0, 0)
    )

    result, mask = create_expanded_canvas(
        original,
        "portrait"
    )

    assert result.height > result.width
    assert result.size == mask.size

    # Original pixels must remain unchanged
    x = (result.width - original.width) // 2
    y = (result.height - original.height) // 2

    restored = result.crop((
        x, y,
        x + original.width,
        y + original.height
    ))

    assert ImageChops.difference(
        original, restored
    ).getbbox() is None

    print("Landscape to portrait: PASSED")


def test_portrait_to_landscape():

    original = Image.new(
        "RGB",
        (900, 1600),
        (0, 255, 0)
    )

    result, mask = create_expanded_canvas(
        original,
        "landscape"
    )

    assert result.width > result.height
    assert result.size == mask.size

    print("Portrait to landscape: PASSED")


if __name__ == "__main__":
    test_landscape_to_portrait()
    test_portrait_to_landscape()
