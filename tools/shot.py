import asyncio, json, sys
from playwright.async_api import async_playwright
JS = sys.argv[1] if len(sys.argv) > 1 else "return __SH.state().state"
SHOT = sys.argv[2] if len(sys.argv) > 2 else None
WAIT = int(sys.argv[3]) if len(sys.argv) > 3 else 600
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:1500])); pg.on('console', lambda m: errs.append(m.text[:1500]) if m.type=='error' else None)
        await pg.goto('file:///home/claude/shift/dist/index.html'); await pg.wait_for_timeout(2500)
        try: print(json.dumps(await pg.evaluate("()=>{"+JS+"}")))
        except Exception as e: print('EVAL ERR', str(e)[:800])
        if SHOT: await pg.wait_for_timeout(WAIT); await pg.screenshot(path=SHOT)
        print('errors:', [e for e in errs if 'GPU stall' not in e][:3])
        await b.close()
asyncio.run(main())
