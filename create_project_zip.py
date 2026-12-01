import os
import zipfile
import shutil

zip_filename = "RemixKidsColoringLearning_ANDROID_STUDIO_COMPLETE.zip"
public_target = os.path.join("public", zip_filename)

include_dirs = ["app", "gradle"]
include_files = [
    "build.gradle.kts",
    "settings.gradle.kts",
    "gradle.properties",
    "gradlew",
    "ASSET_INVENTORY.md",
    "assets_manifest.json",
    "ANDROID_STUDIO_README.md"
]

exclude_substrings = ["/.git", "/.gradle", "/build", "/.idea", "/.DS_Store", "__pycache__"]

print(f"Creating {zip_filename} using python zipfile...")

with zipfile.ZipFile(zip_filename, "w", zipfile.ZIP_DEFLATED) as zipf:
    for file in include_files:
        if os.path.exists(file):
            zipf.write(file, arcname=file)
            print(f"Added file: {file}")

    for dir_name in include_dirs:
        for root, dirs, files in os.walk(dir_name):
            if any(exc in root for exc in exclude_substrings):
                continue
            for file in files:
                file_path = os.path.join(root, file)
                if any(exc in file_path for exc in exclude_substrings):
                    continue
                zipf.write(file_path, arcname=file_path)

file_size = os.path.getsize(zip_filename)
print(f"Successfully generated {zip_filename} ({file_size} bytes, {file_size / (1024*1024):.2f} MB)")

if os.path.exists("public"):
    shutil.copyfile(zip_filename, public_target)
    print(f"Copied to {public_target} ({os.path.getsize(public_target)} bytes)")
