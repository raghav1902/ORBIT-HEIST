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

server.listen(8099, () => {
  console.log('Server started on 8099');
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const outPath = path.join(__dirname, '..', 'desktop_preview_before.png');
  const cmd = `"${chromePath}" --headless=new --virtual-time-budget=2000 --disable-gpu --window-size=1280,720 --screenshot="${outPath}" http://localhost:8099/index.html`;
  try {
    execSync(cmd, { stdio: 'inherit', timeout: 10000 });
    console.log('Saved to:', outPath);
  } catch (err) {
    console.error('Chrome execution failed:', err.message);
  } finally {
    server.close();
  }
});
