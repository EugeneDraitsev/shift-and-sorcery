# casts every spell in the Conjurer's book (and a few words that are not spells, which must not cast); prints kills and any exception
import asyncio, json, sys
from playwright.async_api import async_playwright
JS = r"""
const out = {}, P = __SH.P, G = __SH.G;
const words = __SH.BOOK.map(s => s.w).concat(['FIX', 'MUD', 'DAWS', 'WRSTLNQ', 'EEEEEEEEEE']);
for (const w of words) {
  const c = 'c';
  try {
    __SH.play(LV, c); __SH.god(); __SH.sim(0.3);
    const e = G.enemies.filter(e => !e.dead).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
    P.meter = 100; const ok = __SH.spell(w, e ? e.x : P.x + 4, e ? e.y : P.y);
    __SH.sim(3.2);
    const s = __SH.state();
    out[w] = [ok ? 'cast' : 'NOCAST', 'k' + s.kills, 'm' + s.mana, s.alive ? '' : 'DEAD', (__SH.bookNow().find(s => s.w === w) || {}).fx || 'not a spell'].join(' ');
  } catch (err) { out[w] = 'EXC ' + err.message + ' ' + (err.stack || '').split('\n')[1]; }
}
return out;
"""
async def main():
    lv = sys.argv[1] if len(sys.argv) > 1 else '5'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':960,'height':540})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:600])); pg.on('console', lambda m: errs.append(m.text[:600]) if m.type=='error' else None)
        await pg.goto('file:///home/claude/shift/dist/index.html'); await pg.wait_for_timeout(2500)
        r = await pg.evaluate("()=>{const LV=%s;%s}" % (lv, JS))
        for k, v in r.items(): print(f'{k:12s} {v}')
        print('errors:', [e for e in errs if 'GPU stall' not in e][:4])
        await b.close()
asyncio.run(main())
