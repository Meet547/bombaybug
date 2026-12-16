import os
from PIL import Image

# Folder containing images (use "." for current folder)
FOLDER_PATH = r"D:\ayush laptop 10062025\D drive\Software Agency\Company\Site\Main Site\cdn.prod.website-files.com\60a52512cb5c200dd19c9cc1\converto_jpg"

for filename in os.listdir(FOLDER_PATH):
    if filename.lower().endswith(".webp"):
        webp_path = os.path.join(FOLDER_PATH, filename)
        jpg_path = os.path.join(
            FOLDER_PATH,
            os.path.splitext(filename)[0] + ".jpg"
        )

        try:
            with Image.open(webp_path) as img:
                # Convert to RGB (JPG does not support transparency)
                img = img.convert("RGB")
                img.save(jpg_path, "JPEG", quality=90, optimize=True)

            print(f"✅ Converted: {filename} → {os.path.basename(jpg_path)}")

        except Exception as e:
            print(f"❌ Failed: {filename} | {e}")

print("🎉 Conversion complete.")
