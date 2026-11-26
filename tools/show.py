import asyncio, sys
from playwright.async_api import async_playwright
OUT='/home/claude/shift/shots'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/shift/dist/index.html')
        for _ in range(120):
            if await pg.evaluate("window.__SH?__SH.G.state:''")=='title': break
            await asyncio.sleep(0.25)
        await pg.keyboard.press('Shift'); await asyncio.sleep(0.3)
        await pg.keyboard.press('KeyB'); await asyncio.sleep(0.5)
        await pg.screenshot(path=f'{OUT}/s_issues.png')
        await pg.keyboard.press('Digit1'); await asyncio.sleep(0.6)
        await pg.screenshot(path=f'{OUT}/s_intro.png')
        await pg.keyboard.press('Enter'); await asyncio.sleep(0.3)
        # combat: shotgun into the hallway thugs
        await pg.evaluate(r"""(()=>{const S=__SH;S.god();S.tp(14,9.5);const t=S.G.enemies.filter(e=>!e.dead);for(const e of t.slice(0,4)){e.x=17+Math.random()*3;e.y=8.6+Math.random()*1.8;e.state='idle';}S.lock(19,9.5);S.sim(0.1);S.IN.fireP=true;S.sim(0.12);})()""")
        await asyncio.sleep(0.25)
        await pg.screenshot(path=f'{OUT}/s_blam.png')
        await pg.evaluate(r"""(()=>{const S=__SH;S.sim(1.2);})()""")
        await asyncio.sleep(0.2)
        await pg.screenshot(path=f'{OUT}/s_after.png')
        # shift mid-wave
        await pg.evaluate(r"""(()=>{const S=__SH;S.P.meter=100;S.IN.shift=true;S.IN.sk.add('ShiftLeft');S.sim(0.16);})()""")
        await pg.screenshot(path=f'{OUT}/s_wave.png')
        await pg.evaluate(r"""(()=>{const S=__SH;S.sim(0.5);const e=S.G.enemies.find(e=>!e.dead);if(e){S.lock(e.x,e.y);} S.IN.fireP=true;S.sim(0.08);})()""")
        await asyncio.sleep(0.1)
        await pg.screenshot(path=f'{OUT}/s_pound.png')
        await pg.evaluate("__SH.IN.shift=false;__SH.IN.sk.clear();__SH.G.god=false;")
        # death screen
        await pg.evaluate(r"""(()=>{const S=__SH;const e=S.G.enemies.find(e=>!e.dead);if(e){S.tp(e.x-1.3,e.y);e.ang=Math.PI;e.state='chase';e.cd=0;} S.sim(1.6);})()""")
        await asyncio.sleep(0.6)
        await pg.screenshot(path=f'{OUT}/s_dead.png')
        # results
        await pg.keyboard.press('KeyR'); await asyncio.sleep(0.3)
        await pg.evaluate(r"""(()=>{const S=__SH;S.god();S.killAll();S.sim(1.5);S.tp(1.5,1.5);S.sim(0.2);})()""")
        await asyncio.sleep(0.6)
        await pg.screenshot(path=f'{OUT}/s_results.png')
        print('errors:', errs[:5])
        await b.close()
asyncio.run(main())
