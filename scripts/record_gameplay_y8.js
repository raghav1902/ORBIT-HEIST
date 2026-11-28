const http = require('http');
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const PORT = 8991;
const rootDir = path.resolve('.');

const server = http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];
    if (reqPath === '/') reqPath = '/index.html';
    const filePath = path.join(rootDir, reqPath);

    if (req.method === 'POST' && reqPath === '/save-video') {
        const chunks = [];
        req.on('data', chunk => chunks.push(chunk));
        req.on('end', () => {
            const buf = Buffer.concat(chunks);
            const outPath = path.join(rootDir, 'READY TO UPLOD', 'Y8_MEDIA', '06_Gameplay_Video_16s_1280x720.webm');
            fs.writeFileSync(outPath, buf);
            console.log('Video saved to:', outPath, 'Bytes:', buf.length);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ok: true, size: buf.length }));
            setTimeout(() => {
                server.close();
                process.exit(0);
            }, 1000);
        });
        return;
    }

    if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        return res.end('Not found');
    }

    const ext = path.extname(filePath);
    let contentType = 'text/plain';
    if (ext === '.html') contentType = 'text/html';
    else if (ext === '.js') contentType = 'application/javascript';
    else if (ext === '.css') contentType = 'text/css';
    else if (ext === '.png') contentType = 'image/png';
    else if (ext === '.mp3') contentType = 'audio/mpeg';

    let content = fs.readFileSync(filePath);
    if (reqPath === '/index.html') {
        let htmlStr = content.toString('utf-8');
        // Inject continuous gameplay recorder script
        const recorderScript = `
        <script>
        window.addEventListener('load', async () => {
            console.log('Starting automated continuous gameplay recording...');
            const canvas = document.getElementById('game-canvas');
            if (!canvas) return;

            // Start game
            setTimeout(() => {
                const startBtn = document.getElementById('btn-start-run');
                if (startBtn) startBtn.click();
            }, 600);

            // Periodically press space to jump
            let jumpInterval = setInterval(() => {
                window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
                setTimeout(() => {
                    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' }));
                }, 80);
            }, 1400);

            // Record canvas stream at 1280x720 30fps
            const stream = canvas.captureStream(30);
            const mediaRecorder = new MediaRecorder(stream, {
                mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm',
                videoBitsPerSecond: 2500000
            });

            const recordedChunks = [];
            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) recordedChunks.push(e.data);
            };

            mediaRecorder.onstop = async () => {
                clearInterval(jumpInterval);
                const blob = new Blob(recordedChunks, { type: 'video/webm' });
                console.log('Recording finished, sending blob:', blob.size);
                await fetch('/save-video', {
                    method: 'POST',
                    body: blob
                });
            };

            // Record for exactly 17 seconds (meets Y8 >=15s requirement)
            setTimeout(() => {
                mediaRecorder.start();
                console.log('MediaRecorder started');
                setTimeout(() => {
                    mediaRecorder.stop();
                    console.log('Stopping MediaRecorder');
                }, 17000);
            }, 1000);
        });
        </script>
        `;
        htmlStr = htmlStr.replace('</body>', recorderScript + '</body>');
        content = Buffer.from(htmlStr, 'utf-8');
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
});

server.listen(PORT, () => {
    console.log('Server listening on http://localhost:' + PORT);
    const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
    const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
    const browser = fs.existsSync(chrome) ? chrome : edge;

    const proc = cp.spawn(browser, [
        '--headless=new',
        '--window-size=1280,720',
        '--autoplay-policy=no-user-gesture-required',
        'http://localhost:' + PORT
    ]);

    setTimeout(() => {
        try { proc.kill(); } catch (e) {}
    }, 24000);
});

