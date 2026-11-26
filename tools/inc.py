import asyncio, json, sys
from playwright.async_api import async_playwright
LV=int(sys.argv[1]); CH=sys.argv[2]; WORD=sys.argv[3]; TAG=sys.argv[4]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:900])); pg.on('console', lambda m: errs.append(m.text[:900]) if m.type=='error' else None)
        await pg.goto('file:///home/claude/shift/dist/index.html'); await pg.wait_for_timeout(2500)
        await pg.evaluate("([l,c])=>{__SH.play(l,c);__SH.god();const P=__SH.P;const e=__SH.G.enemies.filter(e=>e.kind!=='boss').sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0]; if(e){__SH.aim(e.x,e.y);} __SH.P.meter=100;}", [LV,CH])
        await pg.wait_for_timeout(900)
        await pg.evaluate("()=>{const P=__SH.P;const e=__SH.G.enemies.filter(e=>!e.dead&&e.kind!=='boss').sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0]; if(e){__SH.aim(e.x,e.y);} __SH.P.meter=100;}")
        await pg.keyboard.down('Shift'); await pg.wait_for_timeout(700)
        for ch in WORD:
            await pg.keyboard.press('Key'+ch); await pg.wait_for_timeout(260)
        await pg.screenshot(path=f'shots/{TAG}_a.png')
        st1 = await pg.evaluate("()=>__SH.state()")
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(650)
        await pg.screenshot(path=f'shots/{TAG}_b.png')
        await pg.wait_for_timeout(900)
        await pg.screenshot(path=f'shots/{TAG}_c.png')
        st2 = await pg.evaluate("()=>__SH.state()")
        await pg.keyboard.up('Shift')
        print(TAG, 'inc=',st1['inc'],'mana',st1['mana'],'->',st2['mana'],'kills',st2['kills'],'/',st2['total'],'last',st2['lastWord'],'upper',st2['upper'])
        print('errors:', [e for e in errs if 'GPU stall' not in e][:3])
        await b.close()
asyncio.run(main())
