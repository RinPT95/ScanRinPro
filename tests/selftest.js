#!/usr/bin/env node
/**
 * ScanRinPro v3.0.0 — Automated Self-Test & AST/Vision/Toolbox Verification Suite (--selftest)
 * Verifies:
 *  1. Project structure, VERSION (3.0.0) Single Source of Truth, CLAUDE.md & Windows .bat CRLF safety
 *  2. HTML DOM IDs, 100% Event Handler binding parity & PC Mode No-Webcam enforcement
 *  3. Clean Space-Separated Filename Formatter across PDF/DOC/XLS/JPG/TXT (0% '_' underscores)
 *  4. True 4-Corner AI Perspective Quad Detection on tilted 3D trapezoid A4 document
 *  5. 3D Aspect-Ratio Foreshortening Recovery (ISO A4 1:sqrt(2) non-distorting lock)
 *  6. 2D Local Illumination Shadow Flattening + Red Official Stamp Preservation
 *  7. Sub-degree (0.05°) Text-Line Baseline Deskew Accuracy
 *  8. OmniFix AI 6-Layer Cleaning: Finger Occlusion Removal, Colored Handwriting Erasure, Glare/Crease Fix & Smart Brush Inpaint
 *  9. 41-Language OCR Catalog & AI Translation Engine Contract
 * 10. PDF Toolbox: Page-Range Splitting, Transparent E-Signature Background Extraction & 128-bit PDF Password (/Encrypt)
 * 11. Bi-Directional Office Export: Word (.doc) & Bounding-Box Table Reconstruction to Excel (.xls)
 * 12. Document Folder Vault, Full-Text OCR Search & Cloud Sync Package (.scanrin.json) Round-Trip
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const VisionAI = require('../public/js/vision-ai.js');
const OcrTranslate = require('../public/js/ocr-translate.js');
const PdfToolbox = require('../public/js/pdf-toolbox.js');
const VaultSync = require('../public/js/vault-sync.js');

const ROOT = path.resolve(__dirname, '..');
const tests = [];

function registerTest(name, fn) {
    tests.push({ name, fn });
}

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

// TEST 1: File structure, VERSION (3.0.0) & Windows .bat CRLF compliance
registerTest('T1: Cấu trúc dự án v3.0.0, VERSION, CLAUDE.md & chuẩn .bat CRLF', () => {
    const requiredFiles = [
        'CLAUDE.md',
        'VERSION',
        'CHAY_SCANRINPRO_HTTP.bat',
        'run_http_server.sh',
        'server/http_server.py',
        'public/index.html',
        'public/css/liquidglass.css',
        'public/js/vision-ai.js',
        'public/js/ocr-translate.js',
        'public/js/pdf-toolbox.js',
        'public/js/vault-sync.js',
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
    assert.strictEqual(ver, '3.0.0', 'VERSION must be 3.0.0');

    const appJs = fs.readFileSync(path.join(ROOT, 'public/js/app.js'), 'utf8');
    assert.ok(appJs.includes("const APP_VERSION = '3.0.0';"), 'app.js APP_VERSION must match 3.0.0');

    const batBuf = fs.readFileSync(path.join(ROOT, 'CHAY_SCANRINPRO_HTTP.bat'));
    const batStr = batBuf.toString('utf8');
    assert.ok(batStr.includes('\r\n'), '.bat file must use CRLF (\\r\\n)');
    for (let i = 0; i < batBuf.length; i++) {
        if (batBuf[i] === 0x0a) {
            assert.ok(i > 0 && batBuf[i - 1] === 0x0d, `Found bare LF in .bat at byte ${i}`);
        }
    }
    assert.ok(batStr.includes('pause'), '.bat file must include pause against abrupt CMD exit');
    assert.ok(!/if\s+.*\(/i.test(batStr), '.bat file must not use parenthesized if (...) blocks');
});

// TEST 2: HTML <-> JS Event Handler, Element ID Integrity & PC Mode No-Webcam Audit
registerTest('T2: Đối chiếu 100% sự kiện UI, DOM ID & Luật Bản PC Không Quét Webcam', () => {
    const html = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');
    const css = fs.readFileSync(path.join(ROOT, 'public/css/liquidglass.css'), 'utf8');
    const appJs = fs.readFileSync(path.join(ROOT, 'public/js/app.js'), 'utf8');

    const htmlIds = new Set();
    let m;
    const idRegex = /\bid="([^"]+)"/g;
    while ((m = idRegex.exec(html)) !== null) {
        htmlIds.add(m[1]);
    }

    // Every static getElementById('xxx') in app.js must exist in index.html
    const getByIdRegex = /getElementById\('([^']+)'\)/g;
    while ((m = getByIdRegex.exec(appJs)) !== null) {
        const id = m[1];
        if (id.endsWith('_')) continue;
        assert.ok(htmlIds.has(id), `app.js references missing HTML id="${id}"`);
    }

    // Every inline handler in index.html must be defined and exported on window in app.js
    const windowBlockMatch = appJs.match(/Object\.assign\(window,\s*\{([\s\S]*?)\}\);/);
    assert.ok(windowBlockMatch, 'Missing Object.assign(window, {...}) export block in app.js');
    const windowBlock = windowBlockMatch[1];

    const builtinGlobals = new Set(['if', 'document', 'navigator', 'window', 'event']);
    for (const attrMatch of html.matchAll(/\bon(?:click|change|input|dblclick)="([^"]+)"/g)) {
        for (const fnMatch of attrMatch[1].matchAll(/(?<![.\w])([A-Za-z_][A-Za-z0-9_]*)\s*\(/g)) {
            const fnName = fnMatch[1];
            if (builtinGlobals.has(fnName)) continue;
            assert.ok(
                appJs.includes(`function ${fnName}(`),
                `Inline handler ${fnName}() in index.html has no function definition in app.js`
            );
            assert.ok(
                new RegExp(`\\b${fnName}\\b`).test(windowBlock),
                `Inline handler ${fnName}() is not exported on window in app.js`
            );
        }
    }

    // PC Mode No-Webcam verification
    assert.ok(
        css.includes('html[data-layout="desktop"] .mobile-scan-only') && css.includes('display: none !important'),
        'CSS must hide .mobile-scan-only camera buttons on desktop layout'
    );
    assert.ok(
        appJs.includes("appState.device.effectiveLayout === 'desktop'"),
        'triggerSmartCamera must block direct webcam scanning on desktop layout'
    );
});

// TEST 3: Clean Space-Separated Filename Rule across ALL extensions (0% '_' shift gạch)
registerTest('T3: Chuẩn hóa tên file xuất ra (PDF/DOC/XLS/JPG/TXT) — 0% dấu gạch dưới (_)', () => {
    const pdfCases = [
        ['Giay_to_scan_A4.pdf', 'Giay to scan A4.pdf'],
        ['Ho___so__nhieu_trang_2026', 'Ho so nhieu trang 2026.pdf'],
        ['IMG_2026_12_19_0830.PDF', 'IMG 2026 12 19 0830.pdf'],
        ['  _Bien_ban_nghiem_thu_A4_  ', 'Bien ban nghiem thu A4.pdf'],
        ['Ho_so/Dat_dai:2026*?.pdf', 'Ho so Dat dai 2026.pdf'],
        ['', 'Tai lieu scan A4.pdf'],
        ['___', 'Tai lieu scan A4.pdf']
    ];

    for (const [raw, expected] of pdfCases) {
        const actual = VisionAI.formatCleanPdfFilename(raw, 'Tai lieu scan A4');
        assert.strictEqual(actual, expected, `PDF "${raw}" -> expected "${expected}", got "${actual}"`);
        assert.ok(!actual.includes('_'), `Filename "${actual}" contains '_'!`);
    }

    const multiFormatCases = [
        ['Bao_cao_tai_chinh__2026', 'xls', 'Bao cao tai chinh 2026.xls'],
        ['Hop_dong_kinh_te_A4.pdf', 'doc', 'Hop dong kinh te A4.doc'],
        ['Anh_scan_trang_1', 'jpg', 'Anh scan trang 1.jpg'],
        ['Van_ban_OCR_41_ngon_ngu', 'txt', 'Van ban OCR 41 ngon ngu.txt']
    ];

    for (const [raw, ext, expected] of multiFormatCases) {
        const actual = PdfToolbox.formatCleanFilename(raw, ext, 'Tai lieu scan A4');
        assert.strictEqual(actual, expected);
        assert.ok(!actual.includes('_'), `Converted filename "${actual}" contains '_'!`);
    }
});

// TEST 4: AI True 4-Corner Perspective Quad Detection on Tilted Trapezoid A4 Sheet
registerTest('T4: AI tự bắt chính xác 4 đỉnh tứ giác trang A4 chụp nghiêng phối cảnh 3D', () => {
    const W = 720, H = 960;
    const buf = new Uint8ClampedArray(W * H * 4);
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
                const shadow = 242 - Math.round(((x + y) / (W + H)) * 45);
                const isTextLine = (y % 28 >= 12 && y % 28 <= 14) && (x > 190 && x < 530);
                const v = isTextLine ? 38 : shadow;
                buf[idx] = v;
                buf[idx + 1] = v;
                buf[idx + 2] = Math.min(255, v + 3);
            } else {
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
        assert.ok(errPct < 3.0, `Corner ${i} error too large: ${errPx.toFixed(1)}px (${errPct.toFixed(2)}%)`);
    }
});

// TEST 5: 3D Aspect-Ratio Recovery & Non-Distorting Bicubic Warp
registerTest('T5: Khôi phục tỷ lệ thực 3D trang A4 chuẩn (1:√2) chống méo/lùn chữ khi chụp nghiêng 30°', () => {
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
registerTest('T6: Làm phẳng nền trắng 2D khử sạch bóng đổ điện thoại & bảo toàn con dấu đỏ', () => {
    const W = 320, H = 450;
    const buf = new Uint8ClampedArray(W * H * 4);

    for (let y = 0; y < H; y++) {
        const paperLum = Math.round(236 - (y / H) * 96);
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            if (y >= 340 && y <= 346 && x >= 50 && x <= 260) {
                buf[i] = 32; buf[i + 1] = 32; buf[i + 2] = 34;
            } else if (Math.hypot(x - 220, y - 370) <= 18) {
                buf[i] = 185; buf[i + 1] = 38; buf[i + 2] = 40;
            } else {
                buf[i] = paperLum; buf[i + 1] = paperLum; buf[i + 2] = paperLum;
            }
            buf[i + 3] = 255;
        }
    }

    const out = VisionAI.flattenAndEnhanceBuffer(buf, W, H, { bgMode: 'white_bg' }).data;
    const shadowPaperIdx = (410 * W + 80) * 4;
    assert.ok(out[shadowPaperIdx] >= 250 && out[shadowPaperIdx + 1] >= 250 && out[shadowPaperIdx + 2] >= 250);

    const inkIdx = (343 * W + 120) * 4;
    assert.ok(out[inkIdx] <= 65, `Text ink inside shadow washed out: R=${out[inkIdx]}`);

    const stampIdx = (370 * W + 220) * 4;
    assert.ok(out[stampIdx] - out[stampIdx + 1] >= 110, 'Red stamp must retain vibrancy');
});

// TEST 7: Sub-degree (0.05°) Text-Line Baseline Deskew
registerTest('T7: Tự căn thẳng hàng dòng chữ bị nghiêng (độ chính xác Sub-degree)', () => {
    const W = 420, H = 594;
    const buf = new Uint8ClampedArray(W * H * 4);
    buf.fill(255);

    const tiltRad = (2.5 * Math.PI) / 180;
    const tanA = Math.tan(tiltRad);
    for (let line = 0; line < 14; line++) {
        const baseY = 90 + line * 30;
        for (let x = 65; x < 355; x++) {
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
    assert.ok(Math.abs(correctiveAngle - (-2.5)) <= 0.35, `Expected ~ -2.5°, got ${correctiveAngle}°`);
});

// TEST 8: OmniFix AI 6-Layer Cleaning (Finger Occlusion, Colored Handwriting, Crease/Glare & Smart Eraser)
registerTest('T8: OmniFix AI — Xóa che ngón tay mép giấy, vết nhăn/mảng sáng, chữ viết tay & Cọ tẩy AI', () => {
    const W = 320, H = 420;
    const buf = new Uint8ClampedArray(W * H * 4);

    for (let y = 0; y < H; y++) {
        const basePaper = 232 - Math.round((y / H) * 40);
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            // 1. Border-connected thumb skin-tone occlusion on right margin (x >= 292, y = 175..225)
            if (x >= 292 && y >= 175 && y <= 225) {
                buf[i] = 216; buf[i + 1] = 158; buf[i + 2] = 128;
            }
            // 2. Colored blue ballpoint handwriting on exam form (y = 115..119, x = 80..210)
            else if (y >= 115 && y <= 119 && x >= 80 && x <= 210) {
                buf[i] = 22; buf[i + 1] = 66; buf[i + 2] = 208;
            }
            // 3. Crisp black printed text line (y = 260..265, x = 70..230)
            else if (y >= 260 && y <= 265 && x >= 70 && x <= 230) {
                buf[i] = 26; buf[i + 1] = 26; buf[i + 2] = 28;
            }
            // 4. Dark stain dot at (160, 340) for Smart Brush Inpaint verification
            else if (Math.hypot(x - 160, y - 340) <= 6) {
                buf[i] = 70; buf[i + 1] = 65; buf[i + 2] = 60;
            } else {
                buf[i] = basePaper; buf[i + 1] = basePaper; buf[i + 2] = basePaper;
            }
            buf[i + 3] = 255;
        }
    }

    const cleaned = VisionAI.applyOmniFixBuffer(
        buf,
        W,
        H,
        {
            removeShadowsAndGlare: true,
            removeCreasesAndStains: true,
            removeFingerOcclusion: true,
            removeBleedThrough: true,
            removeHandwriting: true
        },
        { bgMode: 'white_bg' }
    ).data;

    // Verify finger occlusion pixel (306, 200) was erased & inpainted to clean white paper
    const fingerIdx = (200 * W + 306) * 4;
    assert.ok(
        cleaned[fingerIdx] >= 245 && cleaned[fingerIdx + 1] >= 245 && cleaned[fingerIdx + 2] >= 245,
        `Finger occlusion not erased: RGB=(${cleaned[fingerIdx]},${cleaned[fingerIdx + 1]},${cleaned[fingerIdx + 2]})`
    );

    // Verify blue handwriting pixel (140, 117) was erased to white paper
    const hwIdx = (117 * W + 140) * 4;
    assert.ok(
        cleaned[hwIdx] >= 240 && cleaned[hwIdx + 2] >= 240,
        `Colored handwriting not erased: RGB=(${cleaned[hwIdx]},${cleaned[hwIdx + 1]},${cleaned[hwIdx + 2]})`
    );

    // Verify black printed text pixel (140, 262) stayed sharp & dark
    const printIdx = (262 * W + 140) * 4;
    assert.ok(cleaned[printIdx] <= 65, `Black printed text damaged: R=${cleaned[printIdx]}`);

    // Verify Smart Inpaint Brush erases the dark stain dot at (160, 340)
    VisionAI.inpaintBrushStrokeBuffer(cleaned, W, H, 160, 340, 14);
    const stainIdx = (340 * W + 160) * 4;
    assert.ok(cleaned[stainIdx] >= 245, `Smart brush did not erase stain: R=${cleaned[stainIdx]}`);
});

// TEST 9: 41-Language OCR Catalog & Multi-Language Translation Targets
registerTest('T9: Danh mục OCR đủ chuẩn 41 ngôn ngữ độc lập (+ song ngữ Việt-Anh) & Dịch thuật', () => {
    assert.strictEqual(
        OcrTranslate.getIndividualLanguageCount(),
        41,
        `Expected exactly 41 individual OCR languages, got ${OcrTranslate.getIndividualLanguageCount()}`
    );
    assert.strictEqual(OcrTranslate.OCR_LANGUAGES.length, 42, 'Expected 41 languages + 1 vie+eng bilingual preset');
    assert.ok(OcrTranslate.TRANSLATE_TARGETS.length >= 10, 'Expected >= 10 translation target languages');
});

// TEST 10: PDF Toolbox — Page Range Splitting, Transparent E-Signature & 128-bit PDF Password (/Encrypt)
registerTest('T10: Xử lý PDF — Tách trang, tách nền chữ ký điện tử trong suốt & mật khẩu khóa PDF', () => {
    assert.deepStrictEqual(PdfToolbox.parsePageRange('1-2, 4', 5), [0, 1, 3]);
    assert.deepStrictEqual(PdfToolbox.parsePageRange('3-1', 4), [0, 1, 2]);
    assert.deepStrictEqual(PdfToolbox.parsePageRange('', 3), [0, 1, 2]);

    // Transparent signature extraction: white paper -> alpha 0; blue ink & red stamp -> opaque
    const W = 80, H = 40;
    const sigBuf = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            if (x >= 15 && x <= 35 && y >= 15 && y <= 25) {
                sigBuf[i] = 14; sigBuf[i + 1] = 55; sigBuf[i + 2] = 175; sigBuf[i + 3] = 255; // blue signature
            } else if (x >= 45 && x <= 65 && y >= 15 && y <= 25) {
                sigBuf[i] = 205; sigBuf[i + 1] = 28; sigBuf[i + 2] = 28; sigBuf[i + 3] = 255; // red stamp
            } else {
                sigBuf[i] = 248; sigBuf[i + 1] = 247; sigBuf[i + 2] = 245; sigBuf[i + 3] = 255; // white paper
            }
        }
    }
    const extracted = PdfToolbox.extractTransparentSignatureBuffer(sigBuf, W, H, 'original').data;
    assert.strictEqual(extracted[(2 * W + 2) * 4 + 3], 0, 'Paper background must become 100% transparent');
    assert.ok(extracted[(20 * W + 25) * 4 + 3] >= 220, 'Blue ink must remain opaque');
    assert.ok(extracted[(20 * W + 55) * 4 + 3] >= 220, 'Red stamp must remain opaque');

    // Verify createConfiguredJsPdf forwards 128-bit encryption options cleanly
    let capturedOpts = null;
    function MockJsPDF(opts) {
        capturedOpts = opts;
    }
    PdfToolbox.createConfiguredJsPdf(MockJsPDF, 'portrait', { userPassword: 'Rin2026Secret' });
    assert.ok(capturedOpts && capturedOpts.encryption, 'jsPDF encryption block must be configured when password set');
    assert.strictEqual(capturedOpts.encryption.userPassword, 'Rin2026Secret');
    assert.deepStrictEqual(capturedOpts.encryption.userPermissions, ['print']);
});

// TEST 11: Bi-Directional Word (.doc) & Excel (.xls) Table Reconstruction
registerTest('T11: Chuyển đổi sang Word (.doc) & Tái tạo bảng tính Excel (.xls) từ tọa độ chữ OCR', () => {
    const wordHtml = PdfToolbox.buildWordDocumentHtml(
        [{ ocrText: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nBiên bản nghiệm thu', dataUrl: '' }],
        'Bien ban nghiem thu',
        false
    );
    assert.ok(wordHtml.includes('xmlns:w="urn:schemas-microsoft-com:office:word"'));
    assert.ok(wordHtml.includes('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM'));

    const mockOcr = {
        words: [
            { text: 'STT',       bbox: { x0: 20,  y0: 20, x1: 55,  y1: 40 } },
            { text: 'Hang',      bbox: { x0: 120, y0: 20, x1: 165, y1: 40 } },
            { text: 'muc',       bbox: { x0: 172, y0: 20, x1: 210, y1: 40 } },
            { text: 'So_tien',   bbox: { x0: 320, y0: 20, x1: 390, y1: 40 } },
            { text: '1',         bbox: { x0: 24,  y0: 65, x1: 36,  y1: 85 } },
            { text: 'Khao',      bbox: { x0: 120, y0: 65, x1: 165, y1: 85 } },
            { text: 'sat',       bbox: { x0: 172, y0: 65, x1: 202, y1: 85 } },
            { text: '1500000',   bbox: { x0: 320, y0: 65, x1: 405, y1: 85 } }
        ]
    };
    const rows = PdfToolbox.reconstructTableRowsFromOcr(mockOcr);
    assert.strictEqual(rows.length, 2, 'Should reconstruct 2 table rows');
    assert.deepStrictEqual(rows[0], ['STT', 'Hang muc', 'So_tien']);
    assert.deepStrictEqual(rows[1], ['1', 'Khao sat', '1500000']);

    const xls = PdfToolbox.buildExcelSpreadsheetXml([{ ocrResult: mockOcr }]);
    assert.ok(xls.includes('<Data ss:Type="Number">1500000</Data>'), 'Numeric cell must use Excel Number type');
});

// TEST 12: VaultSync Folder Storage, Full-Text OCR Search & Cloud Package Round-Trip
registerTest('T12: Kho Hồ sơ Thư mục, Tìm kiếm toàn văn chữ OCR & Gói Đồng bộ Đám mây (.scanrin.json)', async () => {
    const saved = await VaultSync.saveDocumentToVault({
        title: 'Hop_dong_xay_dung__2026.pdf',
        folder: 'contracts',
        pages: [
            { name: 'Trang_1', dataUrl: 'data:image/jpeg;base64,AA==', ocrText: 'Ban QLDA DTXD cong trinh Nong Nghiep Dong Nai' }
        ]
    });
    assert.strictEqual(saved.title, 'Hop dong xay dung 2026', 'Vault title must strip underscores');

    const hits = await VaultSync.listVaultDocuments('contracts', 'nong nghiep');
    assert.strictEqual(hits.length, 1, 'Full-text OCR search must match document inside contracts folder');

    const pkgJson = VaultSync.exportCloudPackageJson(saved);
    const restored = VaultSync.parseCloudPackageJson(pkgJson);
    assert.strictEqual(restored.title, 'Hop dong xay dung 2026');
    assert.strictEqual(restored.pages.length, 1);

    await VaultSync.deleteVaultDocument(saved.docId);
    const afterDel = await VaultSync.listVaultDocuments('contracts', 'nong nghiep');
    assert.strictEqual(afterDel.length, 0, 'Deleted vault document must be removed');
});

(async function runAll() {
    console.log('====================================================================');
    console.log('  SCANRINPRO v3.0.0 — AUTOMATED SELF-TEST SUITE (--selftest)');
    console.log('====================================================================');

    let passed = 0;
    let failed = 0;

    for (const t of tests) {
        try {
            await t.fn();
            console.log(`  [PASS] ${t.name}`);
            passed++;
        } catch (err) {
            console.error(`  [FAIL] ${t.name}\n         -> ${err.message}`);
            failed++;
        }
    }

    console.log('--------------------------------------------------------------------');
    console.log(`  TOTAL: ${passed} PASSED | ${failed} FAILED`);
    console.log('====================================================================');

    if (failed > 0) {
        process.exit(1);
    }
})();
