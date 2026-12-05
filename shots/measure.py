import asyncio, json
from playwright.async_api import async_playwright

WIDTHS = [390, 768, 1280, 1600]

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(args=["--no-sandbox", "--disable-gpu"])
        for w in WIDTHS:
            page = await browser.new_page(viewport={"width": w, "height": 900},
                                          device_scale_factor=1)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            await page.goto("http://localhost:3000", wait_until="networkidle", timeout=60000)
            await page.wait_for_timeout(2500)

            data = await page.evaluate("""() => {
              const de = document.documentElement;
              const vw = de.clientWidth;
              const over = [];
              document.querySelectorAll('body *').forEach(el => {
                const r = el.getBoundingClientRect();
                if (r.width === 0 || r.height === 0) return;
                // ignore elements intentionally full-bleed by transform (marquee band)
                const cs = getComputedStyle(el);
                if (cs.position === 'fixed') return;
                if (r.right > vw + 1.5) {
                  over.push({
                    tag: el.tagName.toLowerCase(),
                    cls: (el.className && el.className.toString ? el.className.toString() : '').slice(0,60),
                    right: Math.round(r.right),
                    left: Math.round(r.left),
                    w: Math.round(r.width)
                  });
                }
              });
              return {
                vw,
                scrollW: de.scrollWidth,
                bodyScrollW: document.body.scrollWidth,
                docH: de.scrollHeight,
                overflowCount: over.length,
                overflow: over.slice(0, 12),
                marqueeRange: (() => {
                  const b = document.querySelector('.band');
                  if (!b) return null;
                  const r = b.getBoundingClientRect();
                  return {left: Math.round(r.left), right: Math.round(r.right)};
                })(),
                heroWords: [...document.querySelectorAll('.hero-line')].map(e => {
                  const r = e.getBoundingClientRect();
                  return {txt: e.textContent.trim(), w: Math.round(r.width), h: Math.round(r.height)};
                }),
                canvas: (() => {
                  const c = document.querySelector('.hero-3d canvas');
                  if (!c) return null;
                  const r = c.getBoundingClientRect();
                  return {w: Math.round(r.width), h: Math.round(r.height)};
                })()
              };
            }""")
            print(f"\n=== {w}px ===")
            print(json.dumps(data, indent=1)[:2000])
            if errors:
                print("PAGE ERRORS:", errors)
            await page.screenshot(path=f"/workspace/shots/w{w}.png", full_page=False)
            await page.close()
        await browser.close()

asyncio.run(main())
