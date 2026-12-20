#!/usr/bin/env node
/**
 * ScanRinPro v3.0.0 — Zero-Dependency Node.js HTTP Fallback Server
 * Automatically used by CHAY_SCANRINPRO_HTTP.bat if Python is not installed on Windows.
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = parseInt(process.argv[2] || '8080', 10);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const VERSION = fs.existsSync(path.join(ROOT_DIR, 'VERSION'))
    ? fs.readFileSync(path.join(ROOT_DIR, 'VERSION'), 'utf8').trim()
    : '3.0.0';

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.json': 'application/json; charset=utf-8',
    '.webmanifest': 'application/manifest+json; charset=utf-8',
    '.mobileconfig': 'application/x-apple-aspen-config',
    '.apk': 'application/vnd.android.package-archive',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.ico': 'image/x-icon'
};

function getLanUrls(port) {
    const urls = [];
    const nets = os.networkInterfaces();
    for (const name of Object.keys(nets)) {
        for (const net of nets[name] || []) {
            if (net.family === 'IPv4' && !net.internal) {
                urls.push(`http://${net.address}:${port}/`);
            }
        }
    }
    return urls.length ? urls : [`http://localhost:${port}/`];
}

const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (reqUrl.pathname === '/server-info.json' || reqUrl.pathname === '/api/server-info') {
        const body = JSON.stringify({
            app: 'ScanRinPro',
            version: VERSION,
            port: PORT,
            lanUrls: getLanUrls(PORT)
        });
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(body);
        return;
    }

    let relPath = decodeURIComponent(reqUrl.pathname);
    if (relPath === '/') relPath = '/index.html';
    const safePath = path.normalize(path.join(PUBLIC_DIR, relPath));

    if (!safePath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }

    fs.readFile(safePath, (err, data) => {
        if (err) {
            res.writeHead(404);
            res.end('Not Found');
            return;
        }
        const ext = path.extname(safePath).toLowerCase();
        res.writeHead(200, {
            'Content-Type': MIME[ext] || 'application/octet-stream',
            'X-Content-Type-Options': 'nosniff',
            'Cache-Control': 'no-cache'
        });
        res.end(data);
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`ScanRinPro v${VERSION} HTTP Server running at http://localhost:${PORT}/`);
    for (const u of getLanUrls(PORT)) {
        console.log(`  LAN Mobile URL: ${u}`);
    }
});
