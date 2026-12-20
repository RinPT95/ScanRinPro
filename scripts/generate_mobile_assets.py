#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ScannerRin v5.0.0 — High-DPI Prismatic Liquid Glass App Icon, Splash & iOS WebClip Generator
Generates supersampled (4x LANCZOS) PNG assets for:
1. PWA & Android WebAPK (48..512 'any' RGBA Squircle with pure (0,0,0,0) corners + 192, 512 'maskable')
2. iOS Safari & Standalone App (apple-touch-icon.png 180x180 opaque RGB, 1024x1024 App Store master, Obsidian Glass Splash)
3. Android Native Adaptive Icon foreground/background layers
4. Apple iOS Installable Configuration Profile (ScannerRin-iOS.mobileconfig + legacy ScanRinPro-iOS.mobileconfig alias)
"""

import os
import shutil
import plistlib
from PIL import Image, ImageDraw, ImageFilter

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONS_DIR = os.path.join(ROOT_DIR, "public", "icons")
DOWNLOADS_DIR = os.path.join(ROOT_DIR, "public", "downloads")


def lerp_color(c1, c2, t: float):
    t = max(0.0, min(1.0, t))
    return tuple(int(round(c1[i] + (c2[i] - c1[i]) * t)) for i in range(3))


def build_diagonal_gradient(size: int) -> Image.Image:
    """Renders Prismatic Obsidian-Sapphire -> Electric Cobalt -> Luminous Cyan gradient (#0B1838 -> #0D5BE1 -> #06B6D4)."""
    c_top = (11, 24, 56)
    c_mid = (13, 91, 225)
    c_bot = (6, 182, 212)

    small = 256
    grad = Image.new("RGB", (small, small))
    px = grad.load()
    denom = float((small - 1) * 2)
    for y in range(small):
        for x in range(small):
            t = (x + y) / denom
            if t < 0.50:
                col = lerp_color(c_top, c_mid, t / 0.50)
            else:
                col = lerp_color(c_mid, c_bot, (t - 0.50) / 0.50)
            px[x, y] = col

    rgba = grad.resize((size, size), Image.Resampling.BICUBIC).convert("RGBA")

    # Center ambient cyan optical glow
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    r = int(size * 0.42)
    cx, cy = size // 2, int(size * 0.45)
    gdraw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(56, 189, 248, 76))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=max(6, size // 9)))
    rgba.alpha_composite(glow)
    return rgba


def draw_scanner_glyph(canvas: Image.Image, glyph_scale: float = 1.0) -> None:
    """Draws the ScannerRin v5.0 3D Prismatic Liquid Glass Pocket-Scanner + 'R' Monogram + 4 AI Brackets + Laser Rim."""
    S = canvas.width
    cx = cy = S * 0.5

    def tx(v: float) -> float:
        return cx + ((v - 64.0) / 128.0) * S * glyph_scale

    def sw(w: float) -> int:
        return max(2, int(round((w / 128.0) * S * glyph_scale)))

    # 1. 4 Rounded AI Viewfinder Corner Brackets (Ice-Cyan)
    bw = sw(4.6)
    half_bw = bw * 0.5
    bcol = (186, 230, 253, 242)
    bracket_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    bk_draw = ImageDraw.Draw(bracket_layer)
    bk_draw.rounded_rectangle(
        [tx(21) - half_bw, tx(19) - half_bw, tx(107) + half_bw, tx(109) + half_bw],
        radius=int(round(sw(6.0) + half_bw)),
        outline=bcol,
        width=bw,
    )
    bk_draw.rectangle([tx(35), 0, tx(93), S], fill=(0, 0, 0, 0))
    bk_draw.rectangle([0, tx(33), S, tx(95)], fill=(0, 0, 0, 0))
    for cap_x, cap_y in (
        (35, 19), (93, 19), (35, 109), (93, 109),
        (21, 33), (107, 33), (21, 95), (107, 95),
    ):
        px_c, py_c = tx(cap_x), tx(cap_y)
        bk_draw.ellipse(
            [px_c - half_bw, py_c - half_bw, px_c + half_bw, py_c + half_bw],
            fill=bcol,
        )
    canvas.alpha_composite(bracket_layer)

    # 2. Soft drop shadow behind document sheet
    shadow_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(shadow_layer).rounded_rectangle(
        [tx(34), tx(24), tx(94), tx(99)],
        radius=sw(8.0),
        fill=(3, 12, 32, 115),
    )
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(radius=max(3, S // 34)))
    canvas.alpha_composite(shadow_layer)

    # 3. Luminous White Document Sheet (x: 34..94, y: 22..96)
    doc_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ddraw = ImageDraw.Draw(doc_layer)
    ddraw.rounded_rectangle(
        [tx(34), tx(22), tx(94), tx(96)],
        radius=sw(8.0),
        fill=(248, 252, 255, 252),
        outline=(255, 255, 255, 255),
        width=max(1, sw(1.2)),
    )

    # ScannerRin 'R' Monogram Cobalt Jewel Badge (x: 41..56, y: 29..44)
    ddraw.rounded_rectangle(
        [tx(41), tx(29), tx(56), tx(44)],
        radius=sw(4.2),
        fill=(13, 91, 225, 255),
    )
    rw = max(2, sw(2.1))
    # Clean geometric 'R' inside badge
    ddraw.line([(tx(45.6), tx(32.4)), (tx(45.6), tx(40.6))], fill=(255, 255, 255, 255), width=rw)
    ddraw.rounded_rectangle(
        [tx(45.2), tx(32.4), tx(51.8), tx(37.1)],
        radius=sw(2.0),
        outline=(255, 255, 255, 255),
        width=rw,
    )
    ddraw.line([(tx(48.8), tx(36.8)), (tx(52.0), tx(40.6))], fill=(255, 255, 255, 255), width=rw)

    # Upper exposed document lines
    lw = sw(3.4)
    for x0, y0, x1, col in (
        (62, 33.5, 84, (13, 91, 225, 235)),
        (62, 41.2, 79, (2, 132, 199, 182)),
        (42, 51.2, 84, (2, 132, 199, 136)),
    ):
        ddraw.rounded_rectangle(
            [tx(x0), tx(y0) - lw * 0.5, tx(x1), tx(y0) + lw * 0.5],
            radius=lw * 0.5,
            fill=col,
        )
    canvas.alpha_composite(doc_layer)

    # 4. Lower Translucent Liquid Glass Optical Scanner Pocket (x: 24..104, y: 60..102)
    pocket_shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(pocket_shadow).rounded_rectangle(
        [tx(24), tx(62), tx(104), tx(105)],
        radius=sw(11.0),
        fill=(4, 14, 38, 128),
    )
    pocket_shadow = pocket_shadow.filter(ImageFilter.GaussianBlur(radius=max(3, S // 32)))
    canvas.alpha_composite(pocket_shadow)

    pocket_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    pdraw = ImageDraw.Draw(pocket_layer)
    pdraw.rounded_rectangle(
        [tx(24), tx(60), tx(104), tx(102)],
        radius=sw(11.0),
        fill=(10, 62, 136, 172),
        outline=(186, 230, 253, 196),
        width=max(2, sw(1.8)),
    )
    # Refracted glowing cyan text lines visible through the frosted glass pocket
    for x0, y0, x1, col in (
        (42, 73.5, 84, (224, 242, 254, 198)),
        (42, 84.0, 73, (103, 232, 249, 158)),
    ):
        pdraw.rounded_rectangle(
            [tx(x0), tx(y0) - lw * 0.5, tx(x1), tx(y0) + lw * 0.5],
            radius=lw * 0.5,
            fill=col,
        )
    canvas.alpha_composite(pocket_layer)

    # 5. Prismatic Cyan-Emerald Laser Scan Beam at Pocket Top Lip (y = 60)
    glow_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    beam_h = sw(6.4)
    ImageDraw.Draw(glow_layer).rounded_rectangle(
        [tx(18), tx(60) - beam_h * 1.45, tx(110), tx(60) + beam_h * 1.45],
        radius=beam_h,
        fill=(16, 185, 129, 152),
    )
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(radius=max(3, S // 28)))
    canvas.alpha_composite(glow_layer)

    b_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    bdraw = ImageDraw.Draw(b_layer)
    bdraw.rounded_rectangle(
        [tx(19), tx(60) - sw(2.3), tx(109), tx(60) + sw(2.3)],
        radius=sw(2.3),
        fill=(110, 231, 183, 255),
    )
    bdraw.rounded_rectangle(
        [tx(30), tx(60) - sw(1.1), tx(98), tx(60) + sw(1.1)],
        radius=sw(1.1),
        fill=(255, 255, 255, 255),
    )
    canvas.alpha_composite(b_layer)


def decontaminate_squircle_outer_corners(img: Image.Image) -> Image.Image:
    """RinPDF Pro Standard: Ensures pure (0,0,0,0) transparent corners & zero white halo edge pixels."""
    if img.mode != "RGBA":
        return img
    px = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                px[x, y] = (0, 0, 0, 0)
    return img


def render_master_icon(target_size: int, full_bleed_opaque: bool, glyph_scale: float = 1.0) -> Image.Image:
    """Renders supersampled 2x/4x anti-aliased Prismatic Liquid Glass squircle icon."""
    ss = max(target_size * 2, 1024) if target_size <= 512 else 2048
    bg = build_diagonal_gradient(ss)

    # Top curved Liquid Glass specular dome reflection
    sheen = Image.new("RGBA", (ss, ss), (0, 0, 0, 0))
    ImageDraw.Draw(sheen).ellipse([-ss * 0.16, -ss * 0.48, ss * 1.16, ss * 0.42], fill=(255, 255, 255, 42))
    sheen = sheen.filter(ImageFilter.GaussianBlur(radius=max(4, ss // 32)))
    bg.alpha_composite(sheen)

    if full_bleed_opaque:
        base = bg
        draw_scanner_glyph(base, glyph_scale=glyph_scale)
        out = base.resize((target_size, target_size), Image.Resampling.LANCZOS)
        return out.convert("RGB")

    # Render full glyph & border BEFORE applying final crisp squircle alpha mask so outer corners remain pure (0,0,0,0)
    work = bg.copy()
    border = Image.new("RGBA", (ss, ss), (0, 0, 0, 0))
    in_pad = int(round(ss * (7.2 / 128.0)))
    ImageDraw.Draw(border).rounded_rectangle(
        [in_pad, in_pad, ss - in_pad, ss - in_pad],
        radius=int(round(ss * (28.8 / 128.0))),
        outline=(186, 230, 253, 152),
        width=max(2, int(round(ss * (2.2 / 128.0)))),
    )
    work.alpha_composite(border)
    draw_scanner_glyph(work, glyph_scale=glyph_scale)

    mask = Image.new("L", (ss, ss), 0)
    pad = int(round(ss * (6.0 / 128.0)))
    rad = int(round(ss * (30.0 / 128.0)))
    ImageDraw.Draw(mask).rounded_rectangle([pad, pad, ss - pad, ss - pad], radius=rad, fill=255)

    base = Image.new("RGBA", (ss, ss), (0, 0, 0, 0))
    base.paste(work, (0, 0), mask)
    out = base.resize((target_size, target_size), Image.Resampling.LANCZOS)
    return decontaminate_squircle_outer_corners(out)


def render_adaptive_foreground(target_size: int = 432) -> Image.Image:
    """Android Adaptive Icon Foreground (108dp canvas, safe 66dp inner icon zone)."""
    ss = 1024
    fg = Image.new("RGBA", (ss, ss), (0, 0, 0, 0))
    draw_scanner_glyph(fg, glyph_scale=0.66)
    return fg.resize((target_size, target_size), Image.Resampling.LANCZOS)


def render_splash_screen(width: int = 1170, height: int = 2532) -> Image.Image:
    """Renders Prismatic Obsidian Liquid Glass Launch Splash Screen (#0B1220 — 0% pure #000000)."""
    img = Image.new("RGB", (width, height), (11, 18, 32))
    glow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    r = int(min(width, height) * 0.38)
    cx, cy = width // 2, height // 2 - int(height * 0.02)
    gdraw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(13, 91, 225, 62))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=96))

    rgba = img.convert("RGBA")
    rgba.alpha_composite(glow)

    orb_size = int(round(min(width, height) * 0.24))
    orb = render_master_icon(orb_size, full_bleed_opaque=False, glyph_scale=0.94)
    rgba.alpha_composite(orb, (cx - orb_size // 2, cy - orb_size // 2))
    return rgba.convert("RGB")


def generate_ios_mobileconfig(icon_png_path: str, out_path: str) -> None:
    """Builds Apple iOS WebClip Configuration Profile (.mobileconfig) for ScannerRin."""
    with open(icon_png_path, "rb") as f:
        icon_bytes = f.read()

    profile = {
        "PayloadContent": [
            {
                "FullScreen": True,
                "Icon": icon_bytes,
                "IgnoreManifestScope": False,
                "IsRemovable": True,
                "Label": "ScannerRin",
                "PayloadDescription": "Cài đặt ứng dụng ScannerRin toàn màn hình trên iPhone và iPad",
                "PayloadDisplayName": "ScannerRin",
                "PayloadIdentifier": "com.rinpham.scannerrin.webclip.v5",
                "PayloadType": "com.apple.webClip.managed",
                "PayloadUUID": "3C8A1F64-9D2B-4A73-8B5E-1D92E47A6C08",
                "PayloadVersion": 1,
                "Precomposed": True,
                "URL": "https://rinpt95.github.io/?source=ios_app",
            }
        ],
        "PayloadDescription": "Cài đặt ứng dụng ScannerRin (Quét tài liệu A4, Thẻ căn cước, Hộ chiếu, Biên tập bảo mật, OCR 41 ngôn ngữ & Xử lý PDF Offline) lên Màn hình chính iOS.",
        "PayloadDisplayName": "ScannerRin",
        "PayloadIdentifier": "com.rinpham.scannerrin.ios.profile.v5",
        "PayloadOrganization": "ScannerRin — Tiến Phạm",
        "PayloadRemovalDisallowed": False,
        "PayloadType": "Configuration",
        "PayloadUUID": "7B4E9A12-5C38-4D91-9E2A-8F61C034D5E1",
        "PayloadVersion": 1,
    }

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "wb") as f:
        plistlib.dump(profile, f, fmt=plistlib.FMT_XML, sort_keys=True)


def sync_native_android_and_ios_assets(store_1024: Image.Image) -> None:
    """Populates native Capacitor Android res/ and iOS Assets.xcassets/ with ScannerRin Liquid Glass artwork."""
    android_res = os.path.join(ROOT_DIR, "android", "app", "src", "main", "res")
    if os.path.isdir(android_res):
        densities = [
            ("mipmap-mdpi", 48, 108),
            ("mipmap-hdpi", 72, 162),
            ("mipmap-xhdpi", 96, 216),
            ("mipmap-xxhdpi", 144, 324),
            ("mipmap-xxxhdpi", 192, 432),
        ]
        fg_master = render_adaptive_foreground(432)
        for folder, legacy_px, fg_px in densities:
            mdir = os.path.join(android_res, folder)
            os.makedirs(mdir, exist_ok=True)
            sq = render_master_icon(legacy_px, full_bleed_opaque=False, glyph_scale=0.94)
            sq.save(os.path.join(mdir, "ic_launcher.png"), format="PNG", optimize=True)

            mask = Image.new("L", (legacy_px * 2, legacy_px * 2), 0)
            ImageDraw.Draw(mask).ellipse([2, 2, legacy_px * 2 - 2, legacy_px * 2 - 2], fill=255)
            mask = mask.resize((legacy_px, legacy_px), Image.Resampling.LANCZOS)
            full_bg = render_master_icon(legacy_px, full_bleed_opaque=True, glyph_scale=0.78).convert("RGBA")
            round_ico = Image.new("RGBA", (legacy_px, legacy_px), (0, 0, 0, 0))
            round_ico.paste(full_bg, (0, 0), mask)
            round_ico.save(os.path.join(mdir, "ic_launcher_round.png"), format="PNG", optimize=True)

            fg_master.resize((fg_px, fg_px), Image.Resampling.LANCZOS).save(
                os.path.join(mdir, "ic_launcher_foreground.png"), format="PNG", optimize=True
            )

        val_bg = os.path.join(android_res, "values", "ic_launcher_background.xml")
        if os.path.isdir(os.path.dirname(val_bg)):
            with open(val_bg, "w", encoding="utf-8") as f:
                f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0B1838</color>\n</resources>\n')

        draw_bg = os.path.join(android_res, "drawable", "ic_launcher_background.xml")
        if os.path.isdir(os.path.dirname(draw_bg)):
            with open(draw_bg, "w", encoding="utf-8") as f:
                f.write(
                    '<?xml version="1.0" encoding="utf-8"?>\n'
                    '<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">\n'
                    '    <gradient android:angle="315" android:startColor="#0B1838" android:centerColor="#0D5BE1" android:endColor="#06B6D4" android:type="linear" />\n'
                    '</shape>\n'
                )

        anydpi_dir = os.path.join(android_res, "mipmap-anydpi-v26")
        if os.path.isdir(anydpi_dir):
            adaptive_xml = (
                '<?xml version="1.0" encoding="utf-8"?>\n'
                '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
                '    <background android:drawable="@drawable/ic_launcher_background"/>\n'
                '    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n'
                '</adaptive-icon>\n'
            )
            for xml_name in ("ic_launcher.xml", "ic_launcher_round.xml"):
                with open(os.path.join(anydpi_dir, xml_name), "w", encoding="utf-8") as f:
                    f.write(adaptive_xml)

        for entry in os.listdir(android_res):
            sp_file = os.path.join(android_res, entry, "splash.png")
            if os.path.isfile(sp_file):
                with Image.open(sp_file) as old_sp:
                    w, h = old_sp.size
                render_splash_screen(w, h).save(sp_file, format="PNG", optimize=True)

    ios_assets = os.path.join(ROOT_DIR, "ios", "App", "App", "Assets.xcassets")
    if os.path.isdir(ios_assets):
        ios_icon_path = os.path.join(ios_assets, "AppIcon.appiconset", "AppIcon-512@2x.png")
        if os.path.isdir(os.path.dirname(ios_icon_path)):
            store_1024.save(ios_icon_path, format="PNG", optimize=True)

        ios_splash_dir = os.path.join(ios_assets, "Splash.imageset")
        if os.path.isdir(ios_splash_dir):
            sp_2732 = render_splash_screen(2732, 2732)
            for fn in ("splash-2732x2732.png", "splash-2732x2732-1.png", "splash-2732x2732-2.png"):
                sp_2732.save(os.path.join(ios_splash_dir, fn), format="PNG", optimize=True)


def main() -> None:
    os.makedirs(ICONS_DIR, exist_ok=True)
    os.makedirs(DOWNLOADS_DIR, exist_ok=True)

    for sz in (48, 72, 96, 128, 144, 192, 512):
        img = render_master_icon(sz, full_bleed_opaque=False, glyph_scale=0.94)
        img.save(os.path.join(ICONS_DIR, f"icon-{sz}.png"), format="PNG", optimize=True)

    for sz in (192, 512):
        img = render_master_icon(sz, full_bleed_opaque=True, glyph_scale=0.78)
        img.save(os.path.join(ICONS_DIR, f"icon-maskable-{sz}.png"), format="PNG", optimize=True)

    ios_180 = render_master_icon(180, full_bleed_opaque=True, glyph_scale=0.84)
    ios_180_path = os.path.join(ICONS_DIR, "apple-touch-icon.png")
    ios_180.save(ios_180_path, format="PNG", optimize=True)

    store_1024 = render_master_icon(1024, full_bleed_opaque=True, glyph_scale=0.84)
    store_1024.save(os.path.join(ICONS_DIR, "app-store-icon-1024.png"), format="PNG", optimize=True)

    render_adaptive_foreground(432).save(
        os.path.join(ICONS_DIR, "android-adaptive-foreground.png"), format="PNG", optimize=True
    )
    build_diagonal_gradient(432).convert("RGB").save(
        os.path.join(ICONS_DIR, "android-adaptive-background.png"), format="PNG", optimize=True
    )

    render_splash_screen(1170, 2532).save(
        os.path.join(ICONS_DIR, "apple-splash-portrait.png"), format="PNG", optimize=True
    )

    scannerrin_mc = os.path.join(DOWNLOADS_DIR, "ScannerRin-iOS.mobileconfig")
    legacy_mc = os.path.join(DOWNLOADS_DIR, "ScanRinPro-iOS.mobileconfig")
    generate_ios_mobileconfig(ios_180_path, scannerrin_mc)
    shutil.copyfile(scannerrin_mc, legacy_mc)

    sync_native_android_and_ios_assets(store_1024)
    print("[ASSETS OK] Generated ScannerRin Prismatic Liquid Glass icons, splash screens & iOS .mobileconfig")


if __name__ == "__main__":
    main()
