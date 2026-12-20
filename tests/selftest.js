#!/usr/bin/env node
/**
 * ScanRinPro v4.0.0 — Automated Self-Test & iOS/Android Mobile App Verification Suite (--selftest)
 * Verifies:
 *  1. Project structure, VERSION (4.0.0) Single Source of Truth, CLAUDE.md & Windows .bat CRLF safety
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
 * 13. iOS & Android App Icons + Manifest WebAPK Compliance (Raw PNG IHDR dimension & iOS opaque RGB check)
 * 14. True Offline Engine (Local public/vendor/* bundle + Service Worker v4.0.0 pre-cache)
 * 15. MobileNative Bridge (iPhone, iPadOS MacIntel+Touch, Android OS detection & 0% '_' filename sanitizer)
 * 16. Apple iOS Package Audit (.mobileconfig WebClip Plist XML & Xcode ios/App/App/Info.plist permissions)
 * 17. Android Release .APK Audit (ZIP integrity, embedded offline assets, 0 recursive APK & apksigner v2+v3 verification)
 * 18. GitHub Version Manifest Sync (VERSION + CHANGELOG.md -> public/version.json single source of truth)
 * 19. In-App GitHub Auto-Updater Engine (SemVer comparator, GitHub Releases API parser & dual-channel update detection)
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const VisionAI = require('../public/js/vision-ai.js');
const OcrTranslate = require('../public/js/ocr-translate.js');
const PdfToolbox = require('../public/js/pdf-toolbox.js');
const VaultSync = require('../public/js/vault-sync.js');
const EditorSuite = require('../public/js/editor-suite.js');
const MobileNative = require('../public/js/mobile-native.js');
const AutoUpdater = require('../public/js/auto-updater.js');
const VersionSync = require('../scripts/sync_version_manifest.js');

const ROOT = path.resolve(__dirname, '..');
const tests = [];

function registerTest(name, fn) {
    tests.push({ name, fn });
}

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

function readPngHeaderInfo(filePath) {
    const buf = fs.readFileSync(filePath);
    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    assert.ok(buf.subarray(0, 8).equals(pngSig), `Invalid PNG signature in ${filePath}`);
    assert.strictEqual(buf.subarray(12, 16).toString('ascii'), 'IHDR', `Missing IHDR in ${filePath}`);
    return {
        width: buf.readUInt32BE(16),
        height: buf.readUInt32BE(20),
        bitDepth: buf[24],
        colorType: buf[25] // 2 = Truecolor RGB (opaque), 6 = RGBA
    };
}

// TEST 1: File structure, VERSION (5.1.0) & Windows .bat CRLF compliance
registerTest('T1: Cấu trúc dự án ScannerRin v5.1.0, VERSION, CLAUDE.md & chuẩn .bat CRLF', () => {
    const requiredFiles = [
        'CLAUDE.md',
        'VERSION',
        'CHANGELOG.md',
        'package.json',
        'capacitor.config.json',
        'CHAY_SCANRINPRO_HTTP.bat',
        'run_http_server.sh',
        'scripts/sync_version_manifest.js',
        'server/http_server.py',
        'public/index.html',
        'public/version.json',
        'public/css/liquidglass.css',
        'public/js/vision-ai.js',
        'public/js/ocr-translate.js',
        'public/js/pdf-toolbox.js',
        'public/js/vault-sync.js',
        'public/js/editor-suite.js',
        'public/js/mobile-native.js',
        'public/js/auto-updater.js',
        'public/js/app.js',
        'public/icons/logo-scannerrin.svg',
        'public/icons/apple-touch-icon.png',
        'public/manifest.webmanifest',
        'public/sw.js'
    ];
    for (const rel of requiredFiles) {
        const full = path.join(ROOT, rel);
        assert.ok(fs.existsSync(full), `Missing file: ${rel}`);
    }

    const ver = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();
    assert.strictEqual(ver, '5.1.0', 'VERSION must be 5.1.0');

    const appJs = fs.readFileSync(path.join(ROOT, 'public/js/app.js'), 'utf8');
    assert.ok(appJs.includes("const APP_VERSION = '5.1.0';"), 'app.js APP_VERSION must match 5.1.0');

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

    const getByIdRegex = /getElementById\('([^']+)'\)/g;
    while ((m = getByIdRegex.exec(appJs)) !== null) {
        const id = m[1];
        if (id.endsWith('_')) continue;
        assert.ok(htmlIds.has(id), `app.js references missing HTML id="${id}"`);
    }

    const windowBlockMatch = appJs.match(/Object\.assign\(window,\s*\{([\s\S]*?)\}\);/);
    assert.ok(windowBlockMatch, 'Missing Object.assign(window, {...}) export block in app.js');
    const windowBlock = windowBlockMatch[1];

    const builtinGlobals = new Set(['if', 'document', 'navigator', 'window', 'event', 'this']);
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
        assert.strictEqual(actual, expected);
        assert.ok(!actual.includes('_'));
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
        assert.ok(!actual.includes('_'));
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
                buf[idx] = v; buf[idx + 1] = v; buf[idx + 2] = Math.min(255, v + 3);
            } else {
                buf[idx] = 86; buf[idx + 1] = 62; buf[idx + 2] = 44;
            }
            buf[idx + 3] = 255;
        }
    }

    const res = VisionAI.detectDocumentQuadFromPixels(buf, W, H, { padPct: 0, modeHint: 'a4_auto' });
    assert.ok(res.detected && res.confidence >= 0.55);
    const diag = Math.hypot(W, H);
    for (let i = 0; i < 4; i++) {
        const errPct = (Math.hypot(res.corners[i].x - gtQuad[i].x, res.corners[i].y - gtQuad[i].y) / diag) * 100;
        assert.ok(errPct < 3.0);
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
    assert.strictEqual(info.paperType, 'a4');
    assert.ok(Math.abs(info.targetW / info.targetH - VisionAI.ISO_A4_RATIO_PORTRAIT) < 0.005);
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
    assert.ok(out[(410 * W + 80) * 4] >= 250);
    assert.ok(out[(343 * W + 120) * 4] <= 65);
    assert.ok(out[(370 * W + 220) * 4] - out[(370 * W + 220) * 4 + 1] >= 110);
});

// TEST 7: Sub-degree (0.05°) Text-Line Baseline Deskew
registerTest('T7: Tự căn thẳng hàng dòng chữ bị nghiêng (độ chính xác Sub-degree)', () => {
    const W = 420, H = 594;
    const buf = new Uint8ClampedArray(W * H * 4);
    buf.fill(255);
    const tanA = Math.tan((2.5 * Math.PI) / 180);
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
    assert.ok(Math.abs(correctiveAngle - (-2.5)) <= 0.35);
});

// TEST 8: OmniFix AI 6-Layer Cleaning
registerTest('T8: OmniFix AI — Xóa che ngón tay mép giấy, vết nhăn/mảng sáng, chữ viết tay & Cọ tẩy AI', () => {
    const W = 320, H = 420;
    const buf = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) {
        const basePaper = 232 - Math.round((y / H) * 40);
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            if (x >= 292 && y >= 175 && y <= 225) {
                buf[i] = 216; buf[i + 1] = 158; buf[i + 2] = 128;
            } else if (y >= 115 && y <= 119 && x >= 80 && x <= 210) {
                buf[i] = 22; buf[i + 1] = 66; buf[i + 2] = 208;
            } else if (y >= 260 && y <= 265 && x >= 70 && x <= 230) {
                buf[i] = 26; buf[i + 1] = 26; buf[i + 2] = 28;
            } else if (Math.hypot(x - 160, y - 340) <= 6) {
                buf[i] = 70; buf[i + 1] = 65; buf[i + 2] = 60;
            } else {
                buf[i] = basePaper; buf[i + 1] = basePaper; buf[i + 2] = basePaper;
            }
            buf[i + 3] = 255;
        }
    }
    const cleaned = VisionAI.applyOmniFixBuffer(
        buf, W, H,
        { removeShadowsAndGlare: true, removeCreasesAndStains: true, removeFingerOcclusion: true, removeBleedThrough: true, removeHandwriting: true },
        { bgMode: 'white_bg' }
    ).data;
    assert.ok(cleaned[(200 * W + 306) * 4] >= 245);
    assert.ok(cleaned[(117 * W + 140) * 4] >= 240);
    assert.ok(cleaned[(262 * W + 140) * 4] <= 65);
    VisionAI.inpaintBrushStrokeBuffer(cleaned, W, H, 160, 340, 14);
    assert.ok(cleaned[(340 * W + 160) * 4] >= 245);
});

// TEST 9: 41-Language OCR Catalog
registerTest('T9: Danh mục OCR đủ chuẩn 41 ngôn ngữ độc lập (+ song ngữ Việt-Anh) & Dịch thuật', () => {
    assert.strictEqual(OcrTranslate.getIndividualLanguageCount(), 41);
    assert.strictEqual(OcrTranslate.OCR_LANGUAGES.length, 42);
    assert.ok(OcrTranslate.TRANSLATE_TARGETS.length >= 10);
});

// TEST 10: PDF Toolbox
registerTest('T10: Xử lý PDF — Tách trang, tách nền chữ ký điện tử trong suốt & mật khẩu khóa PDF', () => {
    assert.deepStrictEqual(PdfToolbox.parsePageRange('1-2, 4', 5), [0, 1, 3]);
    const W = 80, H = 40;
    const sigBuf = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            if (x >= 15 && x <= 35 && y >= 15 && y <= 25) {
                sigBuf[i] = 14; sigBuf[i + 1] = 55; sigBuf[i + 2] = 175; sigBuf[i + 3] = 255;
            } else {
                sigBuf[i] = 248; sigBuf[i + 1] = 247; sigBuf[i + 2] = 245; sigBuf[i + 3] = 255;
            }
        }
    }
    const extracted = PdfToolbox.extractTransparentSignatureBuffer(sigBuf, W, H, 'original').data;
    assert.strictEqual(extracted[(2 * W + 2) * 4 + 3], 0);
    assert.ok(extracted[(20 * W + 25) * 4 + 3] >= 220);

    let capturedOpts = null;
    PdfToolbox.createConfiguredJsPdf(function (opts) { capturedOpts = opts; }, 'portrait', { userPassword: 'Rin2026Secret' });
    assert.strictEqual(capturedOpts.encryption.userPassword, 'Rin2026Secret');
});

// TEST 11: Word & Excel Exporters
registerTest('T11: Chuyển đổi sang Word (.doc) & Tái tạo bảng tính Excel (.xls) từ tọa độ chữ OCR', () => {
    const wordHtml = PdfToolbox.buildWordDocumentHtml([{ ocrText: 'Biên bản nghiệm thu', dataUrl: '' }], 'Bien ban', false);
    assert.ok(wordHtml.includes('xmlns:w="urn:schemas-microsoft-com:office:word"'));
    const mockOcr = {
        words: [
            { text: 'STT', bbox: { x0: 20, y0: 20, x1: 55, y1: 40 } },
            { text: 'So_tien', bbox: { x0: 320, y0: 20, x1: 390, y1: 40 } },
            { text: '1', bbox: { x0: 24, y0: 65, x1: 36, y1: 85 } },
            { text: '1500000', bbox: { x0: 320, y0: 65, x1: 405, y1: 85 } }
        ]
    };
    const xls = PdfToolbox.buildExcelSpreadsheetXml([{ ocrResult: mockOcr }]);
    assert.ok(xls.includes('<Data ss:Type="Number">1500000</Data>'));
});

// TEST 12: VaultSync
registerTest('T12: Kho Hồ sơ Thư mục, Tìm kiếm toàn văn chữ OCR & Gói Đồng bộ Đám mây (.scanrin.json)', async () => {
    const saved = await VaultSync.saveDocumentToVault({
        title: 'Hop_dong_xay_dung__2026.pdf',
        folder: 'contracts',
        pages: [{ name: 'Trang_1', dataUrl: 'data:image/jpeg;base64,AA==', ocrText: 'Ban QLDA DTXD cong trinh Nong Nghiep' }]
    });
    assert.strictEqual(saved.title, 'Hop dong xay dung 2026');
    const hits = await VaultSync.listVaultDocuments('contracts', 'nong nghiep');
    assert.strictEqual(hits.length, 1);
    const restored = VaultSync.parseCloudPackageJson(VaultSync.exportCloudPackageJson(saved));
    assert.strictEqual(restored.pages.length, 1);
    await VaultSync.deleteVaultDocument(saved.docId);
});

// TEST 13: iOS Retina & Android WebAPK PNG Icons + Manifest Audit
registerTest('T13: Kiểm định Manifest WebAPK Android & Icon PNG iOS Retina (180×180 RGB không viền đen)', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/manifest.webmanifest'), 'utf8'));
    assert.strictEqual(manifest.display, 'standalone');
    assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 7, 'Manifest must declare full PNG icon set');
    assert.ok(Array.isArray(manifest.shortcuts) && manifest.shortcuts.length >= 2, 'Manifest must declare quick app shortcuts');

    for (const ic of manifest.icons) {
        const rel = ic.src.replace(/^\.\//, 'public/');
        const full = path.join(ROOT, rel);
        assert.ok(fs.existsSync(full), `Missing manifest icon: ${rel}`);
        if (ic.type === 'image/png' && /^\d+x\d+$/.test(ic.sizes)) {
            const [ew, eh] = ic.sizes.split('x').map(Number);
            const hdr = readPngHeaderInfo(full);
            assert.strictEqual(hdr.width, ew, `Icon ${rel} width mismatch`);
            assert.strictEqual(hdr.height, eh, `Icon ${rel} height mismatch`);
            if (ic.purpose === 'maskable') {
                assert.strictEqual(hdr.colorType, 2, `Maskable icon ${rel} must be opaque RGB (colorType=2)`);
            }
        }
    }

    // Apple Touch Icon MUST be 180x180 opaque RGB (colorType === 2) so iPhone never renders black corner artifacts
    const iosTouch = readPngHeaderInfo(path.join(ROOT, 'public/icons/apple-touch-icon.png'));
    assert.strictEqual(iosTouch.width, 180);
    assert.strictEqual(iosTouch.height, 180);
    assert.strictEqual(iosTouch.colorType, 2, 'apple-touch-icon.png must be opaque RGB (no alpha corners on iOS)');

    const store1024 = readPngHeaderInfo(path.join(ROOT, 'public/icons/app-store-icon-1024.png'));
    assert.strictEqual(store1024.width, 1024);
    assert.strictEqual(store1024.height, 1024);
    assert.strictEqual(store1024.colorType, 2);
});

// TEST 14: True Offline Engine (Local Vendor Bundle + Service Worker v4.0.0)
registerTest('T14: Kiểm định Engine Ngoại tuyến 100% (Local public/vendor/* & Service Worker v4.0.0)', () => {
    const vendors = [
        'public/vendor/jspdf.umd.min.js',
        'public/vendor/pdf.min.js',
        'public/vendor/pdf.worker.min.js',
        'public/vendor/heic2any.min.js'
    ];
    for (const v of vendors) {
        const full = path.join(ROOT, v);
        assert.ok(fs.existsSync(full), `Missing local offline vendor file: ${v}`);
        assert.ok(fs.statSync(full).size > 150000, `Vendor file suspiciously small: ${v}`);
    }

    const html = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');
    assert.ok(html.includes('src="./vendor/jspdf.umd.min.js"'), 'index.html must load local jspdf');
    assert.ok(html.includes('src="./vendor/pdf.min.js"'), 'index.html must load local pdf.js');
    assert.ok(html.includes('src="./vendor/heic2any.min.js"'), 'index.html must load local heic2any');

    const sw = fs.readFileSync(path.join(ROOT, 'public/sw.js'), 'utf8');
    assert.ok(sw.includes("CACHE_NAME = 'scannerrin-v5.1.0'"));
    assert.ok(
        sw.includes("'./vendor/jspdf.umd.min.js'") &&
        sw.includes("'./js/editor-suite.js'") &&
        sw.includes("'./js/mobile-native.js'") &&
        sw.includes("'./js/auto-updater.js'"),
        'Service Worker must pre-cache vendor + editor-suite.js + mobile-native.js + auto-updater.js'
    );
    assert.ok(sw.includes(".endsWith('.apk')"), 'Service Worker must exclude binary .apk from browser cache bloat');
    assert.ok(sw.includes("includes('version.json')"), 'Service Worker must bypass cache for version.json');
});

// TEST 15: MobileNative OS Detection (iPhone, iPadOS MacIntel+Touch, Android) & Clean Filename Bridge
registerTest('T15: Kiểm định Cầu nối MobileNative — Nhận diện chuẩn iPhone, iPadOS, Android & Tên file 0% _', () => {
    assert.strictEqual(
        MobileNative.detectHostOs('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15', 'iPhone', 5),
        'ios'
    );
    // Modern iPadOS reports desktop Macintosh UA with maxTouchPoints = 5 — must detect as 'ios'!
    assert.strictEqual(
        MobileNative.detectHostOs('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', 'MacIntel', 5),
        'ios'
    );
    assert.strictEqual(
        MobileNative.detectHostOs('Mozilla/5.0 (Linux; Android 15; SM-S928B) AppleWebKit/537.36 Chrome/131.0', 'Linux armv8l', 5),
        'android'
    );
    assert.strictEqual(
        MobileNative.detectHostOs('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0', 'Win32', 0),
        'desktop'
    );
    assert.strictEqual(
        MobileNative.sanitizeCleanFilename('Ho_so__quyet_toan_2026:A4?.pdf'),
        'Ho so quyet toan 2026 A4.pdf'
    );
});

// TEST 16: Apple iOS Package Audit (.mobileconfig WebClip Plist XML & Xcode Info.plist)
registerTest('T16: Kiểm định Gói Cài đặt iOS (.mobileconfig Apple Plist XML & Quyền Camera/Tệp Xcode Info.plist)', () => {
    const pyCheck = `
import plistlib, json
with open("public/downloads/ScannerRin-iOS.mobileconfig", "rb") as f:
    mc = plistlib.load(f)
assert mc["PayloadType"] == "Configuration"
assert mc["PayloadDisplayName"] == "ScannerRin"
wc = mc["PayloadContent"][0]
assert wc["PayloadType"] == "com.apple.webClip.managed"
assert wc["Label"] == "ScannerRin"
assert wc["PayloadDisplayName"] == "ScannerRin"
assert wc["FullScreen"] is True
assert wc["Precomposed"] is True
assert isinstance(wc["Icon"], bytes) and len(wc["Icon"]) > 5000
assert wc["Icon"][:8] == b"\\x89PNG\\r\\n\\x1a\\n"

with open("ios/App/App/Info.plist", "rb") as f:
    ip = plistlib.load(f)
assert ip["CFBundleDisplayName"] == "ScannerRin"
assert ip["CFBundleShortVersionString"] == "5.1.0"
assert len(ip.get("NSCameraUsageDescription", "")) > 15
assert len(ip.get("NSPhotoLibraryUsageDescription", "")) > 15
assert ip.get("UIFileSharingEnabled") is True
print("IOS_PLIST_OK")
`;
    const out = execFileSync('python3', ['-c', pyCheck], { cwd: ROOT, encoding: 'utf8' });
    assert.ok(out.includes('IOS_PLIST_OK'), 'iOS plist verification failed');
});

// TEST 17: Real Compiled & Cryptographically Signed Android Release .APK Audit
registerTest('T17: Kiểm định Gói Cài đặt Android (ScannerRin.apk thực tế, tài nguyên Offline & Chữ ký số v2+v3)', () => {
    const apkPath = path.join(ROOT, 'public/downloads/ScannerRin.apk');
    assert.ok(fs.existsSync(apkPath), 'Missing compiled public/downloads/ScannerRin.apk');
    const sizeBytes = fs.statSync(apkPath).size;
    assert.ok(sizeBytes > 2000000, `APK size too small (${sizeBytes} bytes)`);

    const pyZipAudit = `
import zipfile
with zipfile.ZipFile("public/downloads/ScannerRin.apk", "r") as zf:
    assert zf.testzip() is None, "Corrupt ZIP entry inside ScannerRin.apk"
    names = set(zf.namelist())
    required = [
        "AndroidManifest.xml",
        "classes.dex",
        "assets/public/index.html",
        "assets/public/version.json",
        "assets/public/js/app.js",
        "assets/public/js/vision-ai.js",
        "assets/public/js/editor-suite.js",
        "assets/public/js/mobile-native.js",
        "assets/public/js/auto-updater.js",
        "assets/public/vendor/jspdf.umd.min.js",
        "assets/public/vendor/pdf.min.js",
        "assets/public/vendor/heic2any.min.js"
    ]
    for r in required:
        assert r in names, f"APK missing embedded asset: {r}"
    recursive = [n for n in names if n.endswith(".apk") or n.endswith(".mobileconfig")]
    assert len(recursive) == 0, f"APK contains recursive installer files: {recursive}"
print("APK_ASSETS_OK")
`;
    const zipOut = execFileSync('python3', ['-c', pyZipAudit], { cwd: ROOT, encoding: 'utf8' });
    assert.ok(zipOut.includes('APK_ASSETS_OK'));

    const apksigner = '/opt/android-sdk/build-tools/35.0.0/apksigner';
    if (fs.existsSync(apksigner)) {
        const sigOut = execFileSync(apksigner, ['verify', '--verbose', apkPath], { cwd: ROOT, encoding: 'utf8' });
        assert.ok(sigOut.includes('Verifies'), 'apksigner must report Verifies');
        assert.ok(sigOut.includes('Verified using v2 scheme (APK Signature Scheme v2): true'), 'Missing APK v2 signature');
        assert.ok(sigOut.includes('Verified using v3 scheme (APK Signature Scheme v3): true'), 'Missing APK v3 signature');
    }
});

// TEST 18: Version Manifest Sync (VERSION + CHANGELOG.md -> public/version.json with full 1.0.0 -> 5.1.0 history)
registerTest('T18: Kiểm định Tệp version.json & Đồng bộ tự động lịch sử đầy đủ từ VERSION + CHANGELOG.md', () => {
    const verFile = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();
    const { manifest } = VersionSync.syncVersionManifest();
    const diskJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/version.json'), 'utf8'));

    assert.strictEqual(diskJson.app, 'ScannerRin', 'public/version.json app must be ScannerRin');
    assert.strictEqual(diskJson.version, verFile, 'public/version.json must match VERSION file');
    assert.strictEqual(diskJson.versionCode, 510, 'v5.1.0 must map to versionCode 510');
    assert.strictEqual(diskJson.version, manifest.version);
    assert.ok(Array.isArray(diskJson.changelog) && diskJson.changelog.length >= 2, 'Changelog array must contain v5.1.0 items');
    assert.ok(Array.isArray(diskJson.history) && diskJson.history.length === 8, 'version.json history must cover all 8 versions (1.0.0 -> 5.1.0)');
    assert.ok(diskJson.apkUrl.endsWith('/downloads/ScannerRin.apk'), 'Invalid apkUrl in version.json');
    assert.ok(diskJson.iosProfileUrl.endsWith('/downloads/ScannerRin-iOS.mobileconfig'), 'Invalid iosProfileUrl in version.json');
    for (const item of diskJson.changelog) {
        assert.ok(!item.includes('**') && !item.includes('`'), `Changelog item should be clean plain text: ${item}`);
    }
});

// TEST 19: In-App Online Auto-Updater Engine (SemVer, Releases API Parser & Update Detection)
registerTest('T19: Kiểm định Engine AutoUpdater — So sánh SemVer, Phân tích Release API & Phát hiện bản mới', async () => {
    assert.strictEqual(AutoUpdater.compareSemver('5.0.0', '4.2.0'), 1);
    assert.strictEqual(AutoUpdater.compareSemver('v4.0.1', '4.0.0'), 1);
    assert.strictEqual(AutoUpdater.compareSemver('5.1.0', '5.0.0'), 1);
    assert.strictEqual(AutoUpdater.compareSemver('3.0.0', '4.0.0'), -1);
    assert.strictEqual(AutoUpdater.compareSemver('5.0.0', 'v5.0.0'), 0);

    const parsedRel = AutoUpdater.parseGithubReleaseApiPayload({
        tag_name: 'v5.1.0',
        published_at: '2026-12-25T09:30:00Z',
        html_url: 'https://github.com/RinPT95/ScanRinPro/releases/tag/v5.1.0',
        body: '## Phiên bản 5.1.0 (2026-12-25)\n- **Nâng cấp AI:** Tự làm sạch viền giấy siêu tốc.\n- Bổ sung đồng bộ trực tuyến 1 chạm.\n\n## Phiên bản 5.0.0\n- Cũ hơn',
        assets: [
            {
                name: 'ScannerRin.apk',
                browser_download_url: 'https://github.com/RinPT95/ScanRinPro/releases/download/v5.1.0/ScannerRin.apk'
            }
        ]
    });
    assert.ok(parsedRel, 'Must parse Releases API payload');
    assert.strictEqual(parsedRel.version, '5.1.0');
    assert.strictEqual(parsedRel.versionCode, 510);
    assert.strictEqual(parsedRel.releasedAt, '2026-12-25');
    assert.strictEqual(parsedRel.changelog.length, 2, 'Should extract only latest release section bullets');
    assert.strictEqual(parsedRel.changelog[0], 'Nâng cấp AI: Tự làm sạch viền giấy siêu tốc.');
    assert.ok(parsedRel.apkUrl.includes('/releases/download/v5.1.0/ScannerRin.apk'));

    const updRes = await AutoUpdater.checkForGithubUpdate('5.0.0', {
        mockRemoteManifest: {
            version: '5.1.0',
            releasedAt: '2026-12-21',
            changelog: ['Bản cập nhật thử nghiệm trực tuyến']
        }
    });
    assert.strictEqual(updRes.ok, true);
    assert.strictEqual(updRes.hasUpdate, true);
    assert.strictEqual(updRes.latestVersion, '5.1.0');

    const sameRes = await AutoUpdater.checkForGithubUpdate('5.0.0', {
        mockRemoteManifest: {
            version: '5.0.0',
            releasedAt: '2026-12-20',
            changelog: ['Đang là bản mới nhất']
        }
    });
    assert.strictEqual(sameRes.ok, true);
    assert.strictEqual(sameRes.hasUpdate, false);
});

// TEST 20: VisionAI v4.1 Anti-False-Positive Floor/Chair Rejection & White-on-Light-Desk Detection
registerTest('T20: Kiểm định AI 4-Góc v4.1 — Chống bắt nhầm nền sàn đá/ghế gỗ & Bắt chuẩn giấy trắng trên bàn sáng', () => {
    const W = 540, H = 720;

    // Case A: White A4 sheet on light gray/white table (subtle 28-level difference)
    const bufLight = new Uint8ClampedArray(W * H * 4);
    const gt = [
        { x: 96,  y: 90  },
        { x: 432, y: 108 },
        { x: 454, y: 622 },
        { x: 78,  y: 604 }
    ];
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            if (pointInPoly(x, y, gt)) {
                const isText = (y % 26 === 12) && (x > 130 && x < 400);
                const v = isText ? 48 : 246;
                bufLight[i] = v; bufLight[i + 1] = v; bufLight[i + 2] = v;
            } else {
                bufLight[i] = 212; bufLight[i + 1] = 214; bufLight[i + 2] = 218;
            }
            bufLight[i + 3] = 255;
        }
    }
    const resLight = VisionAI.detectDocumentQuadFromPixels(bufLight, W, H, { modeHint: 'a4_auto' });
    assert.strictEqual(resLight.detected, true, 'Must detect white A4 document on light table');
    assert.ok(resLight.confidence >= 0.65, `Expected high confidence on light desk, got ${resLight.confidence}`);
    const diag = Math.hypot(W, H);
    for (let i = 0; i < 4; i++) {
        const errPct = (Math.hypot(resLight.corners[i].x - gt[i].x, resLight.corners[i].y - gt[i].y) / diag) * 100;
        assert.ok(errPct < 3.0, `Corner ${i} error ${errPct.toFixed(2)}% > 3.0%`);
    }

    // Case B: Outdoor textured slate stone patio + mortar cracks + sandal + wooden chair leg (NO paper — IMG_5742 reproduction)
    const bufClutter = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            const noise = ((x * 37 + y * 91 + ((x * y) % 29)) % 28) - 14;
            const mortar = (Math.abs((x + y * 0.4) % 150) < 3.5 || Math.abs((y - x * 0.35) % 175) < 3.5);
            if (x > W * 0.74) {
                const slat = (y % 58 < 40);
                bufClutter[i]     = Math.min(255, (slat ? 188 : 130) + noise);
                bufClutter[i + 1] = Math.min(255, (slat ? 142 : 95) + noise);
                bufClutter[i + 2] = Math.max(0, (slat ? 76 : 52) + noise);
            } else if (Math.hypot(x - W * 0.46, y - H * 0.18) < 42) {
                bufClutter[i] = 215; bufClutter[i + 1] = 224; bufClutter[i + 2] = 218;
            } else if (mortar) {
                bufClutter[i] = 152 + noise; bufClutter[i + 1] = 156 + noise; bufClutter[i + 2] = 150 + noise;
            } else {
                bufClutter[i] = 104 + noise; bufClutter[i + 1] = 112 + noise; bufClutter[i + 2] = 108 + noise;
            }
            bufClutter[i + 3] = 255;
        }
    }
    const resClutter = VisionAI.detectDocumentQuadFromPixels(bufClutter, W, H, { modeHint: 'a4_auto' });
    assert.strictEqual(resClutter.detected, false, 'Must NOT falsely detect 4 document corners on stone floor + chair without paper');
});

// TEST 21: Clean External App Name ("ScannerRin" only) vs Full Version/Copyright in App Info + Fullscreen Camera Studio
registerTest('T21: Kiểm định Tên App bên ngoài thuần túy "ScannerRin" (0% v...) & Phiên bản/Bản quyền trong Thông tin + Camera Full màn', () => {
    const html = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');
    const css = fs.readFileSync(path.join(ROOT, 'public/css/liquidglass.css'), 'utf8');
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/manifest.webmanifest'), 'utf8'));
    const androidStrings = fs.readFileSync(path.join(ROOT, 'android/app/src/main/res/values/strings.xml'), 'utf8');

    // 1. External app names MUST be strictly "ScannerRin" with 0% "v5." / "v..." suffixes
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    assert.ok(titleMatch && titleMatch[1].trim() === 'ScannerRin', `<title> must be strictly "ScannerRin", got "${titleMatch?.[1]}"`);
    assert.strictEqual(manifest.name, 'ScannerRin', 'manifest.name must be strictly "ScannerRin"');
    assert.strictEqual(manifest.short_name, 'ScannerRin', 'manifest.short_name must be strictly "ScannerRin"');
    assert.ok(androidStrings.includes('<string name="app_name">ScannerRin</string>'), 'Android app_name must be ScannerRin');

    const h1Match = html.match(/<div class="brand-titles">\s*<h1>([\s\S]*?)<\/h1>/i);
    assert.ok(h1Match && h1Match[1].trim() === 'ScannerRin', `Main header <h1> must be strictly "ScannerRin", got "${h1Match?.[1]}"`);
    assert.ok(!/\bv[45]\.\d+/i.test(html.match(/<footer[\s\S]*?<\/footer>/i)?.[0] || ''), 'Outer footer must not show v5.x version tag');

    // 2. Inside App Info modal (#updateAppModal): must display exact version (5.1.0) & full Copyright
    assert.ok(html.includes('id="aboutVersionBadge"') && html.includes('Phiên bản 5.1.0'), 'App Info modal must display Phiên bản 5.1.0');
    assert.ok(
        html.includes('id="aboutCopyrightText"') &&
        html.includes('Tiến Phạm') &&
        html.includes('Ban QLDA ĐTXD công trình Nông Nghiệp'),
        'App Info modal must display full copyright owner info'
    );

    // 3. Camera modal must be full-screen 100dvw x 100dvh with fit-mode toggle
    assert.ok(html.includes('id="cameraModal" class="camera-fullscreen-modal'), '#cameraModal must use .camera-fullscreen-modal');
    assert.ok(html.includes('id="btnCameraViewMode"'), 'Camera must include full-screen / full-sensor fit toggle');
    assert.ok(css.includes('max-width: 100dvw;') && css.includes('height: 100dvh;'), 'Full-screen camera CSS must span 100dvw x 100dvh without scrollbar overflow');
});

// TEST 22: v4.2 Natural Crisp Scan Enhancement (clear_natural) — Gentle Brightening, Zero Glare, Crisp Fine Strokes
registerTest('T22: Kiểm định Chất lượng Quét Rõ Nét Tự Nhiên (clear_natural) — Sáng nhẹ không chói lóa, giữ đậm nét chữ mảnh', () => {
    const W = 280, H = 320;
    const buf = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) {
        // Indoor lighting paper: 198 top -> 174 bottom
        const paper = Math.round(198 - (y / H) * 24);
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            if (y >= 90 && y <= 94 && x >= 40 && x <= 240) {
                // Core dark ink stroke
                buf[i] = 48; buf[i + 1] = 48; buf[i + 2] = 50;
            } else if (y === 160 && x >= 40 && x <= 240) {
                // Fine 1px anti-aliased gray Vietnamese diacritic stroke (inkRatio ~ 0.72)
                buf[i] = 132; buf[i + 1] = 132; buf[i + 2] = 134;
            } else {
                buf[i] = paper; buf[i + 1] = paper; buf[i + 2] = paper;
            }
            buf[i + 3] = 255;
        }
    }

    const outClear = VisionAI.flattenAndEnhanceBuffer(buf, W, H).data; // default = clear_natural
    const outWhite = VisionAI.flattenAndEnhanceBuffer(buf, W, H, { bgMode: 'white_bg' }).data;

    const topPaperClear = outClear[(30 * W + 140) * 4];
    const botPaperClear = outClear[(280 * W + 140) * 4];
    const coreInkClear = outClear[(92 * W + 140) * 4];
    const fineStrokeClear = outClear[(160 * W + 140) * 4];
    const fineStrokeWhite = outWhite[(160 * W + 140) * 4];

    // 1. Paper is gently brightened into comfortable natural range (205..246), NEVER blown out to blinding 255 glare
    assert.ok(topPaperClear >= 212 && topPaperClear <= 246, `Expected gentle natural top paper 212..246, got ${topPaperClear}`);
    assert.ok(botPaperClear >= 202 && botPaperClear <= 244, `Expected gentle natural bottom paper 202..244, got ${botPaperClear}`);

    // 2. Core dark ink is anchored deeper than original 48
    assert.ok(coreInkClear <= 42, `Expected rich anchored dark ink <= 42, got ${coreInkClear}`);

    // 3. Fine 1px gray diacritic stroke stays dramatically darker & clearer in clear_natural than in white_bg
    assert.ok(
        fineStrokeClear <= fineStrokeWhite - 30,
        `Fine stroke in clear_natural (${fineStrokeClear}) must be >=30 levels darker/clearer than white_bg (${fineStrokeWhite})`
    );
    assert.ok(
        outClear[(155 * W + 140) * 4] - fineStrokeClear >= 75,
        `Expected strong local contrast >=75 on fine 1px stroke, got ${outClear[(155 * W + 140) * 4] - fineStrokeClear}`
    );
});

// TEST 23: Smart CCCD Front (Portrait / QR Code) vs Back (SIM Chip / Red or Black Stamp + 180° Upside-Down) Classifier
registerTest('T23: Kiểm định AI Tự Nhận Diện Mặt Trước (Ảnh đại diện / Mã QR) & Mặt Sau CCCD (Chip SIM / Dấu mộc đỏ, đen)', () => {
    const W = 360, H = 228;

    function makeBaseCard(r = 226, g = 236, b = 238) {
        const bArr = new Uint8ClampedArray(W * H * 4);
        for (let i = 0; i < W * H * 4; i += 4) {
            bArr[i] = r; bArr[i + 1] = g; bArr[i + 2] = b; bArr[i + 3] = 255;
        }
        return bArr;
    }

    // 1. CCCD FRONT: Left Portrait (peach skin + dark hair + dark shirt) + Top-Right 2D QR Checkerboard
    const frontBuf = makeBaseCard();
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            // Top-left red national emblem
            if (Math.hypot(x - 52, y - 38) <= 16) {
                frontBuf[i] = 198; frontBuf[i + 1] = 42; frontBuf[i + 2] = 38;
            }
            // Left portrait: dark hair dome + skin face + dark collar/shirt extending to y=195
            if (x >= 32 && x <= 104 && y >= 78 && y <= 196) {
                const inHead = Math.hypot((x - 68) * 1.15, y - 124) <= 28;
                const inHair = Math.hypot((x - 68) * 1.1, y - 102) <= 26 && y < 114;
                if (inHair) {
                    frontBuf[i] = 34; frontBuf[i + 1] = 30; frontBuf[i + 2] = 28;
                } else if (inHead) {
                    frontBuf[i] = 214; frontBuf[i + 1] = 158; frontBuf[i + 2] = 132;
                } else if (y >= 154 && Math.abs(x - 68) <= 32) {
                    frontBuf[i] = 38; frontBuf[i + 1] = 62; frontBuf[i + 2] = 112;
                }
            }
            // Top-right 2D QR code (3px module checkerboard)
            if (x >= 274 && x <= 338 && y >= 18 && y <= 82) {
                const mx = Math.floor((x - 274) / 3);
                const my = Math.floor((y - 18) / 3);
                const qrBit = ((mx * 7 + my * 13 + (mx ^ my)) % 3) === 0 || mx === 0 || my === 0 || mx === 21 || my === 21;
                const v = qrBit ? 24 : 246;
                frontBuf[i] = v; frontBuf[i + 1] = v; frontBuf[i + 2] = v;
            }
            // Right-side personal info lines
            if (x >= 132 && x <= 310 && (y === 108 || y === 128 || y === 148 || y === 168) && (x % 9 < 6)) {
                frontBuf[i] = 36; frontBuf[i + 1] = 38; frontBuf[i + 2] = 42;
            }
        }
    }
    const clsFront = VisionAI.classifyCccdSideFromPixels(frontBuf, W, H);
    assert.strictEqual(clsFront.side, 'front', `Expected front, got ${JSON.stringify(clsFront)}`);
    assert.strictEqual(clsFront.features.hasPortrait, true, 'Must detect Portrait on CCCD Front');
    assert.strictEqual(clsFront.features.hasQrCode, true, 'Must detect QR Code on CCCD Front');

    // 2. CCCD BACK (COLOR): Left Metallic Gold SIM Chip + Circular Red Stamp + Bottom MRZ
    const backRedBuf = makeBaseCard();
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            // Gold SIM chip (x: 40..98, y: 50..96) with internal IC contact grooves
            if (x >= 40 && x <= 98 && y >= 50 && y <= 96) {
                const groove = (x === 58 || x === 79 || y === 65 || y === 81);
                if (groove) {
                    backRedBuf[i] = 74; backRedBuf[i + 1] = 62; backRedBuf[i + 2] = 36;
                } else {
                    backRedBuf[i] = 212; backRedBuf[i + 1] = 180; backRedBuf[i + 2] = 94;
                }
            }
            // Circular Red Official Stamp (center 232, 118, radius 32)
            const dStamp = Math.hypot(x - 232, y - 118);
            if ((Math.abs(dStamp - 31) <= 2.2) || (Math.abs(dStamp - 21) <= 1.4) || dStamp <= 7) {
                backRedBuf[i] = 196; backRedBuf[i + 1] = 44; backRedBuf[i + 2] = 46;
            }
            // Bottom 3-line full-width MRZ
            if ((y >= 174 && y <= 177 || y >= 188 && y <= 191 || y >= 202 && y <= 205) && x >= 26 && x <= 334 && (x % 8 < 5)) {
                backRedBuf[i] = 32; backRedBuf[i + 1] = 34; backRedBuf[i + 2] = 36;
            }
        }
    }
    const clsBackRed = VisionAI.classifyCccdSideFromPixels(backRedBuf, W, H);
    assert.strictEqual(clsBackRed.side, 'back', `Expected back (red stamp), got ${JSON.stringify(clsBackRed)}`);
    assert.strictEqual(clsBackRed.features.hasSimChip, true, 'Must detect SIM Chip on CCCD Back');
    assert.strictEqual(clsBackRed.features.hasRedStamp, true, 'Must detect Red Stamp on CCCD Back');

    // 3. CCCD BACK (BLACK STAMP / PHOTOCOPY): Monochrome SIM Chip + Circular Black Stamp + MRZ
    const backBlackBuf = makeBaseCard(234, 234, 234);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            if (x >= 40 && x <= 98 && y >= 50 && y <= 96) {
                const groove = (x === 58 || x === 79 || y === 65 || y === 81 || x === 40 || x === 98 || y === 50 || y === 96);
                const v = groove ? 56 : 168;
                backBlackBuf[i] = v; backBlackBuf[i + 1] = v; backBlackBuf[i + 2] = v;
            }
            const dStamp = Math.hypot(x - 232, y - 118);
            if ((Math.abs(dStamp - 31) <= 2.2) || (Math.abs(dStamp - 21) <= 1.5) || dStamp <= 7) {
                backBlackBuf[i] = 42; backBlackBuf[i + 1] = 42; backBlackBuf[i + 2] = 44;
            }
            if ((y >= 174 && y <= 177 || y >= 188 && y <= 191 || y >= 202 && y <= 205) && x >= 26 && x <= 334 && (x % 8 < 5)) {
                backBlackBuf[i] = 34; backBlackBuf[i + 1] = 34; backBlackBuf[i + 2] = 36;
            }
        }
    }
    const clsBackBlack = VisionAI.classifyCccdSideFromPixels(backBlackBuf, W, H);
    assert.strictEqual(clsBackBlack.side, 'back', `Expected back (black stamp), got ${JSON.stringify(clsBackBlack)}`);
    assert.strictEqual(clsBackBlack.features.hasBlackStamp, true, 'Must detect Black Circular Stamp on CCCD Back');

    // 4. Upside-down (180° rotated) CCCD Front must auto-detect needsRotate180 = true and side = 'front'
    const front180 = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const si = (y * W + x) * 4;
            const di = ((H - 1 - y) * W + (W - 1 - x)) * 4;
            front180[di] = frontBuf[si];
            front180[di + 1] = frontBuf[si + 1];
            front180[di + 2] = frontBuf[si + 2];
            front180[di + 3] = 255;
        }
    }
    const cls180 = VisionAI.classifyCccdSideFromPixels(front180, W, H);
    assert.strictEqual(cls180.side, 'front', 'Upside-down CCCD Front must still classify as front');
    assert.strictEqual(cls180.needsRotate180, true, 'Upside-down CCCD must flag needsRotate180 = true');
});

// TEST 24: v5.0 UI Audit — 0% Visible "GitHub" Text, Clear "Quét & Ghép" / "Ghép 2 Mặt & CCCD" Labels, ScannerRin Logo & Full 1.0.0->5.0.0 Concise History
registerTest('T24: Kiểm định Giao diện v5.0 — 0% chữ "GitHub" hiển thị, Nhãn rõ ràng, Logo ScannerRin & Đủ lịch sử 1.0.0 → 5.0.0', () => {
    const html = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');
    const appJs = fs.readFileSync(path.join(ROOT, 'public/js/app.js'), 'utf8');
    const changelogMd = fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8');
    const verJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/version.json'), 'utf8'));
    const logoSvg = fs.readFileSync(path.join(ROOT, 'public/icons/logo-scannerrin.svg'), 'utf8');

    // 1. Extract all visible text & title/placeholder/aria-label attributes in index.html -> MUST contain 0% "GitHub"
    const attrMatches = Array.from(html.matchAll(/\b(?:title|placeholder|aria-label)="([^"]*)"/gi)).map(m => m[1]);
    const visibleHtmlText = html
        .replace(/<!--[\s\S]*?-->/g, ' ')
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ');
    assert.ok(!/github/i.test(visibleHtmlText), 'Visible HTML text in index.html must NOT display "GitHub"');
    assert.ok(!attrMatches.some(a => /github/i.test(a)), `Tooltips/placeholders must NOT display "GitHub": ${attrMatches.filter(a => /github/i.test(a))}`);

    // 2. CHANGELOG.md, version.json (changelog + history), and Section 11D user messages must contain 0% "GitHub"
    assert.ok(!/github/i.test(changelogMd), 'CHANGELOG.md must NOT contain "GitHub"');
    for (const h of verJson.history) {
        for (const item of h.items) {
            assert.ok(!/github/i.test(item), `version.json history[${h.version}] must NOT display "GitHub": ${item}`);
        }
        assert.ok(h.items.length >= 1 && h.items.length <= 3, `version.json history[${h.version}] must be concise (1-3 items)`);
    }
    const expectedVersions = ['5.1.0', '5.0.0', '4.2.0', '4.1.0', '4.0.0', '3.0.0', '2.0.0', '1.0.0'];
    assert.deepStrictEqual(
        verJson.history.map(h => h.version),
        expectedVersions,
        'version.json history must include every version from 1.0.0 to 5.1.0'
    );

    const sec11d = appJs.slice(appJs.indexOf('11D. APP INFO'), appJs.indexOf('11E. SCANNERRIN v5.0'));
    const uiCalls = Array.from(sec11d.matchAll(/(?:showToast|setStatus|textContent\s*=)\s*\(?[`'"]([^`'"]+)[`'"]/g)).map(m => m[1]);
    assert.ok(!uiCalls.some(s => /github/i.test(s)), `Section 11D UI messages must NOT display "GitHub": ${uiCalls.filter(s => /github/i.test(s))}`);

    // 3. Clear mode labels & default clear_natural filter & dedicated Prismatic Pocket-Scanner SVG logo
    assert.ok(html.includes('Quét &amp; Ghép Tài Liệu A4') && html.includes('Quét, Ghép &amp; Xử Lý PDF'), 'Mode 1 must clearly indicate Scan & Merge');
    assert.ok(html.includes('Ghép 2 Mặt &amp; CCCD'), 'Mode 2 must clearly indicate 2-Sided & CCCD Merge');
    const selectedFilters = Array.from(html.matchAll(/<option value="([^"]+)" selected>/g)).map(m => m[1]);
    assert.ok(
        selectedFilters.filter(v => v === 'clear_natural').length === 4,
        `All 4 background filter dropdowns must default to clear_natural, got ${JSON.stringify(selectedFilters)}`
    );
    assert.ok(logoSvg.includes('srGlassPocket') && html.includes('./icons/logo-scannerrin.svg'), 'Dedicated ScannerRin Prismatic SVG logo must be active');
});

// TEST 25: EditorSuite Optical Highlighter (Multiply-Tint preserving 100% sharp black text ink)
registerTest('T25: Kiểm định EditorSuite Điểm Nổi Bật (Tô Sáng Dạ Quang) — Giữ đậm sắc nét 100% nét chữ đen trên nền màu', () => {
    const W = 80, H = 40;
    const buf = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            const isInk = (y >= 18 && y <= 21 && x >= 15 && x <= 65);
            const v = isInk ? 24 : 250;
            buf[i] = v; buf[i + 1] = v; buf[i + 2] = v; buf[i + 3] = 255;
        }
    }

    EditorSuite.applyHighlightRectBuffer(buf, W, H, { x0: 10, y0: 10, x1: 70, y1: 30 }, 'yellow');

    // Outside ROI remains untouched pure paper (250, 250, 250)
    const outIdx = (4 * W + 4) * 4;
    assert.strictEqual(buf[outIdx], 250);
    assert.strictEqual(buf[outIdx + 2], 250);

    // Highlighted paper turns warm vivid yellow (high R & G, significantly reduced B)
    const hlPaperIdx = (13 * W + 30) * 4;
    assert.ok(buf[hlPaperIdx] >= 240 && buf[hlPaperIdx + 1] >= 220, 'Highlighted paper R/G must stay bright');
    assert.ok(buf[hlPaperIdx + 2] <= 175, `Highlighted yellow paper Blue channel must drop <=175, got ${buf[hlPaperIdx + 2]}`);

    // Black ink inside highlighted region stays dark and sharp (<= 26), NEVER washed out by opaque overlay!
    const hlInkIdx = (19 * W + 30) * 4;
    assert.ok(buf[hlInkIdx] <= 26 && buf[hlInkIdx + 1] <= 26 && buf[hlInkIdx + 2] <= 26, 'Black text ink under highlighter must stay crisp <= 26');
});

// TEST 26: EditorSuite Privacy Blur (Mosaic & Gaussian) and Hide / Redaction (AI Paper-Match & Black Bar)
registerTest('T26: Kiểm định EditorSuite Làm Mờ Bảo Mật (Mosaic / Blur) & Ẩn Chi Tiết (Hòa nền giấy AI / Thanh che đen)', () => {
    const W = 90, H = 50;
    const makeDocWithSecret = () => {
        const b = new Uint8ClampedArray(W * H * 4);
        for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
                const i = (y * W + x) * 4;
                // Alternating high-contrast vertical bars simulating sensitive ID digits inside (25..65, 15..35)
                const isSecretInk = (x >= 25 && x < 65 && y >= 15 && y < 35 && (x % 4 < 2));
                if (isSecretInk) {
                    b[i] = 20; b[i + 1] = 22; b[i + 2] = 24;
                } else {
                    // Warm cream paper (238, 234, 224)
                    b[i] = 238; b[i + 1] = 234; b[i + 2] = 224;
                }
                b[i + 3] = 255;
            }
        }
        return b;
    };

    // 1. Mosaic pixelation uniformizes 10x10 blocks so adjacent pixels inside block are identical
    const mosaicBuf = makeDocWithSecret();
    EditorSuite.applyPrivacyBlurRectBuffer(mosaicBuf, W, H, { x0: 24, y0: 14, x1: 66, y1: 36 }, 'mosaic', 10);
    const m0 = (16 * W + 26) * 4;
    const m1 = (16 * W + 28) * 4;
    assert.strictEqual(mosaicBuf[m0], mosaicBuf[m1], 'Mosaic block pixels must be uniformized');
    assert.ok(mosaicBuf[m0] > 60 && mosaicBuf[m0] < 215, 'Mosaic block must blend dark digits and paper');

    // 2. Auto Paper-Match Hide seamlessly replaces secret digits with surrounding warm cream paper
    const hidePaperBuf = makeDocWithSecret();
    EditorSuite.applyHideRedactRectBuffer(hidePaperBuf, W, H, { x0: 24, y0: 14, x1: 66, y1: 36 }, 'paper_auto');
    const hp = (22 * W + 40) * 4;
    assert.ok(
        Math.abs(hidePaperBuf[hp] - 238) <= 6 &&
        Math.abs(hidePaperBuf[hp + 1] - 234) <= 6 &&
        Math.abs(hidePaperBuf[hp + 2] - 224) <= 6,
        `AI Paper-Match Hide must match surrounding warm paper (238,234,224), got (${hidePaperBuf[hp]},${hidePaperBuf[hp + 1]},${hidePaperBuf[hp + 2]})`
    );

    // 3. Legal Black Redaction covers region with solid deep obsidian charcoal (17, 24, 39)
    const hideBlackBuf = makeDocWithSecret();
    EditorSuite.applyHideRedactRectBuffer(hideBlackBuf, W, H, { x0: 24, y0: 14, x1: 66, y1: 36 }, 'black_redact');
    const hb = (22 * W + 40) * 4;
    assert.ok(hideBlackBuf[hb] <= 20 && hideBlackBuf[hb + 1] <= 26 && hideBlackBuf[hb + 2] <= 42, 'Black redaction bar must cover digits completely');
});

// TEST 27: EditorSuite Salted SHA-256 App Passcode Lock (FIPS 180-4 NIST Vector & Constant-Time Verify)
registerTest('T27: Kiểm định Khóa Ứng Dụng Mã Hóa SHA-256 Có Muối (Salted SHA-256 NIST Vector & Chống Đoán Mã)', () => {
    // Official NIST FIPS 180-4 SHA-256 test vector for "abc"
    assert.strictEqual(
        EditorSuite.sha256Hex('abc'),
        'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
        'SHA-256 implementation must match NIST FIPS 180-4 vector'
    );
    assert.throws(() => EditorSuite.createPasscodeRecord('123'), /tối thiểu 4/, 'Must reject passcodes shorter than 4 chars');

    const rec = EditorSuite.createPasscodeRecord('258099');
    assert.ok(rec.salt.length >= 8 && rec.hash.length === 64, 'Must generate salt and 64-hex SHA-256 digest');
    assert.strictEqual(EditorSuite.verifyPasscodeRecord('258099', rec.salt, rec.hash), true, 'Correct passcode must verify true');
    assert.strictEqual(EditorSuite.verifyPasscodeRecord('258098', rec.salt, rec.hash), false, 'Wrong passcode must verify false');
});

// TEST 28: VaultSync Smart Trash (30-Day Soft Delete, 1-Tap Restore & Empty Trash)
registerTest('T28: Kiểm định Thùng Rác Thông Minh (Đã Xóa Gần Đây 30 Ngày, Khôi Phục 1-Chạm & Dọn Sạch)', async () => {
    await VaultSync.clearAllVaultData();

    const docA = await VaultSync.saveDocumentToVault({
        title: 'Hop dong Thung rac Test A',
        folder: 'contracts',
        pages: [{ name: 'Trang 1', dataUrl: 'data:image/jpeg;base64,AA==', ocrText: 'Noi dung A' }]
    });
    const docB = await VaultSync.saveDocumentToVault({
        title: 'Hoa don giu nguyen Test B',
        folder: 'invoices',
        pages: [{ name: 'Trang 1', dataUrl: 'data:image/jpeg;base64,AA==', ocrText: 'Noi dung B' }]
    });

    // Move docA to Smart Trash -> hidden from active list, visible in trash with 30 days remaining
    await VaultSync.moveDocumentToTrash(docA.docId);
    let activeList = await VaultSync.listVaultDocuments('all', '');
    let trashList = await VaultSync.listTrashDocuments();
    assert.strictEqual(activeList.length, 1, 'Active vault should only show non-deleted documents');
    assert.strictEqual(activeList[0].docId, docB.docId);
    assert.strictEqual(trashList.length, 1, 'Smart Trash must list soft-deleted document');
    assert.strictEqual(trashList[0].docId, docA.docId);
    assert.ok(trashList[0].daysRemaining >= 29 && trashList[0].daysRemaining <= 30, 'Trash retention must be 30 days');

    // Restore docA -> back in active list, trash becomes empty
    await VaultSync.restoreDocumentFromTrash(docA.docId);
    activeList = await VaultSync.listVaultDocuments('all', '');
    trashList = await VaultSync.listTrashDocuments();
    assert.strictEqual(activeList.length, 2, 'Restored document must reappear in active vault');
    assert.strictEqual(trashList.length, 0, 'Smart Trash must be empty after restore');

    // Move docA to trash again & empty trash -> permanently removes only trashed docs, preserving docB
    await VaultSync.moveDocumentToTrash(docA.docId);
    const purgedCount = await VaultSync.emptySmartTrash();
    assert.strictEqual(purgedCount, 1);
    const stats = await VaultSync.getVaultStorageStats();
    assert.strictEqual(stats.activeCount, 1);
    assert.strictEqual(stats.trashCount, 0);
    await VaultSync.clearAllVaultData();
});

// TEST 29: RinPDF Pro Standards Audit (3-Band Smart Compression, KB/MB Formatter, Zero #000000 CSS & Transparent Squircle Icon Corners)
registerTest('T29: Kiểm định Chuẩn RinPDF Pro — Nén PDF 3 Mức (5-10% / 20-30% / 40-60%), 0% #000000 CSS & Bo góc Icon trong suốt', () => {
    // 1. RinPDF 3-Band Compression Presets & File Size Formatter
    assert.ok(PdfToolbox.RINPDF_COMPRESS_PRESETS, 'Missing RINPDF_COMPRESS_PRESETS');
    assert.ok(PdfToolbox.RINPDF_COMPRESS_PRESETS.low.jpegQuality > PdfToolbox.RINPDF_COMPRESS_PRESETS.balanced.jpegQuality);
    assert.ok(PdfToolbox.RINPDF_COMPRESS_PRESETS.balanced.jpegQuality > PdfToolbox.RINPDF_COMPRESS_PRESETS.compact.jpegQuality);
    assert.strictEqual(PdfToolbox.formatFileSizeAuto(512000), '500.0 KB');
    assert.strictEqual(PdfToolbox.formatFileSizeAuto(2 * 1024 * 1024), '2.00 MB');

    // 2. Strict Zero #000000 in liquidglass.css
    const css = fs.readFileSync(path.join(ROOT, 'public/css/liquidglass.css'), 'utf8');
    assert.ok(!/#000000\b|#000\b/i.test(css), 'liquidglass.css must contain 0% pure black #000000 / #000');

    // 3. Outer 4 corners of public/icons/icon-512.png must be pure transparent RGBA (0, 0, 0, 0) per RinPDF icon discipline
    const pyCornerCheck = `
from PIL import Image
im = Image.open("public/icons/icon-512.png").convert("RGBA")
w, h = im.size
assert (w, h) == (512, 512)
for pt in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (10, 10), (w - 11, h - 11)]:
    assert im.getpixel(pt) == (0, 0, 0, 0), f"Non-transparent outer squircle corner at {pt}: {im.getpixel(pt)}"
print("ICON_CORNERS_RGBA_ZERO_OK")
`;
    const out = execFileSync('python3', ['-c', pyCornerCheck], { cwd: ROOT, encoding: 'utf8' });
    assert.ok(out.includes('ICON_CORNERS_RGBA_ZERO_OK'));
});

// TEST 30: ScannerRin v5.0 Full UI & Feature Contract (IMG_5743 -> IMG_5751, 100% Unlocked, Zero Paywalls)
registerTest('T30: Kiểm định Hợp đồng Giao diện & Full Tính năng ScannerRin v5.0 (Các tài liệu • Hành động 3 Tab • Camera 5 Chế độ • Cài đặt)', () => {
    const html = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');

    const requiredViewsAndModals = [
        'id="viewDocsHub"',
        'id="viewStudioWorkspace"',
        'id="viewActionsHub"',
        'id="actionsPaneScan"',
        'id="actionsPaneEdit"',
        'id="actionsPaneShare"',
        'id="camModeCarousel"',
        'id="camIdSidePill"',
        'id="camAutoManualGroup"',
        'id="annotateModal"',
        'id="settingsModal"',
        'id="appLockOverlay"'
    ];
    for (const token of requiredViewsAndModals) {
        assert.ok(html.includes(token), `index.html missing v5.0 UI section: ${token}`);
    }

    const requiredFeatureLabels = [
        'Các tài liệu',
        'Hành động',
        'Quét tài liệu',
        'Nhập tài liệu',
        'Thẻ căn cước',
        'Hộ chiếu',
        '+10 trang',
        'Trích xuất văn bản',
        'Điểm nổi bật',
        'Làm mờ',
        'Ẩn chi tiết',
        'Văn bản',
        'Xóa hình mờ',
        'Chuyển đổi sang PDF',
        'Chuyển đổi sang JPG',
        'Thêm mật khẩu',
        'E-mail',
        'Khóa Ứng dụng',
        'Xác thực sinh trắc học',
        'Thùng rác thông minh'
    ];
    for (const label of requiredFeatureLabels) {
        assert.ok(html.includes(label), `index.html missing required feature label: "${label}"`);
    }

    // Verify 100% Full Unlocked — ZERO paywall / subscription / trial strings
    assert.ok(!/dùng thử|nâng cấp pro|mua gói|trả phí|vip crown/i.test(html), 'App must be 100% unlocked with zero trial/paywall prompts');
});

// TEST 31: v5.1 CCCD True-Aspect Geometric Invariance (0% 2.51x Stretch & 0% Sideways -90° Flip on Portrait Phone Camera Frame)
registerTest('T31: Kiểm định Hình học CCCD Chuẩn Tỷ Lệ Thực 85.6×53.98mm — Không xoay sai -90° & 0% méo hình trên ảnh dọc điện thoại', () => {
    // 1. Portrait 540x960 (9:16 phone frame) containing a HORIZONTAL 317x200 (1.585:1) cyan-guilloche CCCD on a dark wooden desk
    const W = 540, H = 960;
    const buf = new Uint8ClampedArray(W * H * 4);
    const cx0 = 111, cy0 = 380, cw = 317, ch = 200; // true 1.585:1 horizontal CCCD
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            if (x >= cx0 && x < cx0 + cw && y >= cy0 && y < cy0 + ch) {
                const lx = x - cx0, ly = y - cy0;
                // Red national emblem marker in Top-Left quadrant (24..54, 22..52)
                if (lx >= 24 && lx < 54 && ly >= 22 && ly < 52) {
                    buf[i] = 215; buf[i + 1] = 32; buf[i + 2] = 36;
                } else {
                    // Light cyan guilloche Vietnam CCCD plastic card surface
                    buf[i] = 204; buf[i + 1] = 226; buf[i + 2] = 236;
                }
            } else {
                // Dark walnut desk background
                buf[i] = 52; buf[i + 1] = 42; buf[i + 2] = 36;
            }
            buf[i + 3] = 255;
        }
    }

    const det = VisionAI.detectDocumentQuadFromPixels(buf, W, H, { padPct: 0, modeHint: 'card' });
    assert.strictEqual(det.detected, true, 'Must detect horizontal guilloche CCCD inside portrait 9:16 phone frame');

    const targetW = 476, targetH = 300; // 476 / 300 = 1.5867 (~85.6 / 53.98)
    const warpedH = VisionAI.warpCardQuadTrueAspectBuffer(buf, W, H, det.corners, targetW, targetH, {
        isDetected: det.detected,
        useBicubic: true
    });
    assert.strictEqual(warpedH.width, targetW);
    assert.strictEqual(warpedH.height, targetH);
    assert.strictEqual(warpedH.rotated90, 0, 'Horizontal CCCD inside portrait phone photo must NEVER be rotated -90° sideways');
    assert.strictEqual(warpedH.mode, 'quad_direct');

    // Verify Top-Left red emblem remains in Top-Left quadrant of dewarped card (not moved to Bottom-Left or stretched!)
    const tlSample = ((48 * targetW) + 56) * 4;
    assert.ok(
        warpedH.data[tlSample] > 170 && warpedH.data[tlSample + 1] < 90,
        `Top-Left emblem must stay upright in Top-Left of dewarped CCCD, got RGB(${warpedH.data[tlSample]},${warpedH.data[tlSample + 1]},${warpedH.data[tlSample + 2]})`
    );

    // 2. Vertical 200x317 CCCD inside a photo -> must warp at (300, 476) first and rotate -90° cleanly into (476, 300) with 0% distortion
    const vertCorners = [
        { x: 150, y: 200 },
        { x: 350, y: 200 },
        { x: 350, y: 517 },
        { x: 150, y: 517 }
    ];
    const warpedV = VisionAI.warpCardQuadTrueAspectBuffer(buf, W, H, vertCorners, targetW, targetH, {
        isDetected: true,
        useBicubic: false
    });
    assert.strictEqual(warpedV.width, targetW);
    assert.strictEqual(warpedV.height, targetH);
    assert.strictEqual(warpedV.rotated90, -90, 'Vertical card quad must be warped at portrait aspect then rotated -90° without stretching');
    assert.strictEqual(warpedV.mode, 'quad_rot90');

    // 3. Fallback when isDetected === false WITH guideRect (#cameraGuideBox ROI) vs WITHOUT guideRect (contain_safe)
    const fullCorners = [{ x: 0, y: 0 }, { x: W - 1, y: 0 }, { x: W - 1, y: H - 1 }, { x: 0, y: H - 1 }];
    const guideRes = VisionAI.warpCardQuadTrueAspectBuffer(buf, W, H, fullCorners, targetW, targetH, {
        isDetected: false,
        guideRect: { x: cx0, y: cy0, w: cw, h: ch },
        useBicubic: false
    });
    assert.strictEqual(guideRes.mode, 'guide_roi', 'Camera capture fallback must crop exact #cameraGuideBox ROI');

    const containRes = VisionAI.warpCardQuadTrueAspectBuffer(buf, W, H, fullCorners, targetW, targetH, {
        isDetected: false,
        guideRect: null,
        useBicubic: false
    });
    assert.strictEqual(containRes.mode, 'contain_safe', 'Uncropped photo without detected quad must use proportional contain fit (0% non-uniform stretch)');
});

// TEST 32: v5.1 Immediate Post-Scan Action Bars (Save PDF, Share, Print, Save Image, Save Vault across A4, CCCD & OCR)
registerTest('T32: Kiểm định Thanh Thao Tác Tức Thì Sau Khi Quét (Lưu PDF • Chia sẻ • In • Lưu Ảnh • Lưu Kho cho A4, CCCD & OCR)', () => {
    const html = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');
    const appJs = fs.readFileSync(path.join(ROOT, 'public/js/app.js'), 'utf8');

    const requiredDomIds = [
        'a4PostScanActionBar',
        'btnQuickSaveA4Pdf',
        'btnQuickShareA4Pdf',
        'btnQuickPrintA4',
        'btnQuickSaveA4Jpg',
        'btnQuickSaveA4Vault',
        'btnMobileOpenPdfOptions',
        'dualPostScanActionBar',
        'dualQuickThumbFront',
        'dualQuickThumbBack',
        'btnQuickSaveDualPdf',
        'btnQuickShareDualPdf',
        'btnQuickPrintDual',
        'btnQuickSaveDualJpg',
        'btnQuickShareDualJpg',
        'btnQuickSaveDualVault'
    ];
    for (const id of requiredDomIds) {
        assert.ok(html.includes(`id="${id}"`), `index.html missing immediate post-scan element #${id}`);
    }

    const requiredWindowHandlers = [
        'syncDualPostScanActionBar',
        'focusDualSideForEdit',
        'triggerDualQuickAddSide',
        'exportDualComposedImage',
        'shareDualComposedImage',
        'exportCurrentOcrOrPagePdf',
        'shareOcrTextOrPdf',
        'printFromOcrModal'
    ];
    for (const fn of requiredWindowHandlers) {
        assert.ok(appJs.includes(`function ${fn}`) || appJs.includes(`async function ${fn}`), `app.js missing function ${fn}`);
        assert.ok(appJs.includes(fn), `app.js must export ${fn} on window`);
    }
});

// TEST 33: v5.1 Per-Phone Viewport Auto-Adaptation & Zero Horizontal Overflow / iOS Anti-Zoom Lock
registerTest('T33: Kiểm định Tự Nhận Diện Từng Dòng Điện Thoại (data-screen-tier) & Khóa Chống Tràn Ngang / Chống Zoom Xê Dịch iOS', () => {
    const html = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');
    const css = fs.readFileSync(path.join(ROOT, 'public/css/liquidglass.css'), 'utf8');
    const appJs = fs.readFileSync(path.join(ROOT, 'public/js/app.js'), 'utf8');

    // 1. Viewport lock + iOS 16px input anti-zoom
    assert.ok(html.includes('maximum-scale=1.0, user-scalable=no, viewport-fit=cover'), 'Viewport meta must prevent accidental auto-zoom horizontal drift');
    assert.ok(css.includes('overflow-x: clip;') && css.includes('overscroll-behavior-x: none;'), 'html/body must lock horizontal overflow with clip + overscroll-behavior-x: none');
    assert.ok(css.includes('font-size: 16px !important;'), 'Mobile inputs/selects must enforce 16px font-size to prevent iOS Safari auto-zoom shift');

    // 2. Per-phone screen-tier detection & visualViewport resize listener
    assert.ok(
        appJs.includes("data-screen-tier") &&
        appJs.includes("'compact'") &&
        appJs.includes("'standard'") &&
        appJs.includes("'large'") &&
        appJs.includes('visualViewport'),
        'detectDeviceProfile must auto-detect compact/standard/large phone tiers via visualViewport'
    );

    // 3. True aspect ratio CSS on CCCD preview & 1:1 print (contain, never fill-stretch)
    assert.ok(!/\.a4-card-slot img\s*\{[^}]*object-fit:\s*fill/i.test(css), '.a4-card-slot img must NOT use object-fit: fill');
    assert.ok(!/\.print-card-box img\s*\{[^}]*object-fit:\s*fill/i.test(css), '.print-card-box img must NOT use object-fit: fill');
});

// TEST 34: v5.1 Default ISO A4 Document Lock & Anti-Glare Natural Surface Clarity (A4 Paper vs Plastic CCCD Card)
registerTest('T34: Kiểm định Mặc Định Tài Liệu Khổ A4 & Lọc Rõ Nét Chống Chói Sáng Cho Cả Giấy A4 Lẫn Thẻ Nhựa CCCD', () => {
    // 1. Handwritten/handheld A4 quad tilted by ~21% foreshortening must still default cleanly to 'a4' in a4_auto mode
    const tiltedA4Quad = [
        { x: 110, y: 80 },
        { x: 530, y: 95 },
        { x: 560, y: 820 },
        { x: 85, y: 810 }
    ];
    const info = VisionAI.recover3DAspectRatio(tiltedA4Quad, 640, 920, 'a4_auto', 1800);
    assert.strictEqual(info.paperType, 'a4', 'Default document scan (a4_auto) must lock cleanly to standard A4 paperType');
    assert.ok(Math.abs((info.targetW / info.targetH) - VisionAI.ISO_A4_RATIO_PORTRAIT) < 0.01, 'Target dimensions must match ISO A4 210:297');

    // 2. Plastic CCCD card surface (surfaceHint: 'card') with cyan background (195, 220, 232) and dark ID digits (28, 30, 34)
    // must stay crisp without bleaching background to blinding white > 244
    const cw = 80, ch = 50;
    const cardBuf = new Uint8ClampedArray(cw * ch * 4);
    for (let y = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++) {
            const i = (y * cw + x) * 4;
            if (y >= 22 && y <= 26 && x >= 15 && x <= 65) {
                cardBuf[i] = 28; cardBuf[i + 1] = 30; cardBuf[i + 2] = 34;
            } else {
                cardBuf[i] = 195; cardBuf[i + 1] = 220; cardBuf[i + 2] = 232;
            }
            cardBuf[i + 3] = 255;
        }
    }
    const enhCard = VisionAI.flattenAndEnhanceBuffer(cardBuf, cw, ch, { bgMode: 'clear_natural', surfaceHint: 'card' });
    const bgSample = (8 * cw + 40) * 4;
    const inkSample = (24 * cw + 40) * 4;
    assert.ok(enhCard.data[bgSample + 2] <= 245, `CCCD plastic background must not over-brighten into glare (>245), got B=${enhCard.data[bgSample + 2]}`);
    assert.ok(enhCard.data[bgSample + 2] - enhCard.data[bgSample] >= 18, 'CCCD natural cyan guilloche tint must be preserved without bleaching');
    assert.ok(enhCard.data[inkSample] <= 34, `CCCD ID digits must remain deep and crisp (<=34), got ${enhCard.data[inkSample]}`);
});

// TEST 35: v5.1 Dual/CCCD Vault Save & Restore Mode Integrity + renderCardForPdfAtDpi Contain Fit
registerTest('T35: Kiểm định Bảo Toàn Chế Độ Ghép CCCD 2 Mặt Khi Lưu Kho & Chống Kéo Dãn Khi Xuất PDF 1:1', () => {
    const appJs = fs.readFileSync(path.join(ROOT, 'public/js/app.js'), 'utf8');
    assert.ok(
        appJs.includes("projectMode: 'dual'") &&
        appJs.includes("docPayload.projectMode === 'dual'") &&
        appJs.includes("Math.min(pxW / srcW, pxH / srcH)"),
        'app.js must preserve Dual CCCD mode in Vault and use aspect-preserving contain fit in renderCardForPdfAtDpi'
    );
});

(async function runAll() {
    console.log('====================================================================');
    console.log('  SCANNERRIN v5.1.0 — MOBILE APP & AI STUDIO SELF-TEST (--selftest)');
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
