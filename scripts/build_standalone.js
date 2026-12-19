#!/usr/bin/env node
/**
 * ScanRinPro v3.0.0 — Single-File Standalone Bundler (For Phase 8 Packaging after Gate 2 Approval)
 * Combines public/index.html + liquidglass.css + logo-scanrinpro.svg +
 * vision-ai.js + ocr-translate.js + pdf-toolbox.js + vault-sync.js + app.js
 * into dist/ScanRinPro_HTTP_SingleFile.html without external local asset dependencies.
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
    const appJs = fs.readFileSync(path.join(pub, 'js', 'app.js'), 'utf8').replace(
        "navigator.serviceWorker.register('./sw.js').catch(() => {});",
        '/* standalone single-file mode */'
    );
    const logoSvg = fs.readFileSync(path.join(pub, 'icons', 'logo-scanrinpro.svg'), 'utf8');
    const logoDataUri = 'data:image/svg+xml;base64,' + Buffer.from(logoSvg, 'utf8').toString('base64');

    html = html.replace(/href="\.\/icons\/logo-scanrinpro\.svg"/g, `href="${logoDataUri}"`);
    html = html.replace(/<link rel="manifest" href="\.\/manifest\.webmanifest">\s*/g, '');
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
        '<script src="./js/app.js"></script>',
        () => `<script>\n${appJs}\n</script>`
    );

    fs.mkdirSync(dist, { recursive: true });
    const outPath = path.join(dist, 'ScanRinPro_HTTP_SingleFile.html');
    fs.writeFileSync(outPath, html, 'utf8');
    return outPath;
}

if (require.main === module) {
    const out = buildSingleFileBundle();
    console.log('Bundled standalone HTML ->', out);
}

module.exports = { buildSingleFileBundle };
