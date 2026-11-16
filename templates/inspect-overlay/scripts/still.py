# One still of any page, optionally cropped, for the still pair (zoomed inspect crop + clean card).
#   python3 scripts/still.py "http://localhost:3000/card" out/1-inspect.png 640 760 4.3 80,150,399,475
# Args: url out viewport-w viewport-h device-scale [clip x,y,w,h in css px]. Prints the stage box (STAGE env,
# default [data-stage]) so you can aim the crop. BROWSER_CHANNEL=chrome uses the system Chrome.
import os
import sys
from playwright.sync_api import sync_playwright
url, out, w, h, dpr = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5])
clip = dict(zip(['x', 'y', 'width', 'height'], map(float, sys.argv[6].split(',')))) if len(sys.argv) > 6 else None
stage = os.environ.get('STAGE', '[data-stage]')
with sync_playwright() as p:
    ch = os.environ.get('BROWSER_CHANNEL')
    b = p.chromium.launch(channel=ch) if ch else p.chromium.launch()
    pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=dpr)
    pg.goto(url); pg.wait_for_selector(stage); pg.wait_for_timeout(1200)
    print(pg.evaluate("(s) => JSON.stringify(document.querySelector(s).getBoundingClientRect())", stage))
    pg.screenshot(path=out, clip=clip) if clip else pg.screenshot(path=out)
    b.close()
