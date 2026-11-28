const http = require('http');
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const PORT = 9123;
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
            const outPath = path.join(rootDir, 'READY TO UPLOD', '04_Preview_Video_Landscape_16x9.mp4');
            const outY8 = path.join(rootDir, 'READY TO UPLOD', 'Y8_MEDIA', '06_Gameplay_Video_16s_1280x720.mp4');
            fs.writeFileSync(outPath, buf);
            fs.writeFileSync(outY8, buf);
            console.log('SUCCESS! Video file written! Size:', buf.length, 'bytes');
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
        const injectScript = `
        <script>
        window.addEventListener('load', () => {
            console.log('Page loaded, setting up recorder...');
            setTimeout(startRecordingFlow, 1000);
        });

        async function startRecordingFlow() {
            const canvas = document.getElementById('game-canvas');
            if (!canvas) {
                console.error('No canvas found!');
                return;
            }

            // Click start run
            const startBtn = document.getElementById('btn-start-run');
            if (startBtn) startBtn.click();

            // Simulate jumps
            setInterval(() => {
                window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
                setTimeout(() => {
                    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' }));
                }, 100);
            }, 1200);

            // Stream canvas
            const stream = canvas.captureStream(30);
            // Check mimeType
            let mimeType = 'video/webm';
            if (MediaRecorder.isTypeSupported('video/mp4')) {
                mimeType = 'video/mp4';
            } else if (MediaRecorder.isTypeSupported('video/webm;codecs=h264')) {
                mimeType = 'video/webm;codecs=h264';
            }

            const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 3000000 });
            const chunks = [];
            recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
            recorder.onstop = async () => {
                const blob = new Blob(chunks, { type: mimeType });
                console.log('Sending recorded video, size:', blob.size);
                await fetch('/save-video', { method: 'POST', body: blob });
            };

            recorder.start();
            console.log('Recorder started for 16.5 seconds...');
            setTimeout(() => {
                recorder.stop();
            }, 16500);
        }
        </script>
        `;
        htmlStr = htmlStr.replace('</body>', injectScript + '</body>');
        content = Buffer.from(htmlStr, 'utf-8');
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
});

server.listen(PORT, () => {
    console.log('Recording server running on http://127.0.0.1:' + PORT);
    const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
    const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
    const browser = fs.existsSync(chrome) ? chrome : edge;

    const child = cp.spawn(browser, [
        '--headless=new',
        '--window-size=1280,720',
        '--autoplay-policy=no-user-gesture-required',
        '--disable-gpu',
        'http://127.0.0.1:' + PORT
    ], { stdio: 'inherit' });

    setTimeout(() => {
        try { child.kill(); } catch(e){}
    }, 28000);
});

