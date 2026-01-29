const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = 80; // Must be 80 for captive portal to work

// MIME types
const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.ogg': 'audio/ogg',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.ico': 'image/x-icon'
};

// Captive portal detection URLs
const captivePortalChecks = [
    // Apple
    '/hotspot-detect.html',
    '/library/test/success.html',
    '/success.txt',
    // Android
    '/generate_204',
    '/gen_204',
    '/connecttest.txt',
    // Windows
    '/ncsi.txt',
    '/connecttest.txt',
    // Firefox
    '/success.txt',
    // General
    '/favicon.ico'
];

function getLocalIPs() {
    const interfaces = os.networkInterfaces();
    const ips = [];
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                ips.push({ name, ip: iface.address });
            }
        }
    }
    return ips;
}

function serveFile(filePath, res) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404);
            res.end('File not found');
            return;
        }
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
    });
}

const server = http.createServer((req, res) => {
    const url = req.url.split('?')[0]; // Remove query params
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${url}`);

    // Captive portal detection - redirect to app
    if (captivePortalChecks.some(check => url.includes(check)) ||
        req.headers.host?.includes('captive.apple.com') ||
        req.headers.host?.includes('connectivitycheck') ||
        req.headers.host?.includes('msftconnecttest') ||
        req.headers.host?.includes('gstatic.com')) {

        console.log('  → Captive portal detected, redirecting to app...');

        // Get the server IP
        const ips = getLocalIPs();
        const serverIP = ips.length > 0 ? ips[0].ip : '192.168.137.1';

        // Redirect to main app
        res.writeHead(302, {
            'Location': `http://${serverIP}/`,
            'Cache-Control': 'no-cache, no-store, must-revalidate'
        });
        res.end();
        return;
    }

    // Serve main app
    if (url === '/' || url === '/index.html') {
        serveFile(path.join(__dirname, 'index.html'), res);
        return;
    }

    // Serve sound files
    if (url.startsWith('/sounds/')) {
        const soundFile = path.join(__dirname, url);
        serveFile(soundFile, res);
        return;
    }

    // Serve any other static files
    const filePath = path.join(__dirname, url);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        serveFile(filePath, res);
        return;
    }

    // Default: serve index.html (for captive portal)
    serveFile(path.join(__dirname, 'index.html'), res);
});

server.listen(PORT, '0.0.0.0', () => {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║         CAPTIVE PORTAL SERVER RUNNING                      ║');
    console.log('╠════════════════════════════════════════════════════════════╣');
    console.log('║                                                            ║');

    const ips = getLocalIPs();
    if (ips.length === 0) {
        console.log('║  ⚠ No network interfaces found!                           ║');
        console.log('║    Enable Mobile Hotspot first.                           ║');
    } else {
        console.log('║  Server running on:                                        ║');
        ips.forEach(({ name, ip }) => {
            const line = `    http://${ip}`;
            console.log(`║  ${line.padEnd(55)}║`);
        });
    }

    console.log('║                                                            ║');
    console.log('╠════════════════════════════════════════════════════════════╣');
    console.log('║  HOW IT WORKS:                                             ║');
    console.log('║  1. User scans WiFi QR code                                ║');
    console.log('║  2. Phone connects to your hotspot                         ║');
    console.log('║  3. Captive portal auto-opens the Audio App!               ║');
    console.log('║                                                            ║');
    console.log('╠════════════════════════════════════════════════════════════╣');
    console.log('║  TO ADD MP3 FILES:                                         ║');
    console.log('║  Put files in "sounds" folder:                             ║');
    console.log('║    sounds/sound1.mp3                                       ║');
    console.log('║    sounds/sound2.mp3                                       ║');
    console.log('║    sounds/sound3.mp3                                       ║');
    console.log('║    sounds/sound4.mp3                                       ║');
    console.log('║    sounds/sound5.mp3                                       ║');
    console.log('║                                                            ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('\nLogs:\n');
});

server.on('error', (err) => {
    if (err.code === 'EACCES') {
        console.error('\n❌ ERROR: Port 80 requires admin privileges!');
        console.error('\nRun this command instead:');
        console.error('  Windows: Run CMD as Administrator, then: node server.js');
        console.error('  Mac/Linux: sudo node server.js\n');
    } else if (err.code === 'EADDRINUSE') {
        console.error('\n❌ ERROR: Port 80 is already in use!');
        console.error('Close other web servers and try again.\n');
    } else {
        console.error('Server error:', err);
    }
    process.exit(1);
});
