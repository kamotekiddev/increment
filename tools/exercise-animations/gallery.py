import pathlib, json
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
from build import lottie_lib
lib = lottie_lib().read_text()
slugs = sorted(p.stem for p in pathlib.Path('out').glob('*.json'))
tiles, errors = [], {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for slug in slugs:
        d = json.loads(pathlib.Path(f'out/{slug}.json').read_text())
        kind_turn = 76 if d["layers"][0]["tm"]["k"][2]["t"] == 72 else 64
        pg = b.new_page(viewport={'width': 640, 'height': 240})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        data = json.dumps(d)
        pg.set_content(f"<body style='margin:0'><div id=a0 style='width:320px;height:240px;float:left'></div><div id=a1 style='width:320px;height:240px;float:left'></div><script>{lib}</script><script>const D={data};"
                       f"lottie.loadAnimation({{container:a0,renderer:'svg',loop:false,autoplay:false,animationData:D}}).goToAndStop(0,true);"
                       f"lottie.loadAnimation({{container:a1,renderer:'svg',loop:false,autoplay:false,animationData:D}}).goToAndStop({kind_turn},true);</script></body>")
        n = pg.evaluate("document.querySelectorAll('path').length")
        if errs or n < 5: errors[slug] = (errs, n)
        pg.screenshot(path='/tmp/t.png')
        im = Image.open('/tmp/t.png').convert('RGB').resize((320, 120))
        ImageDraw.Draw(im).text((3, 2), slug[:48], fill='#C62828')
        tiles.append(im); pg.close()
    b.close()
print('errors:', errors)
cols, per = 4, 48
for k in range(0, len(tiles), per):
    chunk = tiles[k:k + per]
    rows = (len(chunk) + cols - 1) // cols
    g = Image.new('RGB', (cols * 320, rows * 120), 'white')
    for i, im in enumerate(chunk):
        g.paste(im, ((i % cols) * 320, (i // cols) * 120))
    g.save(f'sheets/gallery_{k // per}.png')
    print(f'sheets/gallery_{k // per}.png')
