#!/usr/bin/env python3
"""Headless smoke test: boots the game, walks menus, loads every level, screenshots."""
import asyncio, sys, json, os
from playwright.async_api import async_playwright

URL = 'file:///home/claude/shift/dist/index.html'
OUT = '/home/claude/shift/shots'
os.makedirs(OUT, exist_ok=True)

async def main():
    levels = [int(x) for x in sys.argv[1].split(',')] if len(sys.argv) > 1 and sys.argv[1] != 'all' else list(range(10))
    char = sys.argv[2] if len(sys.argv) > 2 else 'a'
    menus = '--menus' in sys.argv
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        logs = []
        pg.on('console', lambda m: logs.append(f'[{m.type}] {m.text}'))
        pg.on('pageerror', lambda e: logs.append(f'[pageerror] {e}'))
        await pg.goto(URL)
        for _ in range(120):
            st = await pg.evaluate("window.__SH ? window.__SH.G.state : 'none'")
            if st == 'title': break
            await asyncio.sleep(0.25)
        print('state after boot:', st)
        if menus:
            await asyncio.sleep(1.0)
            await pg.screenshot(path=f'{OUT}/m_title.png')
            await pg.keyboard.press('Shift')
            await asyncio.sleep(0.6)
            await pg.screenshot(path=f'{OUT}/m_select.png')
            await pg.keyboard.press('KeyA')
            await asyncio.sleep(0.6)
            await pg.screenshot(path=f'{OUT}/m_issues.png')
            await pg.keyboard.press('Enter')
            await asyncio.sleep(0.8)
            await pg.screenshot(path=f'{OUT}/m_intro.png')
        for i in levels:
            await pg.evaluate(f"__SH.play({i}, '{char}'); __SH.god(true);")
            await asyncio.sleep(1.2)
            await pg.screenshot(path=f'{OUT}/l{i+1}_a.png')
            # aim toward nearest enemy and attack, then hold shift
            await pg.evaluate("""(()=>{const S=__SH,P=S.P;let best=null,bd=1e9;for(const e of S.G.enemies){if(e.dead)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;best=e;}}
              if(best){S.aim(best.x,best.y);} S.IN.r=true; })()""")
            await asyncio.sleep(0.5)
            await pg.evaluate("__SH.fire()")
            await asyncio.sleep(0.4)
            await pg.evaluate("__SH.IN.shift=true; __SH.IN.sk.add('ShiftLeft');")
            await asyncio.sleep(0.9)
            await pg.screenshot(path=f'{OUT}/l{i+1}_shift.png')
            await pg.evaluate("__SH.fire()")
            await asyncio.sleep(0.4)
            await pg.evaluate("__SH.IN.shift=false; __SH.IN.sk.clear(); __SH.IN.r=false;")
            await asyncio.sleep(0.6)
            info = await pg.evaluate("""(()=>{const G=__SH.G;return {state:G.state, alive:__SH.P.alive, enemies:G.enemies.filter(e=>!e.dead).length, total:G.total, parts:G.parts.length, fx:G.fxs.length, score:G.score}})()""")
            print(f'L{i+1}', json.dumps(info))
            await pg.screenshot(path=f'{OUT}/l{i+1}_b.png')
        fps = await pg.evaluate("""new Promise(r=>{let n=0;const t0=performance.now();function f(){n++;if(performance.now()-t0<2000)requestAnimationFrame(f);else r(n/2);}requestAnimationFrame(f);})""")
        print('fps (swiftshader):', fps)
        await b.close()
    print('\n'.join(logs[:60]) if logs else 'no console output')

asyncio.run(main())
