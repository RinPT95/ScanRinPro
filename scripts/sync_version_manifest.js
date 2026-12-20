#!/usr/bin/env node
/**
 * ScanRinPro — Automated Version & Full Concise History Manifest Generator
 * Reads VERSION (Single Source of Truth) + all sections of CHANGELOG.md
 * and writes public/version.json for In-App Auto-Updates & Full Version Timeline.
 */
'use strict';

const fs = require('fs');
const path = require('path');

function computeVersionCode(verStr) {
    const parts = String(verStr || '4.2.0')
        .replace(/^v/i, '')
        .split('.')
        .map((n) => parseInt(n, 10) || 0);
    return (parts[0] || 0) * 100 + (parts[1] || 0) * 10 + (parts[2] || 0);
}

function parseAllChangelogSections(changelogMd) {
    const lines = String(changelogMd || '').split(/\r?\n/);
    const sections = [];
    let current = null;

    for (const rawLine of lines) {
        const line = rawLine.trim();
        const headingMatch = line.match(/^##\s+Phi[êe]n\s+b[ảa]n\s+([0-9]+\.[0-9]+\.[0-9]+)(?:\s*\(([^)]+)\))?/i);
        if (headingMatch) {
            if (current && current.items.length) sections.push(current);
            current = {
                version: headingMatch[1].trim(),
                releasedAt: headingMatch[2] ? headingMatch[2].trim() : new Date().toISOString().slice(0, 10),
                items: []
            };
            continue;
        }
        if (current && /^[-*]\s+/.test(line)) {
            const cleanBullet = line
                .replace(/^[-*]\s+/, '')
                .replace(/\*\*([^*]+)\*\*/g, '$1')
                .replace(/`([^`]+)`/g, '$1')
                .trim();
            if (cleanBullet) current.items.push(cleanBullet);
        }
    }
    if (current && current.items.length) sections.push(current);
    return sections;
}

function extractLatestChangelogInfo(changelogMd, targetVersion) {
    const sections = parseAllChangelogSections(changelogMd);
    const hit = (targetVersion && sections.find((s) => s.version === targetVersion)) || sections[0];
    return {
        releasedAt: hit ? hit.releasedAt : new Date().toISOString().slice(0, 10),
        items: hit && hit.items.length ? hit.items : [`Cập nhật tính năng và tối ưu chất lượng quét ScannerRin ${targetVersion}`],
        history: sections
    };
}

function syncVersionManifest() {
    const root = path.resolve(__dirname, '..');
    const version = fs.readFileSync(path.join(root, 'VERSION'), 'utf8').trim();
    const changelogMd = fs.existsSync(path.join(root, 'CHANGELOG.md'))
        ? fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8')
        : '';

    const { releasedAt, items, history } = extractLatestChangelogInfo(changelogMd, version);
    const manifest = {
        app: 'ScannerRin',
        version,
        versionCode: computeVersionCode(version),
        releasedAt,
        webUrl: 'https://rinpt95.github.io/',
        apkUrl: 'https://rinpt95.github.io/downloads/ScannerRin.apk',
        iosProfileUrl: 'https://rinpt95.github.io/downloads/ScannerRin-iOS.mobileconfig',
        releasePageUrl: `https://github.com/RinPT95/ScanRinPro/releases/tag/v${version}`,
        changelog: items,
        history
    };

    const outPath = path.join(root, 'public', 'version.json');
    fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    return { outPath, manifest };
}

if (require.main === module) {
    const { outPath, manifest } = syncVersionManifest();
    console.log(`[VERSION MANIFEST OK] v${manifest.version} (code ${manifest.versionCode}, ${manifest.history.length} versions) -> ${outPath}`);
}

module.exports = { computeVersionCode, parseAllChangelogSections, extractLatestChangelogInfo, syncVersionManifest };
