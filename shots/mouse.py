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
          const r = c.getBoundingClientRect();
          return {x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height)};
        }""")
        clip = {"x": box["x"], "y": box["y"], "width": box["w"], "height": box["h"]}

        # Park the pointer far left, let it settle, capture
        await page.mouse.move(20, 450)
        await page.wait_for_timeout(1400)
        left = await page.screenshot(clip=clip)

        # Move to far right, let it settle, capture
        await page.mouse.move(1260, 450)
        await page.wait_for_timeout(1400)
        right = await page.screenshot(clip=clip)

        il, ir = Image.open(io.BytesIO(left)).convert("RGB"), Image.open(io.BytesIO(right)).convert("RGB")
        diff = ImageChops.difference(il, ir)
        h = diff.histogram()
        total = sum(i * v for i, v in enumerate(h[:256])) / (il.width * il.height)
        print("pointer-left vs pointer-right mean abs diff:", round(total, 3))
        print("REACTS TO MOUSE:", "YES" if total > 0.5 else "NO")

        # Confirm the pointer handler is actually attached (no console errors)
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        await page.mouse.move(640, 300)
        await page.wait_for_timeout(500)
        print("page errors:", errs)
        await b.close()

asyncio.run(main())
