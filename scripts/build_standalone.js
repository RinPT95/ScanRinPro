#!/usr/bin/env node
/**
 * ScannerRin v5.0.0 — Single-File Standalone Bundler (For Phase 8 Packaging after Gate 2 Approval)
 * Combines public/index.html + liquidglass.css + logo-scannerrin.svg +
 * vision-ai.js + ocr-translate.js + pdf-toolbox.js + vault-sync.js + editor-suite.js + mobile-native.js + auto-updater.js + app.js
 * into dist/ScannerRin_HTTP_SingleFile.html without external local asset dependencies.
 */
'use strict';

const fs = require('fs');
const path = require('path');

function buildSingleFileBundle() {
    const root = path.resolve(__dirname, '..');
    const pub = path.join(root, 'public');
    const dist = path.join(root, 'dist');

    let html = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
    const css = fs.readFileSync(path.join(pub, 'css', 'liquidglass.css'), 'utf8');
    const visionJs = fs.readFileSync(path.join(pub, 'js', 'vision-ai.js'), 'utf8');
    const ocrJs = fs.readFileSync(path.join(pub, 'js', 'ocr-translate.js'), 'utf8');
    const toolboxJs = fs.readFileSync(path.join(pub, 'js', 'pdf-toolbox.js'), 'utf8');
    const vaultJs = fs.readFileSync(path.join(pub, 'js', 'vault-sync.js'), 'utf8');
    const editorSuiteJs = fs.readFileSync(path.join(pub, 'js', 'editor-suite.js'), 'utf8');
    const mobileNativeJs = fs.readFileSync(path.join(pub, 'js', 'mobile-native.js'), 'utf8');
    const autoUpdaterJs = fs.readFileSync(path.join(pub, 'js', 'auto-updater.js'), 'utf8');
    const appJs = fs.readFileSync(path.join(pub, 'js', 'app.js'), 'utf8').replace(
        "navigator.serviceWorker.register('./sw.js').catch(() => {});",
        '/* standalone single-file mode */'
    );
    const logoSvg = fs.readFileSync(path.join(pub, 'icons', 'logo-scannerrin.svg'), 'utf8');
    const logoDataUri = 'data:image/svg+xml;base64,' + Buffer.from(logoSvg, 'utf8').toString('base64');
    const icon192Buf = fs.readFileSync(path.join(pub, 'icons', 'icon-192.png'));
    const icon192Uri = 'data:image/png;base64,' + icon192Buf.toString('base64');

    html = html.replace(/href="\.\/icons\/logo-scannerrin\.svg"/g, `href="${logoDataUri}"`);
    html = html.replace(/src="\.\/icons\/logo-scannerrin\.svg"/g, `src="${logoDataUri}"`);
    html = html.replace(/href="\.\/icons\/logo-scanrinpro\.svg"/g, `href="${logoDataUri}"`);
    html = html.replace(/src="\.\/icons\/logo-scanrinpro\.svg"/g, `src="${logoDataUri}"`);
    html = html.replace(/href="\.\/icons\/icon-192\.png"/g, `href="${icon192Uri}"`);
    html = html.replace(/src="\.\/icons\/icon-192\.png"/g, `src="${icon192Uri}"`);
    html = html.replace(/href="\.\/icons\/apple-touch-icon\.png"/g, `href="${icon192Uri}"`);
    html = html.replace(/<link rel="apple-touch-startup-image"[^>]*>\s*/g, '');
    html = html.replace(/<link rel="manifest" href="\.\/manifest\.webmanifest">\s*/g, '');

    // Point vendor scripts directly to CDN in single-file portable HTML mode
    html = html.replace(
        /<script src="\.\/vendor\/jspdf\.umd\.min\.js"[^>]*><\/script>/,
        '<script>window.__SCANRINPRO_SINGLEFILE__=true;</script>\n    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>'
    );
    html = html.replace(
        /<script src="\.\/vendor\/pdf\.min\.js"[^>]*><\/script>/,
        '<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>'
    );
    html = html.replace(
        /<script src="\.\/vendor\/heic2any\.min\.js"[^>]*><\/script>/,
        '<script src="https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js"></script>'
    );

    html = html.replace(
        '<link rel="stylesheet" href="./css/liquidglass.css">',
        () => `<style>\n${css}\n</style>`
    );
    html = html.replace(
        '<script src="./js/vision-ai.js"></script>',
        () => `<script>\n${visionJs}\n</script>`
    );
    html = html.replace(
        '<script src="./js/ocr-translate.js"></script>',
        () => `<script>\n${ocrJs}\n</script>`
    );
    html = html.replace(
        '<script src="./js/pdf-toolbox.js"></script>',
        () => `<script>\n${toolboxJs}\n</script>`
    );
    html = html.replace(
        '<script src="./js/vault-sync.js"></script>',
        () => `<script>\n${vaultJs}\n</script>`
    );
    html = html.replace(
        '<script src="./js/editor-suite.js"></script>',
        () => `<script>\n${editorSuiteJs}\n</script>`
    );
    html = html.replace(
        '<script src="./js/mobile-native.js"></script>',
        () => `<script>\n${mobileNativeJs}\n</script>`
    );
    html = html.replace(
        '<script src="./js/auto-updater.js"></script>',
        () => `<script>\n${autoUpdaterJs}\n</script>`
    );
    html = html.replace(
        '<script src="./js/app.js"></script>',
        () => `<script>\n${appJs}\n</script>`
    );

    fs.mkdirSync(dist, { recursive: true });
    const outPath = path.join(dist, 'ScannerRin_HTTP_SingleFile.html');
    fs.writeFileSync(outPath, html, 'utf8');
    return outPath;
}

if (require.main === module) {
    const out = buildSingleFileBundle();
    console.log('Bundled standalone HTML ->', out);
}

module.exports = { buildSingleFileBundle };
