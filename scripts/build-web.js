'use strict';

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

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

fs.rmSync(dist, { recursive: true, force: true });

for (const rel of FILES) {
  const srcPath = path.join(root, rel);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing required release file: ${rel}`);
  }
  const destPath = path.join(dist, rel);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.copyFileSync(srcPath, destPath);
}

console.log(`Built clean web release in ${dist} (${FILES.length} files).`);

