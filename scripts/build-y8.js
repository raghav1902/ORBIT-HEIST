'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const distY8 = path.join(root, 'dist-y8');
const releaseDir = path.join(root, 'release');
const zipPath = path.join(releaseDir, 'orbit-heist-y8.zip');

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
  'src/y8.js',
  'src/platform.js',
  'src/ui.js',
  'src/main.js',
];

fs.rmSync(distY8, { recursive: true, force: true });
fs.mkdirSync(distY8, { recursive: true });

for (const rel of FILES) {
  const srcPath = path.join(root, rel);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing source file: ${rel}`);
  }
  const destPath = path.join(distY8, rel);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });

  if (rel === 'index.html') {
    let html = fs.readFileSync(srcPath, 'utf8');

    // The dedicated Y8 build supports portal, localhost and registered development origins.
    html = html.replace('<html lang="en">', '<html lang="en" data-y8-build>');
    // Remove competitor CrazyGames SDK tags and URLs for strict Y8 compliance
    html = html.replace(/^      crazygames: .*,$/m, '');
    html = html.replace(/onPortal\('crazygames\.com'\) \|\| onPortal\('crazygames\.io'\) \? 'crazygames' :/g, '');
    html = html.replace('<script src="src/crazygames.js"></script>', '');
    html = html.replace(/CrazyGames/g, 'Y8');
    html = html.replace(/crazygames/g, 'y8');

    // Add safe orientation lock polyfill so browsers don't throw NotSupportedError in iframes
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
  } else if (rel === 'sw.js') {
    const worker = fs.readFileSync(srcPath, 'utf8').replace("  './src/crazygames.js',", '');
    fs.writeFileSync(destPath, worker);
  } else if (rel === 'src/ui.js') {
    const uiCode = fs.readFileSync(srcPath, 'utf8').replace(/https:\/\/voidpixell\.itch\.io\/orbit-heist/g, 'https://www.y8.com');
    fs.writeFileSync(destPath, uiCode, 'utf8');
  } else {
    fs.copyFileSync(srcPath, destPath);
  }
}

console.log(`Built clean Y8 files in ${distY8} (${FILES.length} files).`);

if (process.argv.includes('--unpacked')) process.exit(0);

// Remove old zip
if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);

// Create ZIP file with FORWARD SLASHES for Linux compatibility on Y8 CDN servers
const psScript = `
Add-Type -AssemblyName System.IO.Compression;
Add-Type -AssemblyName System.IO.Compression.FileSystem;
$distDir = (Resolve-Path '${distY8}').Path;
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
console.log(`Created Y8 zip with pure forward-slash entries: ${zipPath} (${stat.size} bytes).`);

// Also copy to READY TO UPLOD
const readyZip = path.join(root, 'new ui ready to uplod', 'Orbit Heist - Y8.zip');
fs.copyFileSync(zipPath, readyZip);
console.log(`Copied to ${readyZip}`);
