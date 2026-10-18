#!/usr/bin/env python3
"""Build the deployable static site from the approved mockup pages.

Copies the three pages (index, builds, athletics) and ONLY the files they
reference into site/, then:
  - rewrites internal page links to clean URLs (/, /builds, /athletics)
  - converts screenshots to WebP (lossless) and photos to WebP (lossy) when
    the saving is large, strips image metadata, and rewrites the paths
  - renames any copied file whose name holds a person's name
  - swaps the inline favicon for /favicon.svg and adds canonical / og:url
    when SITE_URL is set (left out when it is empty)
  - drops HTML build-note comments from the markup
  - writes 404.html, robots.txt, sitemap.xml (only with SITE_URL) and
    vercel.json from site-static/

The source folder lives outside this repo (it holds private material), so it
is never written here. Pass it with --src, the PORTFOLIO_SRC environment
variable, or one line in scripts/.site_src (gitignored).

    python3 scripts/build_site.py [--src DIR] [--site-url https://example.com]

site/ is gitignored: the built pages carry public judges' names and other
text that the repo rules keep out of git. Deploy it straight from disk.
"""
import argparse
import datetime as dt
import io
import json
import os
import re
import shutil
import struct
import sys
from pathlib import Path

from PIL import Image, ImageCms

REPO = Path(__file__).resolve().parent.parent
OUT = REPO / 'site'
STATIC = REPO / 'site-static'
PAGES = ['index.html', 'builds.html', 'athletics.html']
CLEAN = {'index.html': '/', 'builds.html': '/builds', 'athletics.html': '/athletics'}
# Copied files whose names hold a person's name get a neutral name. The map lives in
# scripts/.site_rename.json (gitignored), since the old names can't be written in this repo.
_RENAME_FILE = Path(__file__).resolve().parent / '.site_rename.json'
RENAME = json.loads(_RENAME_FILE.read_text()) if _RENAME_FILE.exists() else {}
PHOTO_HINT = re.compile(r'(^|/)(photo|cruz)[^/]*\.(png|jpe?g)$', re.I)
WEBP_MIN_SAVING = 0.25   # convert only when WebP is at least 25% smaller
IMG_EXT = {'.png', '.jpg', '.jpeg', '.webp', '.gif'}


def resolve_src(arg):
    src = arg or os.environ.get('PORTFOLIO_SRC')
    cfg = REPO / 'scripts' / '.site_src'
    if not src and cfg.exists():
        src = cfg.read_text().strip()
    if not src:
        sys.exit('No source folder. Pass --src DIR, set PORTFOLIO_SRC, or put the path in scripts/.site_src')
    p = Path(src).expanduser().resolve()
    for page in PAGES:
        if not (p / page).exists():
            sys.exit(f'{page} not found in {p}')
    return p


# ---------- finding references ----------
STR_RE = re.compile(r'''(["'`])((?:(?!\1)[^\\\n]|\\.)*?)\1''')
URL_RE = re.compile(r'''url\(\s*(["']?)([^"')]+)\1\s*\)''')


def candidate_paths(text):
    """Every quoted string or url() value that might be a local file path."""
    seen = set()
    for m in STR_RE.finditer(text):
        seen.add(m.group(2))
    for m in URL_RE.finditer(text):
        seen.add(m.group(2))
    out = set()
    for s in seen:
        s = s.strip()
        if not s or len(s) > 300 or '\n' in s:
            continue
        if re.match(r'^(?:[a-z]+:|//|#|\$\{)', s, re.I):
            continue
        s = s.split('#', 1)[0].split('?', 1)[0]
        if re.search(r'\.[A-Za-z0-9]{2,5}$', s) and '${' not in s and ' ' not in s.strip('./'):
            out.add(s)
    return out


def local_refs(src, page_text):
    refs = {}
    for c in candidate_paths(page_text):
        f = (src / c).resolve()
        if f.is_file() and f.name not in PAGES:
            refs[c] = f
    return refs


