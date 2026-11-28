'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const ROOT = path.resolve(__dirname, '..');
const LEADERBOARD_FILE = path.join(ROOT, 'leaderboard-data.json');

const MIME = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=UTF-8',
};

function readLeaderboard() {
  try {
    if (!fs.existsSync(LEADERBOARD_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(LEADERBOARD_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function saveLeaderboard(entries) {
  try {
    fs.writeFileSync(LEADERBOARD_FILE, JSON.stringify(entries, null, 2), 'utf8');
  } catch (_) {}
}

function sanitizeCallsign(name) {
  return String(name || '')
    .trim()
    .replace(/\s+/g, '-')
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 14);
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let pathname = decodeURIComponent(parsedUrl.pathname);

  if (pathname === '/api/leaderboard') {
    if (req.method === 'GET') {
      const entries = readLeaderboard();
      res.writeHead(200, { 'Content-Type': 'application/json; charset=UTF-8' });
      res.end(JSON.stringify({ ok: true, entries }));
      return;
    }
    if (req.method === 'POST') {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
        if (body.length > 8192) req.destroy();
      });
      req.on('end', () => {
        try {
          const payload = JSON.parse(body || '{}');
          const callsign = sanitizeCallsign(payload.callsign);
          if (callsign.length < 2) {
            res.writeHead(400, { 'Content-Type': 'application/json; charset=UTF-8' });
            res.end(JSON.stringify({ ok: false, reason: 'invalid_callsign' }));
            return;
          }
          const bestScore = Math.max(0, Math.floor(Number(payload.bestScore) || 0));
          const stars = Math.max(0, Math.floor(Number(payload.stars) || 0));
          const rank = String(payload.rank || 'ROOKIE PILOT').slice(0, 28);
          const entries = readLeaderboard();
          const idx = entries.findIndex((e) => e.callsign === callsign);
          if (idx >= 0) {
            const prev = entries[idx];
            entries[idx] = {
              callsign,
              bestScore: Math.max(prev.bestScore || 0, bestScore),
              stars: Math.max(prev.stars || 0, stars),
              rank: bestScore >= (prev.bestScore || 0) ? rank : (prev.rank || rank),
              updatedAt: Date.now(),
            };
          } else {
            entries.push({ callsign, bestScore, stars, rank, updatedAt: Date.now() });
          }
          entries.sort((a, b) => (b.bestScore - a.bestScore) || (b.stars - a.stars));
          const capped = entries.slice(0, 100);
          saveLeaderboard(capped);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=UTF-8' });
          res.end(JSON.stringify({ ok: true, entries: capped }));
        } catch (_) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=UTF-8' });
          res.end(JSON.stringify({ ok: false }));
        }
      });
      return;
    }
  }

  if (pathname === '/' || pathname === '') pathname = '/index.html';

  const filePath = path.normalize(path.join(ROOT, pathname));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found: ' + pathname);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType, 'Content-Length': stats.size });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[ORBIT HEIST Server] Running on http://localhost:${PORT}`);
  console.log(`[ORBIT HEIST Server] Accessible on your local network.`);
});
