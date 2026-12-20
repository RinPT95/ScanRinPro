#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ScanRinPro v4.0.0 — High-DPI Mobile App Icon, Splash & iOS WebClip Profile Generator
Generates supersampled (4x LANCZOS) PNG assets for:
1. PWA & Android WebAPK (72, 96, 128, 144, 192, 512 'any' + 192, 512 'maskable')
2. iOS Safari & Standalone App (apple-touch-icon.png 180x180 opaque, 1024x1024 App Store master, iOS Splash)
3. Android Native Adaptive Icon foreground/background layers
4. Apple iOS Installable Configuration Profile (public/downloads/ScanRinPro-iOS.mobileconfig)
"""

import os
import plistlib
from PIL import Image, ImageDraw, ImageFilter

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONS_DIR = os.path.join(ROOT_DIR, "public", "icons")
DOWNLOADS_DIR = os.path.join(ROOT_DIR, "public", "downloads")


def lerp_color(c1, c2, t: float):
    t = max(0.0, min(1.0, t))
    return tuple(int(round(c1[i] + (c2[i] - c1[i]) * t)) for i in range(3))


def build_diagonal_gradient(size: int) -> Image.Image:
    """Renders smooth Liquid Glass diagonal gradient (#0A58CA -> #0284C7 -> #0D9488)."""
    c_top = (10, 88, 202)
    c_mid = (2, 132, 199)
    c_bot = (13, 148, 136)

    small = 256
    grad = Image.new("RGB", (small, small))
    px = grad.load()
    denom = float((small - 1) * 2)
    for y in range(small):
        for x in range(small):
            t = (x + y) / denom
            if t < 0.52:
                col = lerp_color(c_top, c_mid, t / 0.52)
            else:
                col = lerp_color(c_mid, c_bot, (t - 0.52) / 0.48)
            px[x, y] = col

    return grad.resize((size, size), Image.Resampling.BICUBIC).convert("RGBA")


def draw_scanner_glyph(canvas: Image.Image, glyph_scale: float = 1.0) -> None:
    """Draws the unified ScanRinPro v4.2 Liquid Glass Dual-Sheet + ID Badge + 4 Rounded AI Brackets + Emerald Laser Beam."""
    S = canvas.width
    cx = cy = S * 0.5

    def tx(v: float) -> float:
        return cx + ((v - 64.0) / 128.0) * S * glyph_scale

    def sw(w: float) -> int:
        return max(2, int(round((w / 128.0) * S * glyph_scale)))

    # 1. Back translucent frosted glass sheet (Merge / 2-Sided indicator)
    back_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    bdraw_sheet = ImageDraw.Draw(back_layer)
    bdraw_sheet.rounded_rectangle(
        [tx(44), tx(23), tx(94), tx(93)],
        radius=sw(8.0),
        fill=(224, 247, 255, 86),
        outline=(255, 255, 255, 138),
        width=max(1, sw(1.6)),
    )
    canvas.alpha_composite(back_layer)

    # 2. Soft drop shadow under front glass sheet
    shadow_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(shadow_layer)
    sdraw.rounded_rectangle(
        [tx(34), tx(31), tx(88), tx(104)],
        radius=sw(8.0),
        fill=(4, 24, 56, 86),
    )
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(radius=max(2, S // 38)))
    canvas.alpha_composite(shadow_layer)

    # 3. Front Crisp A4 / CCCD Glass Sheet with Folded Dog-Ear Corner
    sheet_mask = Image.new("L", (S, S), 0)
    mdraw = ImageDraw.Draw(sheet_mask)
    mdraw.rounded_rectangle([tx(34), tx(29), tx(88), tx(102)], radius=sw(8.0), fill=255)
    # Cut top-right corner triangle for dog-ear fold
    mdraw.polygon([(tx(75), tx(27)), (tx(90), tx(27)), (tx(90), tx(42))], fill=0)

    sheet_fill = Image.new("RGBA", (S, S), (247, 252, 255, 248))
    sheet_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    sheet_layer.paste(sheet_fill, (0, 0), sheet_mask)

    draw = ImageDraw.Draw(sheet_layer)
    # Folded dog-ear flap
    draw.polygon(
        [(tx(75), tx(29)), (tx(75), tx(42)), (tx(88), tx(42))],
        fill=(186, 230, 253, 232),
    )

    # Smart AI / ID Portrait-QR mini badge on top-left of front sheet
    draw.rounded_rectangle(
        [tx(41), tx(39), tx(55), tx(53)],
        radius=sw(3.8),
        fill=(10, 102, 230, 230),
    )
    r_head = sw(2.4)
    hx, hy = tx(48.0), tx(44.2)
    draw.ellipse([hx - r_head, hy - r_head, hx + r_head, hy + r_head], fill=(255, 255, 255, 255))
    draw.pieslice(
        [tx(43.8), tx(47.4), tx(52.2), tx(53.4)],
        start=180,
        end=360,
        fill=(255, 255, 255, 255),
    )

    # Document text lines
    lines = [
        (60, 42.5, 73, 42.5, (10, 102, 230, 210)),
        (60, 50.5, 80, 50.5, (10, 102, 230, 152)),
        (41, 76.5, 80, 76.5, (13, 148, 136, 200)),
        (41, 86.5, 69, 86.5, (13, 148, 136, 148)),
    ]
    lw = sw(3.5)
    for x0, y0, x1, y1, col in lines:
        draw.rounded_rectangle(
            [tx(x0), tx(y0) - lw * 0.5, tx(x1), tx(y1) + lw * 0.5],
            radius=lw * 0.5,
            fill=col,
        )

    canvas.alpha_composite(sheet_layer)

    # 4. 4 Smooth Rounded White AI Corner-Lock Brackets (seamless rounded_rectangle + cutouts + round caps)
    bw = sw(5.2)
    half_bw = bw * 0.5
    bcol = (255, 255, 255, 255)
    bracket_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    bk_draw = ImageDraw.Draw(bracket_layer)
    bk_draw.rounded_rectangle(
        [tx(22) - half_bw, tx(20) - half_bw, tx(106) + half_bw, tx(108) + half_bw],
        radius=int(round(sw(6.0) + half_bw)),
        outline=bcol,
        width=bw,
    )
    # Erase middle horizontal & vertical gaps
    bk_draw.rectangle([tx(38), 0, tx(90), S], fill=(0, 0, 0, 0))
    bk_draw.rectangle([0, tx(36), S, tx(92)], fill=(0, 0, 0, 0))
    # Round end-caps at the 8 bracket tips
    for cap_x, cap_y in (
        (38, 20), (90, 20), (38, 108), (90, 108),
        (22, 36), (106, 36), (22, 92), (106, 92),
    ):
        px_c, py_c = tx(cap_x), tx(cap_y)
        bk_draw.ellipse(
            [px_c - half_bw, py_c - half_bw, px_c + half_bw, py_c + half_bw],
            fill=bcol,
        )
    canvas.alpha_composite(bracket_layer)

    # 5. Luminous Emerald-Cyan Optical Scan Curtain + Laser Core
    glow_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow_layer)
    beam_h = sw(6.4)
    gdraw.rounded_rectangle(
        [tx(16), tx(64) - beam_h * 1.4, tx(112), tx(64) + beam_h * 1.4],
        radius=beam_h,
        fill=(16, 185, 129, 138),
    )
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(radius=max(3, S // 30)))
    canvas.alpha_composite(glow_layer)

    b_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    bdraw = ImageDraw.Draw(b_layer)
    bdraw.rounded_rectangle(
        [tx(16), tx(64) - sw(2.4), tx(112), tx(64) + sw(2.4)],
        radius=sw(2.4),
        fill=(167, 243, 208, 255),
    )
    bdraw.rounded_rectangle(
        [tx(28), tx(64) - sw(1.1), tx(100), tx(64) + sw(1.1)],
        radius=sw(1.1),
        fill=(240, 253, 244, 255),
    )
    canvas.alpha_composite(b_layer)


def render_master_icon(target_size: int, full_bleed_opaque: bool, glyph_scale: float = 1.0) -> Image.Image:
    """Renders supersampled 2x/4x anti-aliased Liquid Glass squircle icon."""
    ss = max(target_size * 2, 1024) if target_size <= 512 else 2048
    bg = build_diagonal_gradient(ss)

    # Top curved Liquid Glass specular dome reflection
    sheen = Image.new("RGBA", (ss, ss), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(sheen)
    sdraw.ellipse([-ss * 0.16, -ss * 0.48, ss * 1.16, ss * 0.44], fill=(255, 255, 255, 44))
    sheen = sheen.filter(ImageFilter.GaussianBlur(radius=max(4, ss // 32)))
    bg.alpha_composite(sheen)

    if full_bleed_opaque:
        base = bg
    else:
        mask = Image.new("L", (ss, ss), 0)
        mdraw = ImageDraw.Draw(mask)
        pad = int(round(ss * (6.0 / 128.0)))
        rad = int(round(ss * (30.0 / 128.0)))
        mdraw.rounded_rectangle([pad, pad, ss - pad, ss - pad], radius=rad, fill=255)

        base = Image.new("RGBA", (ss, ss), (0, 0, 0, 0))
        base.paste(bg, (0, 0), mask)

        # Specular Liquid Glass inner refractive border
        border = Image.new("RGBA", (ss, ss), (0, 0, 0, 0))
        bdraw = ImageDraw.Draw(border)
        in_pad = int(round(ss * (7.3 / 128.0)))
        bdraw.rounded_rectangle(
            [in_pad, in_pad, ss - in_pad, ss - in_pad],
            radius=int(round(ss * (28.7 / 128.0))),
            outline=(255, 255, 255, 132),
            width=max(2, int(round(ss * (2.2 / 128.0)))),
        )
        base.alpha_composite(border)

    draw_scanner_glyph(base, glyph_scale=glyph_scale)
    out = base.resize((target_size, target_size), Image.Resampling.LANCZOS)
    return out.convert("RGB") if full_bleed_opaque else out


def render_adaptive_foreground(target_size: int = 432) -> Image.Image:
    """Android Adaptive Icon Foreground (108dp canvas, safe 66dp inner icon zone)."""
    ss = 1024
    fg = Image.new("RGBA", (ss, ss), (0, 0, 0, 0))
    draw_scanner_glyph(fg, glyph_scale=0.66)
    return fg.resize((target_size, target_size), Image.Resampling.LANCZOS)


def render_splash_screen(width: int = 1170, height: int = 2532) -> Image.Image:
    """Renders clean Liquid Glass iOS & Android Launch Splash Screen."""
    img = Image.new("RGB", (width, height), (234, 240, 247))
    # Soft ambient radial glow behind center logo
    glow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    r = int(min(width, height) * 0.36)
    cx, cy = width // 2, height // 2 - int(height * 0.03)
    gdraw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(27, 120, 245, 34))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=90))

    rgba = img.convert("RGBA")
    rgba.alpha_composite(glow)

    orb_size = int(round(min(width, height) * 0.23))
    orb = render_master_icon(orb_size, full_bleed_opaque=False, glyph_scale=0.94)
    rgba.alpha_composite(orb, (cx - orb_size // 2, cy - orb_size // 2))
    return rgba.convert("RGB")


def generate_ios_mobileconfig(icon_png_path: str, out_path: str) -> None:
    """Builds standard Apple iOS WebClip Configuration Profile (.mobileconfig)."""
    with open(icon_png_path, "rb") as f:
        icon_bytes = f.read()

    profile = {
        "PayloadContent": [
            {
                "FullScreen": True,
                "Icon": icon_bytes,
                "IgnoreManifestScope": False,
                "IsRemovable": True,
                "Label": "ScanRinPro",
                "PayloadDescription": "Cài đặt ứng dụng ScanRinPro toàn màn hình trên iPhone và iPad",
                "PayloadDisplayName": "ScanRinPro",
                "PayloadIdentifier": "com.rinpham.scanrinpro.webclip.v4",
                "PayloadType": "com.apple.webClip.managed",
                "PayloadUUID": "3C8A1F64-9D2B-4A73-8B5E-1D92E47A6C08",
                "PayloadVersion": 1,
                "Precomposed": True,
                "URL": "https://rinpt95.github.io/?source=ios_app",
            }
        ],
        "PayloadDescription": "Cài đặt biểu tượng ứng dụng ScanRinPro (Quét tài liệu A4 AI, OmniFix làm sạch ảnh, OCR 41 ngôn ngữ, Ký số & Xử lý PDF Offline) lên Màn hình chính iOS.",
        "PayloadDisplayName": "ScanRinPro",
        "PayloadIdentifier": "com.rinpham.scanrinpro.ios.profile.v4",
        "PayloadOrganization": "ScanRinPro — Tiến Phạm",
        "PayloadRemovalDisallowed": False,
        "PayloadType": "Configuration",
        "PayloadUUID": "7B4E9A12-5C38-4D91-9E2A-8F61C034D5E1",
        "PayloadVersion": 1,
    }

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "wb") as f:
        plistlib.dump(profile, f, fmt=plistlib.FMT_XML, sort_keys=True)


def sync_native_android_and_ios_assets(store_1024: Image.Image) -> None:
    """Populates native Capacitor Android res/ and iOS Assets.xcassets/ with ScanRinPro Liquid Glass artwork."""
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

            # Circular round icon for older Android launchers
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

        # Liquid Glass gradient background drawable & adaptive icon descriptors
        val_bg = os.path.join(android_res, "values", "ic_launcher_background.xml")
        if os.path.isdir(os.path.dirname(val_bg)):
            with open(val_bg, "w", encoding="utf-8") as f:
                f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0A66E6</color>\n</resources>\n')

        draw_bg = os.path.join(android_res, "drawable", "ic_launcher_background.xml")
        if os.path.isdir(os.path.dirname(draw_bg)):
            with open(draw_bg, "w", encoding="utf-8") as f:
                f.write(
                    '<?xml version="1.0" encoding="utf-8"?>\n'
                    '<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">\n'
                    '    <gradient android:angle="315" android:startColor="#0A58CA" android:centerColor="#0284C7" android:endColor="#0D9488" android:type="linear" />\n'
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

        # Android Splash screens across portrait & landscape buckets
        splash_sq = render_splash_screen(1200, 1200)
        for entry in os.listdir(android_res):
            sp_file = os.path.join(android_res, entry, "splash.png")
            if os.path.isfile(sp_file):
                with Image.open(sp_file) as old_sp:
                    w, h = old_sp.size
                render_splash_screen(w, h).save(sp_file, format="PNG", optimize=True)
        _ = splash_sq

    # iOS Xcode AppIcon (1024x1024 universal) & Splash.imageset (2732x2732)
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

    # 1. Standard rounded 'any' icons for PWA, Desktop & Android
    for sz in (48, 72, 96, 128, 144, 192, 512):
        img = render_master_icon(sz, full_bleed_opaque=False, glyph_scale=0.94)
        img.save(os.path.join(ICONS_DIR, f"icon-{sz}.png"), format="PNG", optimize=True)

    # 2. Maskable full-bleed icons (safe 76% zone for Android Adaptive & Play Store)
    for sz in (192, 512):
        img = render_master_icon(sz, full_bleed_opaque=True, glyph_scale=0.78)
        img.save(os.path.join(ICONS_DIR, f"icon-maskable-{sz}.png"), format="PNG", optimize=True)

    # 3. iOS Apple Touch Icon (180x180 opaque RGB — prevents black corners on iPhone Home Screen!)
    ios_180 = render_master_icon(180, full_bleed_opaque=True, glyph_scale=0.84)
    ios_180_path = os.path.join(ICONS_DIR, "apple-touch-icon.png")
    ios_180.save(ios_180_path, format="PNG", optimize=True)

    # 4. 1024x1024 App Store & Google Play Hi-Res Master Icon (opaque RGB)
    store_1024 = render_master_icon(1024, full_bleed_opaque=True, glyph_scale=0.84)
    store_1024.save(os.path.join(ICONS_DIR, "app-store-icon-1024.png"), format="PNG", optimize=True)

    # 5. Android Native Adaptive Foreground & Background layers
    render_adaptive_foreground(432).save(
        os.path.join(ICONS_DIR, "android-adaptive-foreground.png"), format="PNG", optimize=True
    )
    build_diagonal_gradient(432).convert("RGB").save(
        os.path.join(ICONS_DIR, "android-adaptive-background.png"), format="PNG", optimize=True
    )

    # 6. iOS & Mobile Launch Splash Screen
    render_splash_screen(1170, 2532).save(
        os.path.join(ICONS_DIR, "apple-splash-portrait.png"), format="PNG", optimize=True
    )

    # 7. Apple iOS Configuration Profile (.mobileconfig)
    mobileconfig_path = os.path.join(DOWNLOADS_DIR, "ScanRinPro-iOS.mobileconfig")
    generate_ios_mobileconfig(ios_180_path, mobileconfig_path)

    # 8. Populate native Android & iOS Xcode asset catalogs
    sync_native_android_and_ios_assets(store_1024)

    print("[ASSETS OK] Generated PNG icons, splash screens, native Android/iOS icons & ScanRinPro-iOS.mobileconfig")


if __name__ == "__main__":
    main()
