import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

console.log('Packaging Standalone Native Android Studio Project into zip & tar.gz using Python zipfile...');

const targetZipPath = path.resolve('public/RemixKids_Native_AndroidStudio_Project.zip');
const targetTarPath = path.resolve('public/RemixKids_Native_AndroidStudio_Project.tar.gz');
const legacyZipPath = path.resolve('public/KidsColoringAndLearningGames_AndroidStudio.zip');
const legacyTarPath = path.resolve('public/KidsColoringAndLearningGames_AndroidStudio.tar.gz');

const pythonScript = `
import zipfile, os

zip_dest = "${targetZipPath}"
items_to_zip = [
    "app",
    "settings.gradle.kts",
    "build.gradle.kts",
    "gradle.properties",
    "gradle",
    "gradlew",
    "gradlew.bat",
    "ANDROID_PROJECT_GUIDE.md",
    "README.md"
]

with zipfile.ZipFile(zip_dest, "w", zipfile.ZIP_DEFLATED) as zf:
    for item in items_to_zip:
        if os.path.isdir(item):
            for root, dirs, files in os.walk(item):
                for file in files:
                    file_path = os.path.join(root, file)
                    arcname = os.path.relpath(file_path, ".")
                    zf.write(file_path, arcname)
        elif os.path.isfile(item):
            zf.write(item, item)

print("Real PK-zip archive successfully built:", zip_dest)
`;

try {
  if (!fs.existsSync(path.resolve('public'))) {
    fs.mkdirSync(path.resolve('public'), { recursive: true });
  }

  // 1. Create real ZIP
  execSync(`python3 -c '${pythonScript}'`, { stdio: 'inherit' });
  fs.copyFileSync(targetZipPath, legacyZipPath);

  // 2. Create tar.gz
  const files = ["app", "settings.gradle.kts", "build.gradle.kts", "gradle.properties", "gradle", "gradlew", "gradlew.bat", "ANDROID_PROJECT_GUIDE.md", "README.md"].filter(f => fs.existsSync(path.resolve(f))).join(' ');
  execSync(`tar -czf "${targetTarPath}" ${files}`, { stdio: 'inherit' });
  fs.copyFileSync(targetTarPath, legacyTarPath);

  console.log('Successfully generated all Android Studio archive packages!');
} catch (e) {
  console.error('Error bundling Android project:', e.message);
}
