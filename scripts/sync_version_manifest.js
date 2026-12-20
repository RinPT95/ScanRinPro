#!/usr/bin/env node
/**
 * ScanRinPro v4.0.0 — Automated GitHub Version Manifest Generator
 * Reads VERSION (Single Source of Truth) + latest section of CHANGELOG.md
 * and writes public/version.json for Zero-Rate-Limit In-App Auto-Updates.
 */
'use strict';

const fs = require('fs');
const path = require('path');

function computeVersionCode(verStr) {
    const parts = String(verStr || '4.0.0')
        .replace(/^v/i, '')
        .split('.')
        .map((n) => parseInt(n, 10) || 0);
    return (parts[0] || 0) * 100 + (parts[1] || 0) * 10 + (parts[2] || 0);
}

function extractLatestChangelogInfo(changelogMd, targetVersion) {
    const lines = String(changelogMd || '').split(/\r?\n/);
    let inLatestSection = false;
    let releasedAt = new Date().toISOString().slice(0, 10);
    const items = [];

    for (const rawLine of lines) {
        const line = rawLine.trim();
        const headingMatch = line.match(/^##\s+Phi[êe]n\s+b[ảa]n\s+([0-9]+\.[0-9]+\.[0-9]+)(?:\s*\(([^)]+)\))?/i);
        if (headingMatch) {
            if (inLatestSection) break;
            if (!targetVersion || headingMatch[1] === targetVersion) {
                inLatestSection = true;
                if (headingMatch[2]) releasedAt = headingMatch[2].trim();
                continue;
            }
        }
        if (inLatestSection && /^[-*]\s+/.test(line)) {
            const cleanBullet = line
                .replace(/^[-*]\s+/, '')
                .replace(/\*\*([^*]+)\*\*/g, '$1')
                .replace(/`([^`]+)`/g, '$1')
                .trim();
            if (cleanBullet) items.push(cleanBullet);
        }
    }

    return {
        releasedAt,
        items: items.length ? items : [`Cập nhật tính năng và tối ưu hiệu năng ScanRinPro v${targetVersion}`]
    };
}

function syncVersionManifest() {
    const root = path.resolve(__dirname, '..');
    const version = fs.readFileSync(path.join(root, 'VERSION'), 'utf8').trim();
    const changelogMd = fs.existsSync(path.join(root, 'CHANGELOG.md'))
        ? fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8')
        : '';

    const { releasedAt, items } = extractLatestChangelogInfo(changelogMd, version);
    const manifest = {
        app: 'ScanRinPro',
        version,
        versionCode: computeVersionCode(version),
        releasedAt,
        webUrl: 'https://rinpt95.github.io/',
        apkUrl: 'https://rinpt95.github.io/downloads/ScanRinPro.apk',
        iosProfileUrl: 'https://rinpt95.github.io/downloads/ScanRinPro-iOS.mobileconfig',
        releasePageUrl: `https://github.com/RinPT95/ScanRinPro/releases/tag/v${version}`,
        changelog: items
    };

    const outPath = path.join(root, 'public', 'version.json');
    fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    return { outPath, manifest };
}

if (require.main === module) {
    const { outPath, manifest } = syncVersionManifest();
    console.log(`[VERSION MANIFEST OK] v${manifest.version} (code ${manifest.versionCode}) -> ${outPath}`);
}

module.exports = { computeVersionCode, extractLatestChangelogInfo, syncVersionManifest };
