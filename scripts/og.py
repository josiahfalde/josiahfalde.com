"""Draw public/og.jpg (1200x630 link-preview card) from the site's contour map.
Run: python scripts/og.py   (needs Python Playwright; uses the installed Chrome)"""
import json, pathlib, re
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "src/data/contours.ts").read_text(encoding="utf8")


def paths(name):
    arr = re.search(rf"export const {name}: string\[\] = (\[.*?\]);", src, re.S).group(1)
    return "".join(f'<path d="{d}"/>' for d in json.loads(re.sub(r",\s*\]", "]", arr)))


html = f"""<style>
*{{margin:0}} body{{width:1200px;height:630px;background:#1D3A57;overflow:hidden;position:relative}}
svg{{position:absolute;left:0;top:-212px;width:1200px;height:600px;fill:none;stroke:#B9CFE2;stroke-linejoin:round}}
div{{position:absolute;left:72px;bottom:60px;color:#FAF8F4}}
h1{{font:700 128px/1 'Palatino Linotype',Palatino,Georgia,serif}}
p{{font:400 46px/1.2 'Segoe UI',system-ui,sans-serif;color:#D3DFEA;margin-top:18px}}
</style><svg viewBox="0 0 1200 600"><g opacity=".3" stroke-width="1.1">{paths("MINOR")}</g>
<g opacity=".6" stroke-width="2">{paths("INDEX")}</g></svg>
<div><h1>Josiah Falde</h1><p>Engineer heading into medicine</p></div>"""

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    pg = b.new_page(viewport={"width": 1200, "height": 630})
    pg.set_content(html)
    pg.screenshot(path=str(root / "public/og.jpg"), type="jpeg", quality=88)
    b.close()
