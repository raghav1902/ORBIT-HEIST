const http = require('http');
const { execFile } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const DIST = path.join(__dirname, '..', 'dist');
const ROOT = path.join(__dirname, '..');
const MIME = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

const targets = [
  {
    name: 'desktop_menu',
    width: 1280,
    height: 720,
    script: ''
  },
  {
    name: 'desktop_gameplay',
    width: 1280,
    height: 720,
    script: 'document.getElementById("btn-play").click();'
  },
  {
    name: 'mobile_menu',
    width: 430,
    height: 860,
    script: ''
  }
];

let activeScript = '';
const server = http.createServer((req, res) => {
  const cleanUrl = req.url.split('?')[0];
  const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.slice(1);
  const full = path.join(DIST, rel);
  if (!fs.existsSync(full)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(full);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  let body = fs.readFileSync(full);
  if (rel === 'index.html' && activeScript) {
    body = body.toString('utf8').replace(
      '</body>',
      `<script>window.addEventListener('load', function(){ setTimeout(function(){ ${activeScript} }, 400); });</script></body>`
    );
  }
  res.end(body);
});

server.listen(0, '127.0.0.1', () => {
  const port = server.address().port;
  console.log('Server running on 127.0.0.1:' + port);

  function snapNext(idx) {
    if (idx >= targets.length) {
      server.close();
      console.log('ALL_SNAPS_COMPLETED_SUCCESSFULLY');
      process.exit(0);
    }
    const t = targets[idx];
    activeScript = t.script;
    const outFile = path.join(ROOT, t.name + '.png');
    const tempProfile = path.join(os.tmpdir(), 'oh_snap_' + t.name + '_' + Date.now());
    fs.mkdirSync(tempProfile, { recursive: true });

    const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
    const args = [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      `--window-size=${t.width},${t.height}`,
      '--virtual-time-budget=2500',
      '--screenshot=' + outFile,
      '--user-data-dir=' + tempProfile,
      `http://127.0.0.1:${port}/`
    ];

    execFile(chromePath, args, (err) => {
      if (err) {
        console.error('Snapshot failed for', t.name, err.message);
        process.exit(1);
      }
      const stat = fs.statSync(outFile);
      console.log(`Captured ${t.name}: ${stat.size} bytes -> ${outFile}`);
      snapNext(idx + 1);
    });
  }

  snapNext(0);
});

