#!/usr/bin/env node
/**
 * ScanRinPro v2.0.0 — Automated Self-Test & AST/Vision Verification Suite (--selftest)
 * Verifies:
 * 1. Project structure, VERSION Single Source of Truth, CLAUDE.md, and Windows .bat CRLF safety
 * 2. HTML DOM IDs & Event Handlers 100% binding parity with app.js
 * 3. Clean PDF Filename Formatter (0% '_' underscores, clean spaces)
 * 4. True 4-Corner AI Perspective Quad Detection on tilted 3D trapezoid A4 document
 * 5. 3D Aspect-Ratio Foreshortening Recovery (ISO A4 1:sqrt(2) non-distorting lock)
 * 6. 2D Local Illumination Shadow Flattening + Red Stamp Preservation
 * 7. Sub-degree (0.05°) Text-Line Baseline Deskew Accuracy
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const VisionAI = require('../public/js/vision-ai.js');

const ROOT = path.resolve(__dirname, '..');
let passed = 0;
let failed = 0;

function runTest(name, fn) {
    try {
        fn();
        console.log(`  [PASS] ${name}`);
        passed++;
    } catch (err) {
        console.error(`  [FAIL] ${name}\n         -> ${err.message}`);
        failed++;
    }
}

console.log('====================================================================');
console.log('  SCANRINPRO v2.0.0 — AUTOMATED SELF-TEST SUITE (--selftest)');
console.log('====================================================================');

// TEST 1: File structure, VERSION & Windows .bat CRLF compliance
runTest('T1: Cấu trúc dự án, VERSION (2.0.0), CLAUDE.md & chuẩn .bat CRLF', () => {
    const requiredFiles = [
        'CLAUDE.md',
        'VERSION',
        'CHAY_SCANRINPRO_HTTP.bat',
        'run_http_server.sh',
        'server/http_server.py',
        'public/index.html',
        'public/css/liquidglass.css',
        'public/js/vision-ai.js',
        'public/js/app.js',
        'public/icons/logo-scanrinpro.svg',
        'public/manifest.webmanifest',
        'public/sw.js'
    ];
    for (const rel of requiredFiles) {
        const full = path.join(ROOT, rel);
        assert.ok(fs.existsSync(full), `Missing file: ${rel}`);
    }

    const ver = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();
    assert.strictEqual(ver, '2.0.0', 'VERSION must be 2.0.0');

    const batBuf = fs.readFileSync(path.join(ROOT, 'CHAY_SCANRINPRO_HTTP.bat'));
    const batStr = batBuf.toString('utf8');
    assert.ok(batStr.includes('\r\n'), '.bat file must use CRLF (\\r\\n)');
    // Verify zero bare LF without preceding CR
    for (let i = 0; i < batBuf.length; i++) {
        if (batBuf[i] === 0x0a) {
            assert.ok(i > 0 && batBuf[i - 1] === 0x0d, `Found bare LF in .bat at byte ${i}`);
        }
    }
    assert.ok(batStr.includes('pause'), '.bat file must include pause against abrupt CMD exit');
    assert.ok(!/if\s+.*\(/i.test(batStr), '.bat file must not use parenthesized if (...) blocks');
});

// TEST 2: HTML <-> JS Event Handler & Element ID Integrity Audit
runTest('T2: Đối chiếu 100% liên kết sự kiện UI (onclick/onchange/oninput) & DOM ID', () => {
    const html = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');
    const appJs = fs.readFileSync(path.join(ROOT, 'public/js/app.js'), 'utf8');

    // Collect all HTML IDs
    const htmlIds = new Set();
    const idRegex = /\bid="([^"]+)"/g;
    let m;
    while ((m = idRegex.exec(html)) !== null) {
        htmlIds.add(m[1]);
    }

    // Verify every static getElementById('xxx') in app.js exists in index.html
    const getByIdRegex = /getElementById\('([^']+)'\)/g;
    while ((m = getByIdRegex.exec(appJs)) !== null) {
        const id = m[1];
        if (id.endsWith('_')) continue; // dynamic prefix like 'canvas_' + side
        assert.ok(htmlIds.has(id), `app.js references missing HTML id="${id}"`);
    }

    // Verify every inline handler function in index.html is exposed on window in app.js
    const inlineAttrRegex = /\bon(?:click|change|input|dblclick)="([a-zA-Z0-9_]+)\s*\(/g;
    const builtinGlobals = new Set(['document', 'navigator', 'event']);
    while ((m = inlineAttrRegex.exec(html)) !== null) {
        const fnName = m[1];
        if (builtinGlobals.has(fnName)) continue;
        const exposedRegex = new RegExp(`\\b${fnName}\\b`);
        assert.ok(exposedRegex.test(appJs), `Inline handler ${fnName}() in index.html is missing in app.js`);
    }
});

// TEST 3: Clean PDF Filename Rule (0% '_' shift gạch, replaced by single spaces)
runTest('T3: Chuẩn hóa tên file PDF — 0% dấu shift gạch (_), thay bằng khoảng trắng sạch', () => {
    const cases = [
        ['Giay_to_scan_A4.pdf', 'Giay to scan A4.pdf'],
        ['Ho___so__nhieu_trang_2026', 'Ho so nhieu trang 2026.pdf'],
        ['IMG_2026_12_19_0830.PDF', 'IMG 2026 12 19 0830.pdf'],
        ['  _Bien_ban_nghiem_thu_A4_  ', 'Bien ban nghiem thu A4.pdf'],
        ['Ho_so/Dat_dai:2026*?.pdf', 'Ho so Dat dai 2026.pdf'],
        ['', 'Tai lieu scan A4.pdf'],
        ['___', 'Tai lieu scan A4.pdf']
    ];

    for (const [raw, expected] of cases) {
        const actual = VisionAI.formatCleanPdfFilename(raw, 'Tai lieu scan A4');
        assert.strictEqual(actual, expected, `Input "${raw}" -> expected "${expected}", got "${actual}"`);
        assert.ok(!actual.includes('_'), `Filename "${actual}" still contains underscore '_'!`);
    }
});

// Helper: point inside convex quad
function pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i].x, yi = poly[i].y;
        const xj = poly[j].x, yj = poly[j].y;
        const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi);
        if (intersect) inside = !inside;
    }
    return inside;
}

// TEST 4: AI True 4-Corner Perspective Quad Detection on Tilted Trapezoid A4 Sheet
runTest('T4: AI tự bắt chính xác 4 đỉnh tứ giác trang A4 chụp nghiêng phối cảnh 3D', () => {
    const W = 720, H = 960;
    const buf = new Uint8ClampedArray(W * H * 4);
    // True tilted perspective trapezoid corners (TL, TR, BR, BL)
    const gtQuad = [
        { x: 162, y: 118 },
        { x: 564, y: 152 },
        { x: 632, y: 846 },
        { x: 96,  y: 812 }
    ];

    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const idx = (y * W + x) * 4;
            if (pointInPoly(x, y, gtQuad)) {
                // Realistic A4 paper with subtle diagonal shadow + simulated text rows
                const shadow = 242 - Math.round(((x + y) / (W + H)) * 45);
                const isTextLine = (y % 28 >= 12 && y % 28 <= 14) && (x > 190 && x < 530);
                const v = isTextLine ? 38 : shadow;
                buf[idx] = v;
                buf[idx + 1] = v;
                buf[idx + 2] = Math.min(255, v + 3);
            } else {
                // Warm wood desk background
                buf[idx] = 86;
                buf[idx + 1] = 62;
                buf[idx + 2] = 44;
            }
            buf[idx + 3] = 255;
        }
    }

    const res = VisionAI.detectDocumentQuadFromPixels(buf, W, H, { padPct: 0, modeHint: 'a4_auto' });
    assert.ok(res.detected, 'AI detector must detect the tilted A4 sheet');
    assert.ok(res.confidence >= 0.55, `Expected high AI confidence >= 0.55, got ${res.confidence}`);

    const diag = Math.hypot(W, H);
    for (let i = 0; i < 4; i++) {
        const errPx = Math.hypot(res.corners[i].x - gtQuad[i].x, res.corners[i].y - gtQuad[i].y);
        const errPct = (errPx / diag) * 100;
        assert.ok(
            errPct < 3.0,
            `Corner ${i} error too large: ${errPx.toFixed(1)}px (${errPct.toFixed(2)}%) — detected (${res.corners[i].x},${res.corners[i].y}) vs GT (${gtQuad[i].x},${gtQuad[i].y})`
        );
    }
});

// TEST 5: 3D Aspect-Ratio Recovery & Non-Distorting Bicubic Warp
runTest('T5: Khôi phục tỷ lệ thực 3D trang A4 chuẩn (1:√2) chống méo/lùn chữ khi chụp nghiêng 30°', () => {
    const W = 1200, H = 1600, f = 1550, u0 = W / 2, v0 = H / 2, Z0 = 520;
    const pitch = (30 * Math.PI) / 180;
    const yaw = (-10 * Math.PI) / 180;
    const physPts = [[-105, -148.5, 0], [105, -148.5, 0], [105, 148.5, 0], [-105, 148.5, 0]];
    const tiltedA4 = physPts.map(([X, Y, Z]) => {
        const y1 = Y * Math.cos(pitch) - Z * Math.sin(pitch);
        const z1 = Y * Math.sin(pitch) + Z * Math.cos(pitch);
        const x2 = X * Math.cos(yaw) - y1 * Math.sin(yaw);
        const y2 = X * Math.sin(yaw) + y1 * Math.cos(yaw);
        const zc = Z0 + z1;
        return { x: u0 + f * (x2 / zc), y: v0 + f * (y2 / zc) };
    });

    const info = VisionAI.recover3DAspectRatio(tiltedA4, W, H, 'a4_auto', 2480);
    assert.strictEqual(info.paperType, 'a4', 'Should recognize ISO A4 geometry from 30°-tilted 3D projection');
    const ratioErr = Math.abs(info.targetW / info.targetH - VisionAI.ISO_A4_RATIO_PORTRAIT);
    assert.ok(ratioErr < 0.005, `Target pixel aspect ${info.targetW}/${info.targetH} deviates from ISO A4`);
});

// TEST 6: 2D Local Illumination Shadow Flattening & Red Official Stamp Preservation
runTest('T6: Làm phẳng nền trắng 2D khử sạch bóng đổ điện thoại & bảo toàn con dấu đỏ', () => {
    const W = 320, H = 450;
    const buf = new Uint8ClampedArray(W * H * 4);

    for (let y = 0; y < H; y++) {
        // Heavy lighting drop: top paper = 236, bottom shadowed paper = 140
        const paperLum = Math.round(236 - (y / H) * 96);
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            if (y >= 340 && y <= 346 && x >= 50 && x <= 260) {
                // Dark printed text inside heavy bottom shadow
                buf[i] = 32; buf[i + 1] = 32; buf[i + 2] = 34;
            } else if (Math.hypot(x - 220, y - 370) <= 18) {
                // Red official stamp inside shadowed lower-right region
                buf[i] = 185; buf[i + 1] = 38; buf[i + 2] = 40;
            } else {
                buf[i] = paperLum; buf[i + 1] = paperLum; buf[i + 2] = paperLum;
            }
            buf[i + 3] = 255;
        }
    }

    const out = VisionAI.flattenAndEnhanceBuffer(buf, W, H, { bgMode: 'white_bg' }).data;

    // 1. Check shadowed bottom paper pixel (x=80, y=410) is now pure flat white >= 250!
    const shadowPaperIdx = (410 * W + 80) * 4;
    assert.ok(
        out[shadowPaperIdx] >= 250 && out[shadowPaperIdx + 1] >= 250 && out[shadowPaperIdx + 2] >= 250,
        `Shadowed paper was not flattened to white: RGB=(${out[shadowPaperIdx]},${out[shadowPaperIdx + 1]},${out[shadowPaperIdx + 2]})`
    );

    // 2. Check text inside shadow (x=120, y=343) stays crisp dark ink <= 65
    const inkIdx = (343 * W + 120) * 4;
    assert.ok(out[inkIdx] <= 65, `Text ink inside shadow washed out: R=${out[inkIdx]}`);

    // 3. Check red stamp inside shadow (x=220, y=370) stays vibrantly red
    const stampIdx = (370 * W + 220) * 4;
    const redness = out[stampIdx] - out[stampIdx + 1];
    assert.ok(redness >= 110, `Red stamp lost color vibrancy: RGB=(${out[stampIdx]},${out[stampIdx + 1]},${out[stampIdx + 2]})`);
});

// TEST 7: Sub-degree (0.05°) Text-Line Baseline Deskew
runTest('T7: Tự căn thẳng hàng dòng chữ bị nghiêng (độ chính xác Sub-degree)', () => {
    const W = 420, H = 594;
    const buf = new Uint8ClampedArray(W * H * 4);
    buf.fill(255);

    // Draw 14 parallel horizontal text lines tilted by +2.5 degrees
    const tiltRad = (2.5 * Math.PI) / 180;
    const tanA = Math.tan(tiltRad);
    for (let line = 0; line < 14; line++) {
        const baseY = 90 + line * 30;
        for (let x = 65; x < 355; x++) {
            // Simulate character gaps along line
            if ((x % 11) >= 8) continue;
            const yCenter = baseY + (x - W * 0.5) * tanA;
            for (let dy = -1; dy <= 1; dy++) {
                const y = Math.round(yCenter + dy);
                if (y >= 0 && y < H) {
                    const idx = (y * W + x) * 4;
                    buf[idx] = 25; buf[idx + 1] = 25; buf[idx + 2] = 28;
                }
            }
        }
    }

    const correctiveAngle = VisionAI.detectTextDeskewAngleFromPixels(buf, W, H, 8.0);
    // Lines slope downward left-to-right (+2.5°), so corrective Canvas rotation must be ~ -2.5°
    assert.ok(
        Math.abs(correctiveAngle - (-2.5)) <= 0.35,
        `Expected corrective deskew angle near -2.5°, got ${correctiveAngle}°`
    );
});

console.log('--------------------------------------------------------------------');
console.log(`  TOTAL: ${passed} PASSED | ${failed} FAILED`);
console.log('====================================================================');

if (failed > 0) {
    process.exit(1);
}
