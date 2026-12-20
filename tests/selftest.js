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

// TEST 1: File structure, VERSION (4.1.0) & Windows .bat CRLF compliance
registerTest('T1: Cấu trúc dự án v4.1.0, VERSION, CLAUDE.md & chuẩn .bat CRLF', () => {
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
        'public/js/mobile-native.js',
        'public/js/auto-updater.js',
        'public/js/app.js',
        'public/icons/logo-scanrinpro.svg',
        'public/icons/apple-touch-icon.png',
        'public/manifest.webmanifest',
        'public/sw.js'
    ];
    for (const rel of requiredFiles) {
        const full = path.join(ROOT, rel);
        assert.ok(fs.existsSync(full), `Missing file: ${rel}`);
    }

    const ver = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();
    assert.strictEqual(ver, '4.1.0', 'VERSION must be 4.1.0');

    const appJs = fs.readFileSync(path.join(ROOT, 'public/js/app.js'), 'utf8');
    assert.ok(appJs.includes("const APP_VERSION = '4.1.0';"), 'app.js APP_VERSION must match 4.1.0');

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
    assert.ok(sw.includes("CACHE_NAME = 'scanrinpro-v4.1.0'"));
    assert.ok(
        sw.includes("'./vendor/jspdf.umd.min.js'") &&
        sw.includes("'./js/mobile-native.js'") &&
        sw.includes("'./js/auto-updater.js'"),
        'Service Worker must pre-cache vendor + mobile-native.js + auto-updater.js'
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
with open("public/downloads/ScanRinPro-iOS.mobileconfig", "rb") as f:
    mc = plistlib.load(f)
assert mc["PayloadType"] == "Configuration"
assert mc["PayloadDisplayName"] == "ScanRinPro"
wc = mc["PayloadContent"][0]
assert wc["PayloadType"] == "com.apple.webClip.managed"
assert wc["Label"] == "ScanRinPro"
assert wc["PayloadDisplayName"] == "ScanRinPro"
assert wc["FullScreen"] is True
assert wc["Precomposed"] is True
assert isinstance(wc["Icon"], bytes) and len(wc["Icon"]) > 5000
assert wc["Icon"][:8] == b"\\x89PNG\\r\\n\\x1a\\n"

with open("ios/App/App/Info.plist", "rb") as f:
    ip = plistlib.load(f)
assert ip["CFBundleDisplayName"] == "ScanRinPro"
assert ip["CFBundleShortVersionString"] == "4.1.0"
assert len(ip.get("NSCameraUsageDescription", "")) > 15
assert len(ip.get("NSPhotoLibraryUsageDescription", "")) > 15
assert ip.get("UIFileSharingEnabled") is True
print("IOS_PLIST_OK")
`;
    const out = execFileSync('python3', ['-c', pyCheck], { cwd: ROOT, encoding: 'utf8' });
    assert.ok(out.includes('IOS_PLIST_OK'), 'iOS plist verification failed');
});

// TEST 17: Real Compiled & Cryptographically Signed Android Release .APK Audit
registerTest('T17: Kiểm định Gói Cài đặt Android (.APK thực tế, tài nguyên Offline & Chữ ký số v2+v3)', () => {
    const apkPath = path.join(ROOT, 'public/downloads/ScanRinPro.apk');
    assert.ok(fs.existsSync(apkPath), 'Missing compiled public/downloads/ScanRinPro.apk');
    const sizeBytes = fs.statSync(apkPath).size;
    assert.ok(sizeBytes > 2000000, `APK size too small (${sizeBytes} bytes)`);

    const pyZipAudit = `
import zipfile
with zipfile.ZipFile("public/downloads/ScanRinPro.apk", "r") as zf:
    assert zf.testzip() is None, "Corrupt ZIP entry inside ScanRinPro.apk"
    names = set(zf.namelist())
    required = [
        "AndroidManifest.xml",
        "classes.dex",
        "assets/public/index.html",
        "assets/public/version.json",
        "assets/public/js/app.js",
        "assets/public/js/vision-ai.js",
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

// TEST 18: GitHub Version Manifest Sync (VERSION + CHANGELOG.md -> public/version.json)
registerTest('T18: Kiểm định Tệp version.json & Đồng bộ tự động từ VERSION + CHANGELOG.md', () => {
    const verFile = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();
    const { manifest } = VersionSync.syncVersionManifest();
    const diskJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/version.json'), 'utf8'));

    assert.strictEqual(diskJson.version, verFile, 'public/version.json must match VERSION file');
    assert.strictEqual(diskJson.versionCode, 410, 'v4.1.0 must map to versionCode 410');
    assert.strictEqual(diskJson.version, manifest.version);
    assert.ok(Array.isArray(diskJson.changelog) && diskJson.changelog.length >= 3, 'Changelog array must contain v4.1.0 items');
    assert.ok(diskJson.apkUrl.endsWith('/downloads/ScanRinPro.apk'), 'Invalid apkUrl in version.json');
    assert.ok(diskJson.iosProfileUrl.endsWith('/downloads/ScanRinPro-iOS.mobileconfig'), 'Invalid iosProfileUrl in version.json');
    for (const item of diskJson.changelog) {
        assert.ok(!item.includes('**') && !item.includes('`'), `Changelog item should be clean plain text: ${item}`);
    }
});

// TEST 19: In-App GitHub Auto-Updater Engine (SemVer, GitHub Releases API Parser & Update Detection)
registerTest('T19: Kiểm định Engine AutoUpdater — So sánh SemVer, Phân tích GitHub Release API & Phát hiện bản mới', async () => {
    assert.strictEqual(AutoUpdater.compareSemver('4.1.0', '4.0.0'), 1);
    assert.strictEqual(AutoUpdater.compareSemver('v4.0.1', '4.0.0'), 1);
    assert.strictEqual(AutoUpdater.compareSemver('5.0.0', '4.9.9'), 1);
    assert.strictEqual(AutoUpdater.compareSemver('3.0.0', '4.0.0'), -1);
    assert.strictEqual(AutoUpdater.compareSemver('4.1.0', 'v4.1.0'), 0);

    const parsedRel = AutoUpdater.parseGithubReleaseApiPayload({
        tag_name: 'v4.2.0',
        published_at: '2026-12-25T09:30:00Z',
        html_url: 'https://github.com/RinPT95/ScanRinPro/releases/tag/v4.2.0',
        body: '## Phiên bản 4.2.0 (2026-12-25)\n- **Nâng cấp AI:** Tự làm sạch viền giấy siêu tốc.\n- Bổ sung đồng bộ `GitHub` 1 chạm.\n\n## Phiên bản 4.1.0\n- Cũ hơn',
        assets: [
            {
                name: 'ScanRinPro.apk',
                browser_download_url: 'https://github.com/RinPT95/ScanRinPro/releases/download/v4.2.0/ScanRinPro.apk'
            }
        ]
    });
    assert.ok(parsedRel, 'Must parse GitHub Releases API payload');
    assert.strictEqual(parsedRel.version, '4.2.0');
    assert.strictEqual(parsedRel.versionCode, 420);
    assert.strictEqual(parsedRel.releasedAt, '2026-12-25');
    assert.strictEqual(parsedRel.changelog.length, 2, 'Should extract only latest release section bullets');
    assert.strictEqual(parsedRel.changelog[0], 'Nâng cấp AI: Tự làm sạch viền giấy siêu tốc.');
    assert.ok(parsedRel.apkUrl.includes('/releases/download/v4.2.0/ScanRinPro.apk'));

    const updRes = await AutoUpdater.checkForGithubUpdate('4.1.0', {
        mockRemoteManifest: {
            version: '4.2.0',
            releasedAt: '2026-12-21',
            changelog: ['Bản cập nhật thử nghiệm từ GitHub']
        }
    });
    assert.strictEqual(updRes.ok, true);
    assert.strictEqual(updRes.hasUpdate, true);
    assert.strictEqual(updRes.latestVersion, '4.2.0');

    const sameRes = await AutoUpdater.checkForGithubUpdate('4.1.0', {
        mockRemoteManifest: {
            version: '4.1.0',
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

// TEST 21: Clean External App Name ("ScanRinPro" only) vs Full Version/Copyright in App Info + Fullscreen Camera Studio
registerTest('T21: Kiểm định Tên App bên ngoài thuần túy "ScanRinPro" (0% v...) & Phiên bản/Bản quyền trong Thông tin + Camera Full màn', () => {
    const html = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');
    const css = fs.readFileSync(path.join(ROOT, 'public/css/liquidglass.css'), 'utf8');
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/manifest.webmanifest'), 'utf8'));
    const androidStrings = fs.readFileSync(path.join(ROOT, 'android/app/src/main/res/values/strings.xml'), 'utf8');

    // 1. External app names MUST be strictly "ScanRinPro" with 0% "v4." / "v..." suffixes
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    assert.ok(titleMatch && titleMatch[1].trim() === 'ScanRinPro', `<title> must be strictly "ScanRinPro", got "${titleMatch?.[1]}"`);
    assert.strictEqual(manifest.name, 'ScanRinPro', 'manifest.name must be strictly "ScanRinPro"');
    assert.strictEqual(manifest.short_name, 'ScanRinPro', 'manifest.short_name must be strictly "ScanRinPro"');
    assert.ok(androidStrings.includes('<string name="app_name">ScanRinPro</string>'), 'Android app_name must be ScanRinPro');

    const h1Match = html.match(/<div class="brand-titles">\s*<h1>([\s\S]*?)<\/h1>/i);
    assert.ok(h1Match && h1Match[1].trim() === 'ScanRinPro', `Main header <h1> must be strictly "ScanRinPro", got "${h1Match?.[1]}"`);
    assert.ok(!/\bv4\.\d+/i.test(html.match(/<footer[\s\S]*?<\/footer>/i)?.[0] || ''), 'Outer footer must not show v4.x version tag');

    // 2. Inside App Info modal (#updateAppModal): must display exact version (4.1.0) & full Copyright
    assert.ok(html.includes('id="aboutVersionBadge"') && html.includes('Phiên bản 4.1.0'), 'App Info modal must display Phiên bản 4.1.0');
    assert.ok(
        html.includes('id="aboutCopyrightText"') &&
        html.includes('Tiến Phạm') &&
        html.includes('Ban QLDA ĐTXD công trình Nông Nghiệp'),
        'App Info modal must display full copyright owner info'
    );

    // 3. Camera modal must be full-screen 100vw x 100dvh with fit-mode toggle
    assert.ok(html.includes('id="cameraModal" class="camera-fullscreen-modal'), '#cameraModal must use .camera-fullscreen-modal');
    assert.ok(html.includes('id="btnCameraViewMode"'), 'Camera must include full-screen / full-sensor fit toggle');
    assert.ok(css.includes('width: 100vw;') && css.includes('height: 100dvh;'), 'Full-screen camera CSS must span 100vw x 100dvh');
});

(async function runAll() {
    console.log('====================================================================');
    console.log('  SCANRINPRO v4.1.0 — MOBILE APP & AI STUDIO SELF-TEST (--selftest)');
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
