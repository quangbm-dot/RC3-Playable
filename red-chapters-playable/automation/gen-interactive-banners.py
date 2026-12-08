#!/usr/bin/env python3
"""
Generate / finalise the per-card header images of the interactive playable (semi-real style).
See docs/interactive-banner-style-guide.md for the style rules.

  generate : sinh ảnh ứng viên bằng Gemini theo file spec JSON
      python automation/gen-interactive-banners.py generate --spec docs/interactive-banner-scenes.<slug>.json \
             --key-file ../gemini_api_key.txt --out tmp-banners [--scene 1,2]

  finalize : cắt 4:1 + nén một ảnh ứng viên thành box-banner chuẩn (1000x250 JPEG q76)
      python automation/gen-interactive-banners.py finalize --in tmp-banners/scene1_b.png --top 0.14 \
             --out src/assets/interactive/optimized/box-banner-1.jpg

The API key is read from --key-file (first line that is not a '#' comment) or env GEMINI_API_KEY.
It is never printed or written anywhere.
"""
import argparse
import base64
import io
import json
import os
import sys
import urllib.error
import urllib.request

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def load_key(path):
    if os.environ.get("GEMINI_API_KEY"):
        return os.environ["GEMINI_API_KEY"].strip()
    if not path:
        sys.exit("No key: pass --key-file or set GEMINI_API_KEY")
    lines = [l.strip() for l in open(path, encoding="utf-8") if l.strip() and not l.strip().startswith("#")]
    if not lines:
        sys.exit(f"No key found in {path}")
    return lines[0]


def png_b64(im):
    buf = io.BytesIO()
    im.save(buf, "PNG")
    return base64.b64encode(buf.getvalue()).decode()


def load_refs(spec):
    out = []
    for ref in spec["refs"]:
        p = ref["path"]
        p = p if os.path.isabs(p) else os.path.join(ROOT, p)
        im = Image.open(p).convert("RGB")
        frac = ref.get("crop_left_fraction")
        if frac:
            im = im.crop((0, 0, int(im.width * frac), im.height))
        out.append(png_b64(im))
    return out


def call(model, key, parts, aspect):
    body = {
        "contents": [{"parts": parts}],
        "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": aspect}},
    }
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps(body).encode(),
        headers={"x-goog-api-key": key, "Content-Type": "application/json"},
    )
    try:
        d = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e:
        return None, f"HTTP {e.code}: " + e.read().decode("utf-8", "ignore").replace(key, "***")[:240]
    except Exception as e:  # noqa: BLE001
        return None, f"{type(e).__name__}: " + str(e).replace(key, "***")[:200]
    for c in d.get("candidates", []):
        for p in c.get("content", {}).get("parts", []):
            inline = p.get("inlineData") or p.get("inline_data")
            if inline and inline.get("data"):
                return base64.b64decode(inline["data"]), None
    return None, "no image in response"


def cmd_generate(a):
    spec = json.load(open(a.spec, encoding="utf-8"))
    key = load_key(a.key_file)
    refs = load_refs(spec)
    os.makedirs(a.out, exist_ok=True)
    wanted = set(a.scene.split(",")) if a.scene else None
    for scene, prompt in spec["scenes"].items():
        if wanted and scene not in wanted:
            continue
        for variant in spec.get("variants", ["a", "b"]):
            out = os.path.join(a.out, f"scene{scene}_{variant}.png")
            if os.path.exists(out) and not a.force:
                print("skip", out)
                continue
            parts = [{"text": spec["style"] + prompt}] + [
                {"inline_data": {"mime_type": "image/png", "data": r}} for r in refs
            ]
            img, err = call(spec.get("model", "gemini-3-pro-image"), key, parts, spec.get("aspect", "21:9"))
            if img:
                open(out, "wb").write(img)
                print("saved", out, len(img))
            else:
                print("FAILED", scene, variant, err)


def cmd_finalize(a):
    im = Image.open(a.inp).convert("RGB")
    w, h = im.size
    ch = w // 4
    top = int(min(max(a.top * h, 0), max(h - ch, 0)))
    crop = im.crop((0, top, w, top + ch)).resize((a.width, a.width // 4), Image.LANCZOS)
    crop.save(a.out, "JPEG", quality=a.quality, optimize=True, progressive=True)
    print(f"saved {a.out} ({os.path.getsize(a.out) // 1024} KB, {crop.size[0]}x{crop.size[1]})")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    g = sub.add_parser("generate")
    g.add_argument("--spec", required=True)
    g.add_argument("--key-file")
    g.add_argument("--out", default="tmp-banners")
    g.add_argument("--scene", help="comma-separated scene ids, default all")
    g.add_argument("--force", action="store_true", help="regenerate even if the file exists")
    g.set_defaults(fn=cmd_generate)

    f = sub.add_parser("finalize")
    f.add_argument("--in", dest="inp", required=True)
    f.add_argument("--top", type=float, default=0.12, help="vertical start of the 4:1 band, as a fraction of the height")
    f.add_argument("--out", required=True)
    f.add_argument("--width", type=int, default=1000)
    f.add_argument("--quality", type=int, default=76)
    f.set_defaults(fn=cmd_finalize)

    a = ap.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
