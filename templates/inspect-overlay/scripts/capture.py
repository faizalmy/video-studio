# Captures for the inspect video, from any page: the subject (the element matching --stage) screenshotted at 4x with
# --margin css px of page round it, dark and light, plus every tour layer's measured overlay geometry, written to
# <video>/public/cap/inspect.json. Every number is read from the running page (computed style and boxes), never typed.
#
#   python3 scripts/capture.py --url http://localhost:3000/card --stage '[data-stage]' \
#     --target 'Panel=[data-slot=panel]' --target 'Header=[data-slot=panel] > header' \
#     --target 'List=[data-slot=list]' --target 'Row=[data-slot=list] > :first-child' \
#     [--light-url 'http://localhost:3000/card?theme=light'] [--light-bg '#f7f7f6'] [--margin 60] [--width 1280]
#
# Targets are CSS selectors inside the stage, in tour order (outer to inner). The page should show the subject clean
# (no dev badges: hide them with --css). Needs: pip install playwright && playwright install chromium.
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', required=True, help='page showing the subject in its dark (or only) theme')
ap.add_argument('--light-url', help='the same subject in its light theme, for the end flip (default: --url)')
ap.add_argument('--stage', default='[data-stage]', help='selector of the element that wraps the subject')
ap.add_argument('--target', action='append', required=True, metavar='NAME=SELECTOR', help='a tour stop: tag name and selector inside the stage; repeat in order')
ap.add_argument('--video', default='.', help='the Remotion project; writes its public/cap/')
ap.add_argument('--width', type=int, default=1280, help='viewport width in css px')
ap.add_argument('--height', type=int, default=1000, help='viewport height in css px')
ap.add_argument('--light-bg', help='the light canvas look: page colour painted round the light capture, e.g. "#f7f7f6" (the video then stays light; measured on the light page)')
ap.add_argument('--margin', type=int, default=60, help='css px of page round the subject, so labels outside it sit on real background')
ap.add_argument('--css', default='', help='extra CSS injected before capture, e.g. to hide a dev badge')
ap.add_argument('--channel', default=None, help='browser channel, e.g. "chrome" to use the system Chrome')
a = ap.parse_args()
M, OUT = a.margin, Path(a.video) / 'public/cap'
OUT.mkdir(parents=True, exist_ok=True)
TARGETS = [t.split('=', 1) for t in a.target]

# The measurement: one layer's box, padding, children, the space between them, each child's offset from the content
# edge, and whether it fills or hugs. Boxes are relative to the stage.
MEASURE = r"""
([stageSel, targets]) => {
  const stage = document.querySelector(stageSel);
  const s = stage.getBoundingClientRect();
  const r0 = (v) => Math.round(v * 10) / 10;
  const px = (v) => parseFloat(v) || 0;
  const rect = (e) => { const b = e.getBoundingClientRect(); return { x: b.left - s.left, y: b.top - s.top, w: b.width, h: b.height }; };
  const inspect = (el) => {
    const c = getComputedStyle(el);
    const box = rect(el);
    const pad = { t: px(c.paddingTop), r: px(c.paddingRight), b: px(c.paddingBottom), l: px(c.paddingLeft) };
    const kids = [...el.children].filter((k) => getComputedStyle(k).display !== 'none' && k.getBoundingClientRect().height > 0);
    const children = kids.map((k) => ({ ...rect(k), radius: getComputedStyle(k).borderRadius }));
    const vertical = c.display.includes('flex') ? c.flexDirection.startsWith('column') : true;
    // the space between consecutive children, measured, not read off `gap`: margins and borders count too
    const gaps = children.slice(1).map((b, i) => {
      const p = children[i];
      return vertical
        ? { x: box.x + pad.l, y: p.y + p.h, w: box.w - pad.l - pad.r, h: b.y - (p.y + p.h), value: r0(b.y - (p.y + p.h)) }
        : { x: p.x + p.w, y: box.y + pad.t, w: b.x - (p.x + p.w), h: box.h - pad.t - pad.b, value: r0(b.x - (p.x + p.w)) };
    });
    // offsets from the content edge, inside the left border, on a vertical stack of 2+ only
    const edge = box.x + el.clientLeft + pad.l;
    const offsets = !vertical || children.length < 2 ? [] : children.map((k) => ({ y: k.y + Math.min(10, k.h / 2), value: r0(k.x - edge) }));
    const parent = el.parentElement, pc = getComputedStyle(parent);
    const room = parent.clientWidth - px(pc.paddingLeft) - px(pc.paddingRight);
    // Fill: spans its parent's content box, stretches across a grid track, or grows along a flex row
    const fills = Math.abs(room - box.w) < 1 || (pc.display.includes('grid') && !/start|end|center/.test(c.justifySelf)) || (pc.display.includes('flex') && pc.flexDirection.startsWith('row') && px(c.flexGrow) > 0);
    return { box, pad, children, gaps, offsets, vertical, border: el.clientLeft, sizing: { mode: fills ? 'Fill' : 'Hug', width: Math.round(box.w) } };
  };
  const out = {};
  for (const [name, sel] of targets) {
    const el = stage.querySelector(sel);
    if (!el) throw new Error(`no element for ${name}: ${sel}`);
    out[name.toLowerCase().replace(/[^a-z0-9]+/g, '-')] = { name, ...inspect(el) };
  }
  return { stage: { w: stage.offsetWidth, h: stage.offsetHeight }, targets: out };
}
"""
STAGE = "(sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height } }"
BG = "(sel) => { let e = document.querySelector(sel).parentElement; while (e) { const c = getComputedStyle(e).backgroundColor; if (c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c; e = e.parentElement; } return 'rgb(255, 255, 255)'; }"
PAINT = "([sel, bg]) => { document.querySelector(sel).parentElement.style.background = bg; document.body.style.background = bg; }"


def open_page(b, url, bg=None):
    pg = b.new_page(viewport={'width': a.width, 'height': a.height}, device_scale_factor=4)
    pg.goto(url)
    pg.wait_for_selector(a.stage)
    pg.wait_for_timeout(1200)  # fonts and entrance animations settle
    if a.css:
        pg.add_style_tag(content=a.css)
    if bg:
        pg.evaluate(PAINT, [a.stage, bg])
    return pg


with sync_playwright() as p:
    b = p.chromium.launch(channel=a.channel) if a.channel else p.chromium.launch()
    data = {'margin': M, 'bg': {}, 'look': 'light' if a.light_bg else 'dark'}
    urls = {'dark': a.url, 'light': a.light_url or a.url}
    for theme, url in urls.items():
        pg = open_page(b, url, a.light_bg if theme == 'light' else None)
        r = pg.evaluate(STAGE, a.stage)
        pg.screenshot(path=str(OUT / f'card-{theme}.png'), clip={'x': r['x'] - M, 'y': r['y'] - M, 'width': r['w'] + 2 * M, 'height': r['h'] + 2 * M})
        data['bg'][theme] = pg.evaluate(BG, a.stage)
        if theme == ('light' if a.light_bg else 'dark'):
            data.update(pg.evaluate(MEASURE, [a.stage, TARGETS]))
        pg.close()
    (OUT / 'inspect.json').write_text(json.dumps(data, indent=1))
    print(data['stage'], data['bg'], list(data['targets']))
    b.close()
