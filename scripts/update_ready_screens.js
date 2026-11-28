const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  let filePath = path.join(__dirname, '..', reqPath === '/' ? 'index.html' : reqPath);
  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end();
    return;
  }
  let ext = path.extname(filePath);
  let ct = 'text/plain';
  if (ext === '.html') ct = 'text/html';
  else if (ext === '.css') ct = 'text/css';
  else if (ext === '.js') ct = 'application/javascript';
  else if (ext === '.svg') ct = 'image/svg+xml';
  else if (ext === '.png') ct = 'image/png';
  res.writeHead(200, { 'Content-Type': ct });
  res.end(fs.readFileSync(filePath));
});

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const readyDir = path.join(__dirname, '..', 'READY TO UPLOD');

server.listen(8098, () => {
  console.log('Server started on 8098');
  
  const snaps = [
    { file: 'screenshot_desktop_16-9.png', size: '1280,720' },
    { file: 'screenshot_desktop_gameplay_16-9.png', size: '1280,720' },
    { file: 'screenshot_mobile_portrait.png', size: '450,800' }
  ];

  for (const s of snaps) {
    const outPath = path.join(readyDir, s.file);
    const cmd = `"${chromePath}" --headless=new --virtual-time-budget=2000 --disable-gpu --window-size=${s.size} --screenshot="${outPath}" http://localhost:8098/index.html`;
    try {
      execSync(cmd, { stdio: 'inherit', timeout: 10000 });
      console.log('Updated:', outPath);
    } catch (err) {
      console.error('Failed to capture:', s.file, err.message);
    }
  }

  server.close();
});

