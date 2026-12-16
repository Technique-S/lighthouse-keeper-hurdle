import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--force-color-profile=srgb", "--hide-scrollbars"])
        page = await b.new_page(viewport={"width": 1280, "height": 800}, device_scale_factor=1)
        for name in ("title", "play", "play2", "roundover", "result"):
            await page.goto(f"http://localhost:8099/?shot={name}", wait_until="networkidle")
            await page.wait_for_timeout(900)
            await page.screenshot(path=f"/tmp/shot-{name}.png")
        await b.close()

asyncio.run(main())
print("done")