# ---------- images ----------
def to_srgb(im):
    icc = im.info.get('icc_profile')
    if not icc:
        return im
    try:
        src_p = ImageCms.ImageCmsProfile(io.BytesIO(icc))
        dst_p = ImageCms.createProfile('sRGB')
        mode = 'RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB'
        return ImageCms.profileToProfile(im.convert(mode), src_p, dst_p, outputMode=mode)
    except Exception:
        return im


def strip_jpeg(data):
    """Drop EXIF/XMP/comment segments from a JPEG without re-encoding."""
    if data[:2] != b'\xff\xd8':
        return data
    out, i = bytearray(b'\xff\xd8'), 2
    while i < len(data):
        if data[i] != 0xFF:
            return data
        marker = data[i + 1]
        if marker == 0xDA:          # start of scan: the rest is image data
            out += data[i:]
            return bytes(out)
        seg_len = struct.unpack('>H', data[i + 2:i + 4])[0]
        seg = data[i:i + 2 + seg_len]
        keep = not (0xE1 <= marker <= 0xEF or marker == 0xFE)   # keep APP0 (JFIF), drop APP1-15 and COM
        if marker == 0xE2 and b'ICC_PROFILE' in seg[:20]:
            keep = True
        if keep:
            out += seg
        i += 2 + seg_len
    return bytes(out)


def process_image(src_file, rel, dest_dir, report, force_keep=False):
    """Write a cleaned (and maybe WebP) copy. Returns the published relative path."""
    before = src_file.stat().st_size
    ext = src_file.suffix.lower()
    if ext in ('.jpg', '.jpeg'):
        data = strip_jpeg(src_file.read_bytes())
        (dest_dir / rel).parent.mkdir(parents=True, exist_ok=True)
        (dest_dir / rel).write_bytes(data)
        report.append((rel, before, len(data), 'jpeg, metadata stripped'))
        return rel
    im = Image.open(src_file)
    im.load()
    im = to_srgb(im)
    if im.mode == 'P':
        im = im.convert('RGBA')
    if im.mode == 'RGBA' and im.getextrema()[3][0] == 255:
        im = im.convert('RGB')          # fully opaque: drop the alpha channel
    # clean PNG (no metadata), used if WebP isn't worth it
    png_buf = io.BytesIO()
    im.save(png_buf, 'PNG', optimize=True)
    best_rel, best_bytes, note = rel, png_buf.getvalue(), 'png, metadata stripped'
    if not force_keep and ext == '.png':
        webp_buf = io.BytesIO()
        if PHOTO_HINT.search(rel):
            im.save(webp_buf, 'WEBP', quality=85, method=6)
            kind = 'webp q85 (photo)'
        else:
            im.save(webp_buf, 'WEBP', lossless=True, quality=100, method=6)
            kind = 'webp lossless (screenshot)'
        if len(webp_buf.getvalue()) <= len(best_bytes) * (1 - WEBP_MIN_SAVING):
            best_rel, best_bytes, note = rel[:-4] + '.webp', webp_buf.getvalue(), kind
    out = dest_dir / best_rel
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(best_bytes)
    report.append((best_rel, before, len(best_bytes), note))
    return best_rel


# ---------- page rewriting ----------
def rewrite_links(text):
    # 'builds.html#x' -> '/builds#x', "index.html#builds" -> "/#builds", href="athletics.html" -> "/athletics"
    def sub(m):
        q, page, frag = m.group(1), m.group(2) + '.html', m.group(3) or ''
        base = CLEAN[page]
        if base == '/' and frag:
            return f'{q}/{frag}'
        return f'{q}{base}{frag}'
    return re.sub(r'''(["'`])(index|builds|athletics)\.html(#[^"'`\s]*)?(?=["'`])''', sub, text)


def strip_html_comments(text):
    """Drop <!-- --> build notes from the markup (never inside <script> or <style>)."""
    parts = re.split(r'(<script\b.*?</script>|<style\b.*?</style>)', text, flags=re.S | re.I)
    for i in range(0, len(parts), 2):
        parts[i] = re.sub(r'[ \t]*<!--(?!\[if).*?-->[ \t]*\n?', '', parts[i], flags=re.S)
    return ''.join(parts)


