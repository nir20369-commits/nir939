import os
import zipfile

output_path = os.path.join("public", "KidsColoringLearning_GITHUB_FULL_SOURCE.zip")

include_dirs = [
    "src",
    "public",
    "app",
    "gradle",
    "scripts",
    ".github",
]

include_files = [
    ".env.example",
    ".gitignore",
    "ANDROID_PROJECT_GUIDE.md",
    "ANDROID_STUDIO_README.md",
    "ASSET_INVENTORY.md",
    "README.md",
    "assets_manifest.json",
    "build.gradle.kts",
    "eslint.config.mjs",
    "firebase-blueprint.json",
    "firestore.rules",
    "gradle.properties",
    "gradlew",
    "gradlew.bat",
    "index.html",
    "metadata.json",
    "package-lock.json",
    "package.json",
    "settings.gradle.kts",
    "tsconfig.json",
    "vite.config.ts",
]

exclude_dirs = {
    ".git",
    "node_modules",
    "dist",
    ".gradle",
    "build",
    ".idea",
    "__pycache__",
    ".aistudio",
}

print(f"Creating GitHub Full Source archive at {output_path}...")

file_count = 0
with zipfile.ZipFile(output_path, "w", zipfile.ZIP_DEFLATED) as zipf:
    for file in include_files:
        if os.path.isfile(file):
            zipf.write(file, arcname=file)
            file_count += 1

    for dir_name in include_dirs:
        if not os.path.isdir(dir_name):
            continue
        for root, dirs, files in os.walk(dir_name):
            dirs[:] = [d for d in dirs if d not in exclude_dirs]
            for file in files:
                if file.endswith(".zip") or file == ".DS_Store":
                    continue
                file_path = os.path.join(root, file)
                zipf.write(file_path, arcname=file_path)
                file_count += 1

size_mb = os.path.getsize(output_path) / (1024 * 1024)
print(f"Done: {output_path} ({file_count} files, {size_mb:.2f} MB)")
