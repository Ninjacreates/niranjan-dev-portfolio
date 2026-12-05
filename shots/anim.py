import asyncio, io
from PIL import Image, ImageChops
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--no-sandbox", "--disable-gpu"])
        page = await b.new_page(viewport={"width": 1280, "height": 900})
        await page.goto("http://localhost:3000", wait_until="networkidle", timeout=60000)
        await page.wait_for_timeout(3000)

        box = await page.evaluate("""() => {
          const c = document.querySelector('.hero-3d canvas');
          if (!c) return null;
          const r = c.getBoundingClientRect();
          return {x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height)};
        }""")
        print("canvas box:", box)
        if not box:
            print("NO CANVAS"); await b.close(); return

        clip = {"x": box["x"], "y": box["y"], "width": box["w"], "height": box["h"]}
        a = await page.screenshot(clip=clip)
        await page.wait_for_timeout(1500)
        c = await page.screenshot(clip=clip)

        ia, ic = Image.open(io.BytesIO(a)).convert("RGB"), Image.open(io.BytesIO(c)).convert("RGB")
        diff = ImageChops.difference(ia, ic)
        bbox = diff.getbbox()
        # mean absolute difference
        hist = diff.histogram()
        total = sum(i * v for i, v in enumerate(hist[:256])) / (ia.width * ia.height)
        print("diff bbox:", bbox)
        print("mean abs diff (0-255):", round(total, 3))
        print("ANIMATING:", "YES" if total > 0.4 else "NO / static")

        # Check the visibility guard is wired: frameloop should flip when hidden
        state = await page.evaluate("""() => ({
          hidden: document.hidden,
          hasCanvas: !!document.querySelector('.hero-3d canvas'),
          dpr: window.devicePixelRatio
        })""")
        print("state:", state)

        # Emulate a hidden tab via CDP and confirm the render loop stops
        cdp = await page.context.new_cdp_session(page)
        await cdp.send("Emulation.setPageScaleFactor", {"pageScaleFactor": 1})
        await page.evaluate("""() => {
          Object.defineProperty(document, 'hidden', {value: true, configurable: true});
          document.dispatchEvent(new Event('visibilitychange'));
        }""")
        await page.wait_for_timeout(400)
        d = await page.screenshot(clip=clip)
        await page.wait_for_timeout(1200)
        e = await page.screenshot(clip=clip)
        id_, ie = Image.open(io.BytesIO(d)).convert("RGB"), Image.open(io.BytesIO(e)).convert("RGB")
        diff2 = ImageChops.difference(id_, ie)
        h2 = diff2.histogram()
        total2 = sum(i * v for i, v in enumerate(h2[:256])) / (id_.width * id_.height)
        print("hidden-tab mean abs diff:", round(total2, 3))
        print("PAUSED WHEN HIDDEN:", "YES" if total2 < 0.05 else "NO")

        await b.close()

asyncio.run(main())
