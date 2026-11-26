#!/usr/bin/env python3
import asyncio, json, sys
from playwright.async_api import async_playwright
URL='file:///home/claude/shift/dist/index.html'
JS_HELPERS = r"""
window.T = {
  near(kind){const S=__SH;let b=null,bd=1e9;for(const e of S.G.enemies){if(e.dead||(kind&&e.kind!==kind))continue;const d=Math.hypot(e.x-S.P.x,e.y-S.P.y);if(d<bd){bd=d;b=e;}}return b;},
  freeze(){for(const e of __SH.G.enemies){e._spd=e.spd;e.spd=0;}},
};
"""
SCEN = {
 'slash_kill': r"""__SH.play(0,'a');__SH.god();const e=T.near('thug');e.state='idle';e.pat='idle';__SH.tp(e.x-1.0,e.y);__SH.sim(0.05);__SH.lock(e.x,e.y);__SH.sim(0.05);__SH.IN.fireP=true;__SH.IN.fire=true;__SH.sim(0.3);__SH.IN.fire=false;return {dead:e.dead, kills:__SH.G.kills, score:__SH.G.score};""",
 'thug_kills_player': r"""__SH.play(0,'a');__SH.G.god=false;const e=T.near('thug');__SH.tp(e.x-1.6,e.y);e.ang=Math.PI;__SH.sim(3);return {alive:__SH.P.alive, state:__SH.G.state, estate:e.state};""",
 'dead_then_R': r"""__SH.play(0,'a');__SH.G.god=false;const e=T.near('thug');__SH.tp(e.x-1.6,e.y);e.ang=Math.PI;__SH.sim(3);const s1=__SH.G.state;document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));return {s1, s2:__SH.G.state, alive:__SH.P.alive};""",
 'door_swing': r"""__SH.play(0,'a');__SH.god();const d=__SH.G.doors[0];const horiz=d.base===0;__SH.tp(horiz?d.hx+0.5:d.hx-1.5, horiz?d.hy-1.5:d.hy+0.5);__SH.IN[horiz?'d':'r']=true;__SH.sim(0.6);__SH.IN.d=__SH.IN.r=false;return {base:d.base, ang:d.ang, moved:Math.abs(d.ang-d.base)>0.3};""",
 'door_slam_stun': r"""__SH.play(0,'a');__SH.god();const d=__SH.G.doors.find(d=>d.base!==0);const e=T.near('thug');e.x=d.hx+1.0;e.y=d.hy+0.55;e.state='idle';e.pat='idle';e.spd=0;__SH.tp(d.hx-2.2,d.hy+0.5);__SH.IN.r=true;__SH.sim(0.7);__SH.IN.r=false;return {estate:e.state, stun:e.stun, ang:d.ang};""",
 'b_shotgun': r"""__SH.play(1,'b');__SH.god();const e=T.near('gunner');e.state='idle';e.pat='idle';__SH.tp(e.x-2.5,e.y);__SH.sim(0.05);__SH.lock(e.x,e.y);__SH.sim(0.05);__SH.IN.fireP=true;__SH.sim(0.4);return {dead:e.dead,bul:__SH.G.bullets.length};""",
 'B_pound': r"""__SH.play(0,'b');__SH.god();const e=T.near('thug');e.state='idle';e.pat='idle';__SH.tp(e.x-1.5,e.y+0.2);__SH.sim(0.05);__SH.P.meter=100;__SH.capital(99);__SH.sim(0.2);const up=__SH.P.upper;__SH.IN.fireP=true;__SH.sim(0.3);__SH.capital(0);__SH.sim(0.1);return {up,dead:e.dead};""",
 'B_wall_smash': r"""__SH.play(0,'b');__SH.god();__SH.tp(7.4,3.5);__SH.P.meter=100;__SH.capital(99);__SH.sim(0.2);__SH.IN.r=true;__SH.sim(0.8);__SH.IN.r=false;__SH.capital(0);__SH.sim(0.1);return {tile8_2:__SH.WD.t[2*__SH.WD.w+8], px:__SH.P.x};""",
 'A_dash': r"""__SH.play(0,'a');__SH.god();const e=T.near('thug');e.state='idle';e.pat='idle';e.spd=0;__SH.tp(e.x-4,e.y);__SH.sim(0.05);__SH.P.meter=100;__SH.capital(99);__SH.sim(0.1);__SH.lock(e.x+1,e.y);__SH.sim(0.02);const x0=__SH.P.x;__SH.IN.fireP=true;__SH.sim(0.4);__SH.capital(0);__SH.sim(0.05);return {dead:e.dead,moved:__SH.P.x-x0,ts:__SH.G.ts};""",
 'c_boom': r"""__SH.play(0,'c');__SH.god();const e=T.near('thug');e.state='idle';e.pat='idle';e.spd=0;__SH.tp(e.x-3.5,e.y);__SH.sim(0.05);__SH.lock(e.x,e.y);__SH.sim(0.02);__SH.IN.fireP=true;__SH.sim(0.25);const out=!!__SH.P.boom;__SH.sim(1.6);return {dead:e.dead,out,back:!__SH.P.boom};""",
 'C_inhale_spit': r"""__SH.play(1,'c');__SH.god();const e=T.near('gunner');__SH.tp(e.x-5,e.y);e.ang=Math.PI;e.state='chase';e.seeP=true;e.cd=0;__SH.sim(0.05);__SH.lock(e.x,e.y);__SH.P.meter=100;__SH.G.capsOn=true;let m=0;for(let i=0;i<30;i++){__SH.lock(e.x,e.y);__SH.sim(0.1);m=Math.max(m,__SH.P.mouth);__SH.P.meter=100;}__SH.G.capsOn=false;__SH.sim(0.6);return {mouthMax:m, dead:e.dead, alive:__SH.P.alive};""",
 'conveyor_shift': r"""__SH.play(3,'b');__SH.god();const e=__SH.G.enemies.find(e=>e.kind==='split'&&e.y<6&&e.x<22);e.state='idle';e.pat='idle';e.spd=0;__SH.tp(12,9.5);__SH.sim(0.05);const x0=e.x;__SH.sim(0.5);const x1=e.x;__SH.P.meter=100;__SH.capital(99);__SH.sim(0.6);const x2=e.x;for(let i=0;i<10;i++){__SH.P.meter=100;__SH.sim(0.5);}__SH.capital(0);return {x0,x1,x2,dead:e.dead,gone:e.gone,kills:__SH.G.kills};""",
 'phase_squish': r"""__SH.play(4,'a');__SH.god();const e=__SH.G.enemies.find(e=>e.kind==='shield'&&Math.abs(e.x-20.5)<1&&Math.abs(e.y-4.5)<1);e.spd=0;__SH.tp(12,8);__SH.sim(0.05);__SH.P.meter=100;__SH.capital(99);__SH.sim(0.6);__SH.capital(0);__SH.sim(0.2);return {dead:e.dead,squish:!!e.squish};""",
 'phase_gate': r"""__SH.play(4,'a');__SH.god();__SH.tp(14.2,11.5);__SH.IN.r=true;__SH.sim(0.5);const xLow=__SH.P.x;__SH.P.meter=100;__SH.capital(99);__SH.sim(0.6);const xUp=__SH.P.x;__SH.IN.r=false;__SH.capital(0);return {xLow,xUp};""",
 'barrel_chain': r"""__SH.play(5,'a');__SH.god();const n0=__SH.G.barrels.filter(b=>b.alive).length;const b=__SH.G.barrels.find(b=>Math.abs(b.x-6.5)<0.1&&Math.abs(b.y-3.5)<0.1);__SH.tp(b.x-1.2,b.y);__SH.sim(0.05);__SH.lock(b.x,b.y);__SH.sim(0.02);__SH.IN.fireP=true;__SH.sim(1.0);return {n0,n1:__SH.G.barrels.filter(b=>b.alive).length, alive:__SH.P.alive, kills:__SH.G.kills};""",
 'time_mech': r"""__SH.play(6,'a');__SH.god();__SH.sim(0.5);const still=__SH.G.ts;__SH.IN.d=true;__SH.sim(0.5);const moving=__SH.G.ts;__SH.IN.d=false;return {still,moving};""",
 'heavy_crack': r"""__SH.play(7,'a');__SH.god();const e=__SH.G.enemies.find(e=>e.kind==='heavy'&&Math.abs(e.x-18.5)<1);const t0=__SH.WD.t[Math.floor(e.y)*__SH.WD.w+Math.floor(e.x)];__SH.tp(18.5,9.5);e.state='chase';e.lastSeen=0;__SH.sim(0.3);__SH.sim(1.5);return {t0, dead:e.dead, gone:e.gone, fall:e.fall};""",
 'player_crack': r"""__SH.play(7,'a');__SH.god();__SH.tp(16.5,5.5);__SH.sim(1.2);return {tile:__SH.WD.t[5*__SH.WD.w+16], alive:__SH.P.alive};""",
 'ghost_reveal': r"""__SH.play(8,'a');__SH.god();const e=T.near('ghost');__SH.tp(e.x-1.2,e.y);e.spd=0;__SH.sim(0.05);const v0=e.vis;__SH.lock(e.x,e.y);__SH.IN.fireP=true;__SH.sim(0.2);const d0=e.dead;__SH.P.meter=100;__SH.capital(99);__SH.sim(0.3);const v1=e.vis;__SH.lock(e.x,e.y);__SH.IN.fireP=true;__SH.sim(0.4);__SH.capital(0);return {v0,d0,v1,dead:e.dead};""",
 'boss_flow': r"""__SH.play(9,'a');__SH.god();const b=__SH.G.boss;__SH.sim(3);const st=b.state;let caps=false;for(let i=0;i<20;i++){__SH.sim(0.5);if(__SH.G.capsOn){caps=true;break;}}
   __SH.tp(b.x-2.6,b.y);__SH.lock(b.x,b.y);const hp0=b.hp;
   __SH.IN.shift=true; __SH.IN.sk.add('ShiftLeft'); __SH.sim(0.3); const upHoldingShiftUnderCaps=__SH.P.upper; __SH.lock(b.x,b.y); __SH.IN.fireP=true; __SH.sim(0.3); const hpLowerUnderCaps=b.hp; __SH.IN.shift=false; __SH.IN.sk.clear(); __SH.sim(0.3); const upUnderCaps=__SH.P.upper; __SH.lock(b.x,b.y); __SH.IN.fireP=true; __SH.sim(0.15); const hpUpperUnderCaps=b.hp; b.hp=0.5; __SH.G.capsOn=false; __SH.sim(0.1); __SH.tp(b.x-2.6,b.y); __SH.lock(b.x,b.y); __SH.P.upper=false; __SH.IN.fireP=true; __SH.sim(0.2); const dying=b.state; __SH.sim(6); return {st, caps, hp0, upHoldingShiftUnderCaps, hpLowerUnderCaps, upUnderCaps, hpUpperUnderCaps, dying, state:__SH.G.state};""",
 'clear_exit': r"""__SH.play(0,'a');__SH.god();__SH.killAll();__SH.sim(1.5);const cl=__SH.G.cleared;__SH.tp(1.5,1.5);__SH.sim(0.3);return {cl,state:__SH.G.state};""",
}
async def main():
    names = sys.argv[1].split(',') if len(sys.argv)>1 else list(SCEN)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':960,'height':540})
        logs=[]; pg.on('console', lambda m: logs.append(f'[{m.type}] {m.text}') if m.type in ('error',) else None); pg.on('pageerror', lambda e: logs.append(f'[pageerror] {e}'))
        await pg.goto(URL)
        for _ in range(120):
            if await pg.evaluate("window.__SH?__SH.G.state:''")=='title': break
            await asyncio.sleep(0.25)
        await pg.evaluate(JS_HELPERS)
        for n in names:
            try:
                r = await pg.evaluate("(()=>{"+SCEN[n]+"})()")
            except Exception as ex:
                r = 'ERR '+str(ex)[:300]
            print(f'{n:18s}', json.dumps(r))
        await b.close()
    print('\n'.join(logs[:20]) if logs else 'no errors')
asyncio.run(main())
