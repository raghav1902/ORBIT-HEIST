const http = require('http');
const { execFile } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const DIST = path.join(__dirname, '..', 'dist');
const MIME = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

const targets = [
  { name: '01_Screenshot_Desktop_Menu_16-9', width: 1280, height: 720, script: '' },
  { name: '02_Screenshot_Desktop_Gameplay_16-9', width: 1280, height: 720, script: 'document.getElementById("btn-play").click();' },
  { name: '03_Screenshot_Mobile_Menu_Portrait', width: 450, height: 800, script: '' },
  { name: '04_Screenshot_Mobile_Gameplay_Portrait', width: 450, height: 800, script: 'document.getElementById("btn-play").click();' },
  { name: '05_Screenshot_GameOver_Polished', width: 450, height: 800, script: 'document.getElementById("modal-gameover").classList.remove("hidden");document.getElementById("go-score").textContent="18";document.getElementById("go-best").textContent="29";document.getElementById("go-crystals").textContent="+56";' },
  { name: '06_Screenshot_Shop_BlackMarket', width: 450, height: 800, script: 'document.getElementById("btn-shop").click();' },
  { name: '07_Screenshot_Settings_Modal', width: 450, height: 800, script: 'document.getElementById("btn-settings").click();' }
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
  if (rel === 'index.html') {
    let content = fs.readFileSync(full, 'utf8');
    if (activeScript) {
      const inject = `<script>window.addEventListener('load', () => { setTimeout(() => { try { ${activeScript} } catch(e){} }, 450); });</script>`;
      content = content.replace('</body>', `${inject}</body>`);
    }
    res.end(content);
    return;
  }
  fs.createReadStream(full).pipe(res);
});

function findChrome() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(os.homedir(), 'AppData\\Local\\Google\\Chrome\\Application\\chrome.exe')
  ];
  return candidates.find((c) => fs.existsSync(c)) || null;
}

server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port;
  const chromePath = findChrome();
  if (!chromePath) {
    console.error('Chrome executable not found');
    process.exit(1);
  }

  const outDir = path.join(__dirname, '..', 'READY TO UPLOD');
  for (const t of targets) {
    activeScript = t.script;
    const outPng = path.join(outDir, `${t.name}.png`);
    await new Promise((resolve) => {
      const args = [
        '--headless',
        '--disable-gpu',
        '--hide-scrollbars',
        `--window-size=${t.width},${t.height}`,
        `--screenshot=${outPng}`,
        `http://127.0.0.1:${port}/`
      ];
      execFile(chromePath, args, () => {
        if (fs.existsSync(outPng)) {
          console.log(`Captured ${t.name}: ${fs.statSync(outPng).size} bytes`);
        }
        resolve();
      });
    });
  }

  server.close();
  console.log('ALL_STORE_SCREENSHOTS_COMPLETED');
});