def inject_head(text, page, site_url):
    icon = ('<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n'
            '<link rel="icon" href="/favicon.ico" sizes="32x32">\n'
            '<link rel="apple-touch-icon" href="/apple-touch-icon.png">')
    text, n = re.subn(r'<link rel="icon"[^>]*>', icon, text, count=1)
    extra = ''
    if site_url:
        url = site_url.rstrip('/') + CLEAN[page]
        extra = f'<link rel="canonical" href="{url}">\n<meta property="og:url" content="{url}">\n'
        # social previews need absolute image URLs
        text = re.sub(r'(<meta (?:property|name)="(?:og:image|twitter:image)" content=")(?!https?:)/?([^"]+)"',
                      lambda m: f'{m.group(1)}{site_url.rstrip("/")}/{m.group(2)}"', text)
    if n == 0:
        extra = icon + '\n' + extra
    if extra:
        text = text.replace('</title>', '</title>\n' + extra.rstrip('\n'), 1)
    return text


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src')
    ap.add_argument('--site-url', default=os.environ.get('SITE_URL', ''))
    a = ap.parse_args()
    src = resolve_src(a.src)
    site_url = a.site_url.strip()

    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()

    texts = {p: (src / p).read_text(encoding='utf-8') for p in PAGES}
    refs = {}
    for p, t in texts.items():
        refs.update(local_refs(src, t))

    mapping, img_report, other = {}, [], []
    for rel, f in sorted(refs.items()):
        try:
            f.relative_to(src)
            inside = True
        except ValueError:
            inside = False
        pub = rel if inside else 'ext/' + f.name
        pub = RENAME.get(pub, pub)
        pub = os.path.normpath(pub).lstrip('./')
        if f.suffix.lower() in IMG_EXT:
            keep = Path(pub).name == 'share.png'      # social preview image stays PNG
            pub = process_image(f, pub, OUT, img_report, force_keep=keep)
        else:
            (OUT / pub).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(f, OUT / pub)
            other.append(pub)
        mapping[rel] = pub

    # longest first, so 'img/x.png' never clobbers part of a longer path
    for p, t in texts.items():
        for rel in sorted(mapping, key=len, reverse=True):
            if mapping[rel] != rel:
                t = re.sub(r'(?<=["\'`(])' + re.escape(rel) + r'(?=["\'`)#?])', mapping[rel], t)
        t = rewrite_links(t)
        t = strip_html_comments(t)
        t = inject_head(t, p, site_url)
        (OUT / p).write_text(t, encoding='utf-8')

    # static extras
    for name in ('favicon.svg', 'favicon.ico', 'apple-touch-icon.png', '404.html', 'vercel.json'):
        if (STATIC / name).exists():
            shutil.copyfile(STATIC / name, OUT / name)
    robots = 'User-agent: *\nAllow: /\n'
    if site_url:
        robots += f'\nSitemap: {site_url.rstrip("/")}/sitemap.xml\n'
        today = dt.date.today().isoformat()
        urls = ''.join(f'  <url><loc>{site_url.rstrip("/")}{CLEAN[p]}</loc><lastmod>{today}</lastmod></url>\n' for p in PAGES)
        (OUT / 'sitemap.xml').write_text(
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '</urlset>\n')
    (OUT / 'robots.txt').write_text(robots)

    before = sum(b for _, b, _, _ in img_report)
    after = sum(a for _, _, a, _ in img_report)
    summary = {
        'source': str(src) if os.environ.get('BUILD_VERBOSE') else '(not printed)',
        'site_url': site_url or '(empty: no canonical, og:url or sitemap)',
        'pages': PAGES,
        'files_copied': len(mapping),
        'renamed_or_converted': {k: v for k, v in mapping.items() if k != v},
        'images_before_bytes': before,
        'images_after_bytes': after,
    }
    (OUT.parent / 'site-build-report.json').write_text(json.dumps({**summary, 'images': img_report}, indent=1))
    print(json.dumps(summary, indent=1))


if __name__ == '__main__':
    main()
