import os
from PIL import Image

# ===== CONFIG =====
input_folder = r"D:\ayush laptop 10062025\D drive\Software Agency\Company\Site\Main Site\cdn.prod.website-files.com\60a52512cb5c200dd19c9cc1\Image resizer"   # folder containing images
sizes = [500, 800, 1080, 1600]
supported_formats = (".png", ".jpg", ".jpeg", ".webp")
# ==================

for filename in os.listdir(input_folder):
    if not filename.lower().endswith(supported_formats):
        continue

    input_path = os.path.join(input_folder, filename)
    name, _ = os.path.splitext(filename)

    try:
        img = Image.open(input_path)

        # Preserve transparency if present
        if img.mode not in ("RGBA", "LA"):
            img = img.convert("RGBA")

        for width in sizes:
            ratio = width / img.width
            height = int(img.height * ratio)

            resized = img.resize((width, height), Image.LANCZOS)

            output_path = os.path.join(
                input_folder,
                f"{name}-{width}.webp"
            )

            resized.save(
                output_path,
                "WEBP",
                lossless=True,
                method=6
            )

            print(f"✔ Created: {output_path}")

    except Exception as e:
        print(f"✖ Failed on {filename}: {e}")

print("\n✅ All images processed successfully!")
