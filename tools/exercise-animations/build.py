"""python3 build.py [module ...] -- bake exercises, then render a contact sheet per module.
Options: --only slug1,slug2  --no-sheet"""
import sys, json, os, importlib, pathlib, time
from multiprocessing import Pool
import setups
from bake import bake

ROOT = pathlib.Path(__file__).parent
OUT = ROOT / "out"
SHEETS = ROOT / "sheets"
OUT.mkdir(exist_ok=True); SHEETS.mkdir(exist_ok=True)

def bake_one(args):
    mod, slug = args
    importlib.import_module(mod)
    fn, kind = setups.REG[slug]
    t0 = time.time()
    data = bake(fn, kind, slug)
    p = OUT / f"{slug}.json"
    p.write_text(json.dumps(data, separators=(",", ":")))
    return slug, kind, p.stat().st_size, time.time() - t0

def lottie_lib():
    """lottie-web's SVG player from the nearest node_modules (npm i lottie-web)."""
    for d in [ROOT, *ROOT.parents]:
        p = d / "node_modules/lottie-web/build/player/lottie_svg.min.js"
        if p.exists():
            return p
    raise SystemExit("lottie-web not found: run npm i lottie-web")

def sheet(rows, name):
    from playwright.sync_api import sync_playwright
    from PIL import Image, ImageDraw
    lib = lottie_lib().read_text()
    tiles = []
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for slug, kind in rows:
            pg = b.new_page(viewport={"width": 320 * 4, "height": 240})
            data = (OUT / f"{slug}.json").read_text()
            fr = [0, 42, 76, 100] if kind == "ecc" else [0, 36, 64, 100]
            divs = "".join(f"<div id=a{i} style='width:320px;height:240px;float:left'></div>" for i in range(4))
            js = "".join(f"lottie.loadAnimation({{container:a{i},renderer:'svg',loop:false,autoplay:false,animationData:D}}).goToAndStop({f},true);" for i, f in enumerate(fr))
            pg.set_content(f"<body style='margin:0;background:#fff'>{divs}<script>{lib}</script><script>const D={data};{js}</script></body>")
            path = SHEETS / f"_{slug}.png"
            pg.screenshot(path=str(path))
            im = Image.open(path).convert("RGB")
            ImageDraw.Draw(im).text((6, 4), slug, fill="#C62828")
            tiles.append(im)
            pg.close()
        b.close()
    W_, H_ = 320 * 4, 240
    out = Image.new("RGB", (W_, H_ * len(tiles)), "white")
    for i, im in enumerate(tiles):
        out.paste(im, (0, i * H_))
    out = out.resize((W_ * 3 // 4, H_ * len(tiles) * 3 // 4))
    out.save(SHEETS / f"{name}.png")
    for slug, _ in rows:
        (SHEETS / f"_{slug}.png").unlink()
    return SHEETS / f"{name}.png"

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    only = None
    for a in sys.argv[1:]:
        if a.startswith("--only="):
            only = set(a.split("=", 1)[1].split(","))
    for mod in args:
        before = set(setups.REG)
        importlib.import_module(mod)
        slugs = [s for s in setups.REG if setups.REG[s][0].__module__ == mod and (only is None or s in only)]
        with Pool(2) as pool:
            res = pool.map(bake_one, [(mod, s) for s in slugs])
        for slug, kind, size, dt in res:
            print(f"{slug:55s} {kind}  {size // 1024:4d} KB  {dt:4.1f}s")
        if "--no-sheet" not in sys.argv:
            # split into sheets of 8 rows
            rows = [(s, k) for s, k, _, _ in res]
            for i in range(0, len(rows), 8):
                print(sheet(rows[i:i + 8], f"{mod}_{i // 8}"))
