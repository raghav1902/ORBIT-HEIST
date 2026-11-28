'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const distItch = path.join(root, 'dist-itchio');
const releaseDir = path.join(root, 'release');
const zipPath = path.join(releaseDir, 'orbit-heist-itchio.zip');

const FILES = [
  'index.html',
  'privacy.html',
  'styles.css',
  'manifest.json',
  'sw.js',
  'assets/icon.svg',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'assets/audio/README.txt',
  'src/config.js',
  'src/i18n.js',
  'src/storage.js',
  'src/audio.js',
  'src/entities.js',
  'src/engine.js',
  'src/renderer.js',
  'src/crazygames.js',
  'src/y8.js',
  'src/platform.js',
  'src/ui.js',
  'src/main.js',
];

fs.rmSync(distItch, { recursive: true, force: true });
fs.mkdirSync(distItch, { recursive: true });

for (const rel of FILES) {
  const srcPath = path.join(root, rel);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing source file: ${rel}`);
  }
  const destPath = path.join(distItch, rel);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });

  if (rel === 'index.html') {
    let html = fs.readFileSync(srcPath, 'utf8');
    // For Itch.io standalone release, remove the external CrazyGames SDK tag so the build is 100% offline & clean
    html = html.replace(/^      crazygames: .*,$/m, '');

    // Add safe orientation lock polyfill so browsers don't throw NotSupportedError
    const orientationSafeScript = `
  <script>
    (function() {
      if (typeof screen !== 'undefined' && screen.orientation && typeof screen.orientation.lock === 'function') {
        var _origLock = screen.orientation.lock;
        screen.orientation.lock = function(mode) {
          try {
            return _origLock.call(screen.orientation, mode).catch(function() {});
          } catch(e) {
            return Promise.resolve();
          }
        };
      }
    })();
  </script>`;
    html = html.replace('<head>', '<head>' + orientationSafeScript);
    fs.writeFileSync(destPath, html, 'utf8');
  } else {
    fs.copyFileSync(srcPath, destPath);
  }
}

console.log(`Built clean Itch.io files in ${distItch} (${FILES.length} files).`);

// Remove old zip
if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);

// Create ZIP file with FORWARD SLASHES for Linux compatibility on itch.zone
const psScript = `
Add-Type -AssemblyName System.IO.Compression;
Add-Type -AssemblyName System.IO.Compression.FileSystem;
$distDir = (Resolve-Path '${distItch}').Path;
$targetZip = '${zipPath.replace(/\\/g, '\\\\')}';
$zip = [System.IO.Compression.ZipFile]::Open($targetZip, [System.IO.Compression.ZipArchiveMode]::Create);
Get-ChildItem -Path $distDir -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring($distDir.Length + 1).Replace('\\', '/');
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel);
};
$zip.Dispose();
`;

execSync(`powershell -NoProfile -Command "${psScript.replace(/\r?\n/g, ' ')}"`, { stdio: 'inherit' });

const stat = fs.statSync(zipPath);
console.log(`Created Itch.io zip with pure forward-slash entries: ${zipPath} (${stat.size} bytes).`);

// Also copy to READY TO UPLOD
const readyZip = path.join(root, 'READY TO UPLOD', 'orbit-heist-itchio.zip');
if (fs.existsSync(path.dirname(readyZip))) {
  fs.copyFileSync(zipPath, readyZip);
  console.log(`Copied to ${readyZip}`);
}
