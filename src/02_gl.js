// ===== renderer: WebGL2 Vermis × Oakfrogs 2.5D dithered dungeon & illuminated heraldry =====
const CPTX = 4, CPTY = 3;              // lighting & rune-grid cells per tile
const ATLAS = 2048, GCELL = 96, GCOLS = 21;
// world extras: codes 128.. (slots 95..)
const GL_EXTRA = ['█', '▓', '▒', '░', '♣', '♠', '≈', '•', '·', '¥', '†', '◆', '▲', '▼', '◀', '▶', '×', '°', '⇧'];
const RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
const SYMS = ['♣', '♠', '♥', '♦', '☼', '†', '‡', '¥', '≈', '•', '·', '°', '¤', '×', '÷', '§', '¶', '«', '»', '▲', '▼', '◄', '►', '■', '●', '○', '◆', '▓', '▒', '░', '█', '─', '│', '┌', '┐', '└', '┘', '═', '║', '╔', '╗', '╚', '╝', '⇧', '✦'];
const SLOT = { SOLID: 114, DOT: 115, RING: 116, SOFT: 117 };
// Custom Oakfrogs × Vermis procedural heraldic woodcut silhouettes (slots 284..319)
const HER = {
  CREST_LO: 284, CREST_HI: 285, DAGGER: 286, AXE: 287, MOON: 288, MAW: 289,
  GOBLIN: 290, SKELETON: 291, WATCH: 292, JELLY: 293, JELLYLING: 294,
  KNIGHT: 295, IMP: 296, WOLF: 297, OGRE: 298, WRAITH: 299, CORPSE: 300,
  BOW: 301, ARROW: 302, BOLT: 303, SHIELD: 304, MACE: 305, LANTERN: 306,
  BRAZIER: 307, FLAME: 308, KEG: 309, SUNBURST: 310, ROSETTE: 311, THORN: 312,
  CROWN: 313, SKULL_BOSS: 314, CLOAK_WING: 315, KEY: 316, SHARD: 317, SPLAT: 318
};
const CAMH = 14;
const FONTS = {
  mono: "'JetBrains Mono','DejaVu Sans Mono',Menlo,Consolas,'Segoe UI Symbol',monospace",
  rune: "'Noto Sans Runic','Segoe UI Historic','Segoe UI Symbol',serif",
  goth: "'Blankenburg','EB Garamond',Georgia,serif",
  serif: "'EB Garamond',Georgia,serif"
};
const MET = new Float32Array(441 * 4);
const sMono = ch => { const c = ch.charCodeAt(0); if (c > 32 && c < 127) return c - 32; const i = GL_EXTRA.indexOf(ch); return i >= 0 ? 95 + i : 3; };
const sAct = ch => { const c = ch.charCodeAt(0); if (c > 32 && c < 127) return 120 + c - 32; const i = SYMS.indexOf(ch); if (i >= 0) return 239 + i; const r = RUNES.indexOf(ch); return r >= 0 ? 215 + r : 120 + 3; };
const sSfx = sAct;
const sRune = i => 215 + (((i % 24) + 24) % 24);
const SHIFTMAP = (() => {
  const m = []; for (let c = 32; c < 127; c++) m.push(c);
  const p = "`~1!2@3#4$5%6^7&8*9(0)-_=+[{]}\\|;:'\",<.>/?";
  for (let i = 0; i < p.length; i += 2) m[p.charCodeAt(i) - 32] = p.charCodeAt(i + 1);
  for (let c = 97; c <= 122; c++) m[c - 32] = c - 32;
  return m;
})();

const VS_FULL = `#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.0-1.0,0.0,1.0);}`;

const FS_LIGHT = `#version 300 es
precision highp float;precision highp int;
uniform sampler2D uMap;uniform vec2 uMapSize;uniform vec3 uAmb;uniform int uN;
uniform vec4 uLP[48];uniform vec4 uLC[48];uniform vec4 uLD[48];
out vec4 o;
const vec3 BR=vec3(0.175,0.41,1.0);
const vec2 CPT=vec2(${CPTX}.0,${CPTY}.0);
bool opq(vec2 p){ivec2 t=ivec2(floor(p));if(t.x<0||t.y<0||t.x>=int(uMapSize.x)||t.y>=int(uMapSize.y))return true;return texelFetch(uMap,t,0).a>0.5;}
float shadow(vec2 p,vec2 lp){vec2 d=lp-p;float L=length(d);int n=int(min(L*2.6,44.0));
 for(int i=1;i<44;i++){if(i>=n)break;if(opq(p+d*(float(i)/float(n))))return 0.0;}return 1.0;}
void main(){
 ivec2 ci=ivec2(gl_FragCoord.xy);vec2 p=(vec2(ci)+0.5)/CPT;
 bool self=opq(p);vec3 L=uAmb;
 for(int i=0;i<48;i++){if(i>=uN)break;vec4 lp=uLP[i];vec2 d=lp.xy-p;float dd=length(d);if(dd>lp.z)continue;
  float att=1.0-dd/lp.z;att*=att;vec4 ld=uLD[i];
  if(ld.w>0.5){float ca=dot(-d/max(dd,1e-3),ld.xy);att*=max(smoothstep(ld.z,ld.z+0.07,ca),step(dd,0.7));if(att<=0.0)continue;}
  float s=self?0.62:shadow(p,lp.xy);L+=uLC[i].rgb*exp(-BR*dd*0.075)*1.2*uLC[i].a*att*s;}
 float ao=1.0;
 if(!self){ivec2 t=ivec2(floor(p));
  for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++){if(dx==0&&dy==0)continue;vec2 bm=vec2(t+ivec2(dx,dy));
   if(opq(bm+0.5)){vec2 q=clamp(p,bm,bm+1.0);ao=min(ao,0.48+0.52*smoothstep(0.0,0.82,length(p-q)));}}}
 o=vec4(min(L*0.5,vec3(1.0)),ao);}`;

function FS_WORLD() {
  return `#version 300 es
precision highp float;precision highp int;
uniform vec2 uRes,uCam,uMapSize;uniform float uZoom,uRot,uTime,uBeat,uExit,uPrev;
uniform sampler2D uMap,uLight,uDecal,uFont;
uniform vec3 uPaper,uInk,uFA,uFB,uWall,uWallInk,uAcc,uAcc2,uSh,uVA,uVB,uLampC;
uniform int uStyle,uVoid;uniform vec4 uWave;uniform vec3 uSky;uniform float uAir;
out vec4 o;
// Rayleigh & subterranean mist scattering
const vec3 BR=vec3(0.22,0.36,0.82);
#define CX ${CPTX}
#define CY ${CPTY}
const vec2 CPT=vec2(${CPTX}.0,${CPTY}.0);
const float GC=${GCELL}.0/${ATLAS}.0;
const int SM[95]=int[95](${SHIFTMAP.join(',')});
vec2 rot2(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
float h21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vnoise(p)*0.67+vnoise(p*2.17+vec2(17.3,9.1))*0.33;}
// 4x4 Bayer ordered dither (Vermis mezzotint print aesthetic, zero-array bit-interleave)
float bayer4(vec2 p){
 ivec2 q=ivec2(p)&3;
 int m=(((q.x^q.y)&1)<<3)|((q.y&1)<<2)|((q.x^q.y)&2)|((q.y&2)>>1);
 return (float(m)+0.5)/16.0;
}
int TT(ivec2 t){if(t.x<0||t.y<0||t.x>=int(uMapSize.x)||t.y>=int(uMapSize.y))return 0;return int(texelFetch(uMap,t,0).r*255.0+0.5);}
int slotOf(int c){if(c<128)return c-32;if(c<200)return c-33;return c+15;}
float G(int c,vec2 lc,vec2 gx,vec2 gy){int s=slotOf(c);vec2 base=vec2(float(s%${GCOLS}),float(s/${GCOLS}))*GC;
 vec2 k=vec2(0.66,0.88);vec2 g=vec2(0.5,0.52)+(lc-0.5)*k;return textureGrad(uFont,base+g*GC,gx*k*GC,gy*k*GC).r;}
int SHF(int c){return (c>=32&&c<127)?SM[c-32]:c;}
bool wallish(int t){return t==2||t==0||t==15;}
float luma(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
int rune(float h){return 200+int(h*23.99);}
const float ZT=1.18,ZE=-2.6,CAMH=${CAMH}.0,SFAR=1.5;
float HT(ivec2 t){
 if(t.x<0||t.y<0||t.x>=int(uMapSize.x)||t.y>=int(uMapSize.y))return -99.0;
 vec4 m=texelFetch(uMap,t,0);int k=int(m.r*255.0+0.5);
 if(k==0||k==11)return -99.0;
 if(k==2)return ZT;if(k==3)return 1.02;if(k==5)return 0.44;
 if(k==15)return 0.96*clamp((1.0-m.b)/0.04,0.0,1.0)*clamp(m.b/0.06,0.0,1.0);
 if(k==8||k==9){float s=distance(vec2(t)+0.5,uWave.xy)<uWave.z?uWave.w:uPrev;return ((k==8)==(s<0.5))?0.82:0.0;}
 return 0.0;}

// Vermis stone / brick / plank floor pattern (returns [albedoMix, mortar/groove, moss])
vec3 floorTex(vec2 w,ivec2 ti,float n,float nM){
 if(uStyle==0){ // mossy medieval flagstones + worn hamlet cobbles
  float row=floor(w.y*2.0);float off=h21(vec2(row,3.1))*3.0;
  vec2 b=vec2(w.x*1.35+off,w.y*2.0);vec2 bi=floor(b),bf=fract(b);
  float mort=smoothstep(0.0,0.09,bf.x)*smoothstep(0.0,0.09,1.0-bf.x)*smoothstep(0.0,0.11,bf.y)*smoothstep(0.0,0.11,1.0-bf.y);
  float stone=0.25+0.55*h21(bi)+0.25*n;
  float moss=smoothstep(0.56,0.84,nM)*(1.0-mort*0.55);
  return vec3(stone,mort,moss);
 }
 if(uStyle==1){ // diamond cathedral slate
  vec2 q=fract(w)-0.5;float dm=abs(q.x)+abs(q.y);
  float seam=smoothstep(0.02,0.06,abs(dm-0.46))*smoothstep(0.02,0.06,min(abs(q.x+0.5),abs(q.y+0.5)));
  float chk=mod(float(ti.x+ti.y),2.0);
  return vec3(0.3+0.35*chk+0.25*n,seam,smoothstep(0.68,0.9,n)*0.3);
 }
 if(uStyle==2){ // wet nocturnal cobbles
  vec2 c=w*2.2;c.x+=mod(floor(c.y),2.0)*0.48;vec2 ci=floor(c),cf=fract(c)-0.5;
  float r=length(cf*vec2(1.0,1.15));
  float cob=smoothstep(0.52,0.36,r);
  return vec3(0.2+0.6*h21(ci)+0.2*n,cob,smoothstep(0.58,0.85,nM)*0.55*(1.0-cob*0.6));
 }
 if(uStyle==3){ // riveted dwarven forge plates
  vec2 q=fract(w*0.5);float seam=smoothstep(0.01,0.05,min(min(q.x,1.0-q.x),min(q.y,1.0-q.y)));
  vec2 rv=abs(fract(w)-0.5);float bolt=step(length(rv-vec2(0.36)),0.055);
  return vec3(0.28+0.35*h21(floor(w*0.5))+0.25*n+bolt*0.3,seam,0.0);
 }
 if(uStyle==4){ // arcane sanctum inlaid slabs
  vec2 q=fract(w);float seam=smoothstep(0.01,0.06,min(min(q.x,1.0-q.x),min(q.y,1.0-q.y)));
  float chk=mod(float(ti.x+ti.y),2.0);
  return vec3(0.24+0.26*chk+0.3*n,seam,smoothstep(0.7,0.92,n)*0.25);
 }
 if(uStyle==5||uStyle==7){ // damp cellar brick / mine shale
  float row=floor(w.y*2.4);vec2 b=vec2(w.x*1.5+mod(row,2.0)*0.5,w.y*2.4);
  vec2 bi=floor(b),bf=fract(b);
  float mort=smoothstep(0.0,0.08,min(bf.x,1.0-bf.x))*smoothstep(0.0,0.1,min(bf.y,1.0-bf.y));
  return vec3(0.2+0.55*h21(bi)+0.3*n,mort,smoothstep(0.55,0.83,nM)*0.5);
 }
 if(uStyle==6){ // Temple of Hours bone flagstones
  vec2 b=vec2(w.x*0.8,w.y*1.2);vec2 bi=floor(b),bf=fract(b);
  float mort=smoothstep(0.0,0.06,min(bf.x,1.0-bf.x))*smoothstep(0.0,0.07,min(bf.y,1.0-bf.y));
  return vec3(0.35+0.35*h21(bi)+0.22*n,mort,0.0);
 }
 if(uStyle==8){ // Haunted Scriptorium woven crimson tapestry diamond
  vec2 q=fract(w/2.5)-0.5;float d=abs(q.x)+abs(q.y);
  float trim=smoothstep(0.04,0.0,abs(d-0.36))+smoothstep(0.06,0.0,d)*0.8;
  float weave=0.88+0.12*sin(w.x*28.0)*sin(w.y*28.0);
  return vec3(clamp(0.28+trim*0.65+0.18*n,0.0,1.0),weave,0.0);
 }
 if(uStyle==9){ // Caps Lord giant stone keycap slabs
  vec2 q=fract(w*0.5);float bev=smoothstep(0.04,0.1,min(min(q.x,1.0-q.x),min(q.y,1.0-q.y)));
  return vec3(0.25+0.45*bev+0.2*n,bev,0.0);
 }
 return vec3(0.3+0.3*n,1.0,0.0);
}

int floorGlyph(vec2 w,ivec2 ci,ivec2 ti,ivec2 sb,float h,float h2){
 if(uStyle==4){if(h<0.07)return rune(h2);return 32;}
 if(h<0.045)return rune(h2);
 return 32;
}

void main(){
 vec2 sp=gl_FragCoord.xy-0.5*uRes;sp.y=-sp.y;
 vec2 w0=uCam+rot2(sp,uRot)/uZoom;vec2 rd=w0-uCam;
 vec2 gx=dFdx(w0*CPT),gy=dFdy(w0*CPT);
 // 2.5D heightfield raymarch
 float s0=1.0-ZT/CAMH,s1=1.0-ZE/CAMH;
 vec2 ro=uCam+rd*s0;vec2 dir=rd*(s1-s0);dir=mix(dir,vec2(1e-5),lessThan(abs(dir),vec2(1e-5)));
 ivec2 tp=ivec2(floor(ro));ivec2 stp=ivec2(sign(dir));vec2 tD=1.0/abs(dir);vec2 tM=(vec2(tp)+max(vec2(stp),0.0)-ro)/dir;
 float tIn=0.0,th=1.0,hz=0.0,hT=0.0;int kind=2,face=0;
 for(int i=0;i<14;i++){
  float hh=HT(tp);float zIn=mix(ZT,ZE,tIn);float tOut=min(min(tM.x,tM.y),1.0);float zOut=mix(ZT,ZE,tOut);
  if(zIn<=hh+1e-4){th=tIn;hz=zIn;hT=hh;kind=(i==0)?0:1;break;}
  if(zOut<=hh){th=(ZT-hh)/(ZT-ZE);hz=hh;hT=hh;kind=0;break;}
  if(tOut>=1.0)break;
  tIn=tOut;if(tM.x<tM.y){tp.x+=stp.x;tM.x+=tD.x;face=1;}else{tp.y+=stp.y;tM.y+=tD.y;face=2;}
 }
 bool pitHole=kind==2&&TT(tp)==11;
 float ps=kind==2?SFAR:(1.0-hz/CAMH);
 vec2 w=kind==2?uCam+rd*SFAR:ro+dir*th;gx*=ps;gy*=ps;
 vec2 cf=w*CPT;vec2 cell=floor(cf);vec2 lc=cf-cell;
 ivec2 ci=ivec2(cell);ivec2 ti=ivec2(floor(cell/CPT));
 if(kind==0){ti=tp;ci=clamp(ci,ti*ivec2(CX,CY),ti*ivec2(CX,CY)+ivec2(CX-1,CY-1));}
 ivec2 sb=ci-ti*ivec2(CX,CY);
 vec2 cc=kind==1?w:(cell+0.5)/CPT;
 bool inMap=kind!=2&&ti.x>=0&&ti.y>=0&&ti.x<int(uMapSize.x)&&ti.y<int(uMapSize.y);
 int t=kind==2?0:TT(ti);vec4 M=inMap?texelFetch(uMap,ti,0):vec4(0);int par=int(M.g*255.0+0.5);float st=M.b;
 bool xf=face==1;vec2 nrm=xf?vec2(-float(stp.x),0.0):vec2(0.0,-float(stp.y));
 // Smooth radial lighting sample + AO
 vec2 lpos=kind==1?(w+nrm*0.14):w;
 vec2 luv=clamp(lpos/uMapSize,vec2(0.5)/(uMapSize*CPT),1.0-vec2(0.5)/(uMapSize*CPT));
 vec4 L=inMap?texture(uLight,luv):vec4(0.0,0.0,0.0,1.0);
 vec3 lt=L.rgb*2.2*L.a;
 float lum=luma(lt);
 // Vermis 4x4 ordered Bayer stipple on shadow/torchlight falloff!
 float bd=bayer4(gl_FragCoord.xy*0.5);
 float band=floor(lum*4.5+bd)/4.5;
 float ditherLum=clamp(band*0.72+lum*0.28,0.0,1.85);
 vec3 dlt=lt*(ditherLum/max(lum,0.001));
 vec4 dc=(inMap&&kind==0)?texelFetch(uDecal,ci,0):vec4(0);
 float h=h21(cell),h2=h21(cell+31.7),h3=h21(cell*1.7+5.1);
 float nW=vnoise(w*2.6),nM=vnoise(w*1.55+vec2(4.2,1.9));
 float dW=distance(cc,uWave.xy);float sh=dW<uWave.z?uWave.w:uPrev;
 float front=(uWave.z>0.0&&uWave.z<140.0)?exp(-pow((dW-uWave.z)*1.25,2.0)):0.0;
 float beatPulse=1.0+uBeat*0.07;

 vec3 bg=uPaper,gc=uInk;int code=32;float ga=0.0;bool ns=false;bool flr=false;
 vec3 mossCol=vec3(0.14,0.38,0.20);

 if(kind==1){ // 2.5D vertical stone masonry wall faces & abyss cliffs
  int ts=TT(tp);t=-1;
  float uax=xf?w.y:w.x;
  float fsh=xf?(stp.x<0?0.88:0.66):(stp.y<0?1.0:0.44);
  float fz=clamp(hz/max(hT,0.3),0.0,1.0);
  float brRow=floor((hz+8.0)*3.2);
  vec2 br=vec2(uax*1.85+mod(brRow,2.0)*0.5,(hz+8.0)*3.2);
  vec2 bri=floor(br),brf=fract(br);
  float mort=smoothstep(0.0,0.1,min(brf.x,1.0-brf.x))*smoothstep(0.0,0.13,min(brf.y,1.0-brf.y));
  float bvar=0.68+0.46*h21(bri+vec2(float(face)*13.0,5.0));
  float bgrain=vnoise(vec2(uax*3.8,hz*3.8));
  float hatch=step(0.5,fract(uax*14.0+hz*4.0));
  vec3 wc=uWall,wi=uWallInk;
  if(ts==15){wc=vec3(0.22,0.20,0.16);wi=vec3(0.76,0.68,0.52);}
  else if(ts==3){wc=mix(uPaper,uAcc,0.36);wi=mix(uAcc,vec3(0.95,0.93,0.85),0.45);}
  else if(ts==5){wc=uAcc2*0.32;wi=uAcc2*0.9;}
  else if(ts==8||ts==9){vec3 pc=ts==8?uAcc:uAcc2;wc=pc*0.32;wi=pc*1.15;}

  if(hz<0.0){
   float d=clamp(hz/ZE,0.0,1.0);float f=(1.0-d)*(1.0-d);
   float rim=smoothstep(0.14,0.0,d);
   float stip=step(bd,clamp(f*(0.55+0.9*lum),0.0,1.0));
   bg=mix(uPaper*0.45,mix(wc,wi,0.35*mort*bvar)*bgrain*(0.65+0.9*rim),stip)*fsh*(0.45+0.9*ditherLum);
   bg=mix(bg,mossCol*(0.4+0.6*ditherLum),rim*smoothstep(0.45,0.8,bgrain)*0.5);
  }else if(ts==3){
   float lead=smoothstep(0.0,0.07,min(brf.x,1.0-brf.x))*smoothstep(0.0,0.08,min(brf.y,1.0-brf.y));
   float glint=smoothstep(0.7,0.95,sin(uax*9.0+hz*7.0+uTime*1.5)*0.5+0.5);
   bg=mix(wc*0.4,mix(wc,wi,0.55+0.35*glint),lead)*fsh*(0.55+0.95*ditherLum);
   if(fz>0.88)bg+=wi*0.35*fsh;
  }else if(ts==5){
   float plank=smoothstep(0.0,0.1,min(brf.y,1.0-brf.y));
   bg=mix(wc*0.35,wc*(0.7+0.5*bgrain)+wi*0.22,plank)*fsh*(0.55+0.9*ditherLum);
   if(fz>0.82)bg=mix(bg,wi*0.85*(0.5+0.8*ditherLum),0.6);
  }else{
   vec3 stCol=mix(wc*0.22,mix(wc,wi,0.42)*bvar*(0.7+0.44*bgrain),mort);
   float wallMoss=smoothstep(0.62,0.05,fz)*smoothstep(0.38,0.72,nM*0.65+bgrain*0.35);
   if(uStyle==0||uStyle==2||uStyle==5||uStyle==7)stCol=mix(stCol,mossCol*(0.68+0.52*bgrain),wallMoss*0.66);
   float litFace=(0.18+0.98*ditherLum)*(0.48+0.58*fz)*fsh*beatPulse;
   stCol*=litFace;
   stCol*=mix(1.0,0.78+0.22*hatch,smoothstep(0.52,0.1,ditherLum));
   if(fz>0.86)stCol=mix(stCol,wi*(0.36+0.85*ditherLum)*fsh,0.55*mort);
   bg=stCol;
  }
  ns=true;
 }else if(t==0){ // Void / Forbidden Woods / Abyss background
  float vd=bayer4(gl_FragCoord.xy*0.5);
  if(uVoid==0){
   vec2 sw=vec2(sin(uTime*0.9+w.y*0.4)*0.12,0.0);
   float canopy=fbm((w+sw)*0.95);float trunks=fbm((w+sw)*2.6+vec2(12.4,3.1));
   float dcan=step(vd,smoothstep(0.32,0.78,canopy));
   float dleaf=step(vd,smoothstep(0.42,0.82,trunks));
   bg=mix(uPaper*0.45,mix(uVA*0.68,uVB*0.82,dleaf),dcan*0.78);
   if(h<0.12&&dcan>0.5){code=h<0.06?132:133;gc=mix(uVA,uVB,h2)*0.85;ga=0.55;}
  }else if(uVoid==1){
   bg=mix(uPaper*0.45,uVA*0.24,step(vd,fbm(w*0.55)*0.85));
   float tw=0.45+0.55*sin(uTime*2.2+h*60.0);
   if(h<0.028){code=42;gc=mix(uVA,uVB,h2)*tw;ga=0.85;}
   else if(h<0.065){code=46;gc=uVB*tw*0.7;ga=0.6;}
  }else if(uVoid==2){
   bg=uPaper*0.35+uVA*0.08*step(vd,fbm(w*0.9)*0.5);
   if(h<0.015){code=46;gc=uVA*0.35;ga=0.4;}
  }else if(uVoid==3){
   float f=fbm(w*0.85+vec2(uTime*0.25,-uTime*0.18));
   float dm=step(vd,smoothstep(0.28,0.78,f));
   bg=mix(uVB*0.22,mix(uVB*0.8,uVA*0.95,smoothstep(0.5,0.82,f)),dm);
  }else if(uVoid==4){
   bg=uPaper*0.4+uVB*0.12*step(vd,fbm(w*0.7));
   vec2 q=vec2(cell.x,cell.y+floor(uTime*1.1));float r=h21(floor(q*vec2(1.0,0.5)));
   if(r<0.045){code=rune(h2);gc=mix(uVA,uVB,h2)*(0.35+0.65*fract(uTime*0.22+r*7.0));ga=0.8;}
  }else if(uVoid==5){
   float stn=fbm(w*1.1);
   bg=mix(uVB*0.7,uVA*0.42,step(vd,smoothstep(0.3,0.75,stn)));
  }else{
   float cl=fbm(w*0.42+vec2(uTime*0.12,uTime*0.06));
   bg=mix(uPaper*0.65,mix(uVA,uVB,smoothstep(0.45,0.8,cl))*0.65,step(vd,smoothstep(0.3,0.76,cl)));
  }
  if(pitHole){bg*=0.18;ga*=0.2;}
  ns=true;
 }else if(t==2||t==15){
  bool eL=!wallish(TT(ti+ivec2(-1,0))),eR=!wallish(TT(ti+ivec2(1,0))),eU=!wallish(TT(ti+ivec2(0,-1))),eD=!wallish(TT(ti+ivec2(0,1)));
  vec2 tf=fract(w);
  float edge=(eL&&tf.x<0.18)||(eR&&tf.x>0.82)||(eU&&tf.y<0.18)||(eD&&tf.y>0.82)?1.0:0.0;
  float lit=0.18+1.15*ditherLum;
  if(t==15){
   float b=smoothstep(0.0,0.12,min(min(tf.x,1.0-tf.x),min(tf.y,1.0-tf.y)));
   bg=mix(vec3(0.46,0.40,0.30),vec3(0.18,0.16,0.13),b)*(0.55+0.9*ditherLum);
   code=rune(h21(vec2(ti)+3.1));gc=vec3(0.85,0.74,0.52)*lit;ga=(sb.x==1&&sb.y==1)?0.85:0.0;
   if(st<0.25&&fract(uTime*8.0)<0.5)bg*=0.6;
  }else if(uStyle==8){
   float bh=h21(vec2(floor(w.x*5.0),floor(w.y*1.5)));
   vec3 spine=mix(uWallInk,vec3(0.55+0.35*bh,0.28+0.28*h2,0.26+0.35*(1.0-bh)),0.55);
   float bk=smoothstep(0.0,0.15,fract(w.x*5.0))*smoothstep(0.0,0.15,1.0-fract(w.x*5.0));
   bg=mix(uWall*0.4,mix(uWall,spine,0.45*bk),0.85)*lit;
   if(edge>0.5)bg=mix(bg,uWallInk*0.75*lit,0.55);
  }else{
   vec2 blk=fract(w*2.0);
   float seam=smoothstep(0.0,0.08,min(blk.x,1.0-blk.x))*smoothstep(0.0,0.08,min(blk.y,1.0-blk.y));
   vec3 baseW=mix(uWall*0.36,uWall*(0.72+0.42*nW),seam);
   if(edge>0.5)baseW=mix(baseW,uWallInk*0.74,0.55);
   float wm=smoothstep(0.54,0.84,nM);
   if(uStyle==0||uStyle==2||uStyle==5||uStyle==7)baseW=mix(baseW,mossCol*0.76,wm*0.48);
   float xh=step(0.5,fract((w.x+w.y)*6.0))*step(0.5,fract((w.x-w.y)*6.0));
   bg=baseW*lit*(0.84+0.16*xh);
  }
 }else if(t==3){
  vec2 tf=fract(w);float frame=smoothstep(0.0,0.1,min(min(tf.x,1.0-tf.x),min(tf.y,1.0-tf.y)));
  float diag=smoothstep(0.04,0.0,abs(fract(w.x*1.5-w.y*1.5+uTime*0.04)-0.5));
  bg=mix(uAcc*0.8,mix(uPaper,uAcc,0.32),frame)*(0.45+0.95*ditherLum)+mix(uAcc,vec3(0.96,0.94,0.86),0.5)*diag*0.45;
  if(h<0.1){code=42;gc=mix(uAcc,vec3(1.0,0.97,0.88),0.5);ga=0.75;}
 }else if(t==5){
  bool l_=TT(ti+ivec2(-1,0))==5,r_=TT(ti+ivec2(1,0))==5,u_=TT(ti+ivec2(0,-1))==5,d_=TT(ti+ivec2(0,1))==5;
  vec2 tf=fract(w);
  bool trim=(!l_&&tf.x<0.14)||(!r_&&tf.x>0.86)||(!u_&&tf.y<0.14)||(!d_&&tf.y>0.86);
  float grain=0.8+0.25*sin(w.y*18.0+nW*6.0);
  bg=uAcc2*(trim?0.58:0.32)*grain*(0.35+1.1*ditherLum);
 }else if(t==6){
  int dir=par;if(sh>0.5)dir=(dir+2)%4;
  vec2 dv=dir==0?vec2(1,0):dir==1?vec2(0,1):dir==2?vec2(-1,0):vec2(0,-1);
  vec2 tf=fract(w);
  bool side=(dir==0||dir==2)?((tf.y<0.14&&TT(ti+ivec2(0,-1))!=6)||(tf.y>0.86&&TT(ti+ivec2(0,1))!=6)):((tf.x<0.14&&TT(ti+ivec2(-1,0))!=6)||(tf.x>0.86&&TT(ti+ivec2(1,0))!=6));
  float al=dot(w,dv)*2.0-uTime*4.2;
  float slat=smoothstep(0.0,0.12,fract(al))*smoothstep(0.0,0.12,1.0-fract(al));
  bg=mix(uWall*0.4,uWall*0.85,slat)*(0.45+0.8*ditherLum);
  if(side)bg=uWallInk*0.55*(0.45+0.8*ditherLum);
  else{
   float f=fract(al*0.5);
   code=f<0.4?(dir==0?62:dir==2?60:dir==1?118:94):32;
   gc=mix(uAcc,vec3(0.95,0.92,0.8),0.25)*(0.75+0.45*sin(al*1.2));ga=0.95;
  }
  ns=true;
 }else if(t==7){
  float f=vnoise(w*1.6+vec2(uTime*0.6,-uTime*0.45))+0.35*sin(w.x*3.5+uTime*3.0);
  float crust=step(bd,smoothstep(0.32,0.82,f));
  bg=mix(vec3(0.24,0.05,0.03),mix(vec3(0.78,0.22,0.06),vec3(0.96,0.68,0.22),smoothstep(0.62,0.95,f)),crust);
  if(f>0.75&&h<0.35){code=126;gc=vec3(1.0,0.88,0.45);ga=0.8;}
  ns=true;
 }else if(t==8||t==9){
  bool lower=t==8;bool solid=lower?(sh<0.5):(sh>0.5);vec3 pc=lower?uAcc:uAcc2;
  vec2 tf=fract(w);
  bool e=(tf.x<0.12&&TT(ti+ivec2(-1,0))!=t)||(tf.x>0.88&&TT(ti+ivec2(1,0))!=t)||(tf.y<0.12&&TT(ti+ivec2(0,-1))!=t)||(tf.y>0.88&&TT(ti+ivec2(0,1))!=t);
  code=(lower?97:65)+int(h21(vec2(ti)+cell*0.25)*25.99);ns=true;
  if(solid){
   bg=pc*(0.24+0.32*ditherLum)*(0.82+0.3*nW);if(e)bg=mix(bg,pc*0.95,0.65);
   gc=mix(pc,vec3(0.96,0.94,0.85),0.35)*(0.85+0.25*sin(uTime*3.0+h*9.0));ga=0.95;
  }else{
   bg=uPaper+pc*0.05*(0.4+0.6*nW);if(e)bg+=pc*0.22*step(0.5,fract((w.x+w.y)*4.0));
   gc=pc*0.65;ga=0.28;
  }
 }else if(t==11){
  vec2 tf=fract(w);
  bool edge=(tf.x<0.14&&TT(ti+ivec2(-1,0))!=11)||(tf.x>0.86&&TT(ti+ivec2(1,0))!=11)||(tf.y<0.14&&TT(ti+ivec2(0,-1))!=11)||(tf.y>0.86&&TT(ti+ivec2(0,1))!=11);
  bg=edge?uFB*0.28*(0.35+0.8*ditherLum):vec3(0.015,0.018,0.015);
  ns=true;
 }else{ // Dungeon floor!
  flr=true;
  vec3 ft=floorTex(w,ti,nW,nM);
  // Richer Vermis stone weathering + deep shadow falloff into ink-moss gloom
  float patchN=nM*0.65+nW*0.35;
  vec3 stoneBase=mix(uFB*0.46,uFA*(0.84+0.3*patchN),ft.x);
  stoneBase=mix(uPaper*0.72,stoneBase,0.28+0.72*ft.y);
  stoneBase=mix(stoneBase,mossCol*(0.65+0.55*nW),ft.z*0.74);
  // Vermis lighting: cool dark moss shadows -> crisp Bayer stipple -> blazing warm torchlight ochre!
  vec3 ambientGlow=uPaper*0.65+stoneBase*0.09;
  bg=ambientGlow+stoneBase*dlt*0.82*beatPulse;
  float lowShad=smoothstep(0.62,0.08,ditherLum);
  float stip=step(bd,clamp(ditherLum*1.65,0.0,1.0));
  bg=mix(bg,bg*(0.45+0.55*stip),lowShad*0.78);
  // Subtle carved runes on floor, OR bold chiseled blackletter keys on Chapter X stone keycap slabs!
  if(uStyle==9){
   vec2 kq=fract(w*0.5);ivec2 kk=ivec2(floor(w*0.5));
   if(kq.x>0.22&&kq.x<0.78&&kq.y>0.18&&kq.y<0.82){
    vec2 klc=(kq-vec2(0.22,0.18))/vec2(0.56,0.64);
    int kcode=97+int(h21(vec2(kk))*25.99);
    if(sh>0.5)kcode=SHF(kcode);
    float km=G(kcode,klc,gx*0.25,gy*0.25);
    vec3 kcol=mix(uFA,sh>0.5?uSh:uWallInk,sh>0.5?0.65:0.35)*(0.24+ditherLum*0.9);
    bg=mix(bg,kcol,km*0.72);
   }
  }else{
   code=floorGlyph(w,ci,ti,sb,h,h2);
   if(code!=32){
    gc=mix(uFA,uWallInk,0.4)*(0.2+ditherLum*0.9);
    ga=clamp(0.16+ditherLum*0.38,0.0,0.62);
   }
  }
  if(t==4){
   float shd=smoothstep(0.76,0.92,vnoise(w*6.5));
   bg=mix(bg,mix(uAcc,vec3(0.95,0.95,0.9),0.45)*(0.4+0.9*ditherLum),shd*0.7);
  }
  if(t==10){
   vec2 cw=w+vec2(sin(uTime*65.0+h*20.0),cos(uTime*58.0+h2*20.0))*0.04*st;
   float crk=abs(vnoise(cw*3.8)-0.5);
   float gap=smoothstep(0.055+st*0.09,0.015+st*0.03,crk);
   bg=mix(bg*0.75,vec3(0.02,0.02,0.015),gap);
   bg=mix(bg,vec3(0.86,0.66,0.34)*(0.45+0.8*ditherLum),smoothstep(0.09+st*0.09,0.055+st*0.09,crk)*(0.35+0.65*st));
   ns=true;
  }
  if(t==12&&uExit>0.5){
   vec2 q=fract(w)-0.5;float rr=length(q);
   float pu=0.55+0.45*sin(uTime*5.5-rr*9.0);
   float ringP=smoothstep(0.06,0.0,abs(rr-0.36));
   bg=mix(bg,uAcc*(0.42+0.45*pu),0.65+0.3*ringP);
   code=rune(h21(vec2(ci)+floor(uTime*3.0)));gc=mix(uAcc,vec3(1.0,0.96,0.82),0.65)*1.4;ga=0.85*pu;ns=true;
  }
 }

 // Permanent painted decals (rose-madder blood, charred soot, celadon rime frost)
 if(dc.a>0.04&&(t==1||t==4||t==6||t==10||t==12||t==13||t==14)){
  float cov=dc.a;bool soot=luma(dc.rgb)<0.1;bool ice=dc.b>dc.r*1.25;
  float spl=smoothstep(0.18,0.72,vnoise(w*5.2)+cov*0.55-0.35);
  float dmask=step(bd*0.75,spl*cov*1.35);
  vec3 dcol=soot?vec3(0.04,0.035,0.03):ice?mix(dc.rgb,vec3(0.75,0.92,0.88),0.3)*(0.45+0.8*ditherLum):dc.rgb*(0.38+0.85*ditherLum);
  bg=mix(bg,dcol,clamp(dmask*0.86,0.0,0.88));
 }

 // SHIFT wave transformation: stone shifts to illuminated pigment & awakens carved runes!
 if(sh>0.5&&t!=0){
  bg=mix(bg,bg+uSh*0.075*(0.5+0.5*nW),0.65);
  if(flr&&!ns){
   if(code==32&&h<0.14){code=rune(h3);ga=0.22+ditherLum*0.48;}
   gc=mix(gc,uSh*(0.28+ditherLum*0.95),0.68);
  }else if(!ns)gc=mix(gc,uSh,0.45);
 }
 if(front>0.18&&t!=0){
  bg+=uSh*front*0.32*(0.6+0.4*nW);
  if(h2<front*0.85){code=h21(cell+floor(uTime*36.0))<0.65?rune(h21(cell*3.1+floor(uTime*28.0))):65+int(h3*25.99);gc=mix(uSh,vec3(0.98,0.94,0.78),0.4)*1.5;ga=1.0;ns=true;}
 }
 if(!ns&&sh>0.5&&code!=32)code=SHF(code);
 float m=(code==32||ga<=0.01)?0.0:G(code,lc,gx,gy);
 vec3 col=mix(bg,gc,m*ga);

 // Subterranean Rayleigh / mossy-abyss depth fog
 float zH=kind==2?-(SFAR-1.0)*CAMH:hz;vec3 vr=vec3(rd*ps,zH-CAMH);float len=length(vr);
 float below=zH<0.0?len*(-zH)/(CAMH-zH):0.0;float tau=uAir*(max(len-below-(CAMH-ZT),0.0)+2.6*below);
 float mu=dot(vr/len,normalize(vec3(-0.45,-0.55,-0.7)));
 vec3 Tr=exp(-BR*tau);col=col*Tr+uSky*BR*(0.75*(1.0+mu*mu))*(1.0-Tr)*(pitHole?0.32:1.0);
 o=vec4(col,1.0);}`;
}

const VS_SPR = `#version 300 es
layout(location=0) in vec2 aC;layout(location=1) in vec4 aPS;layout(location=2) in vec4 aRS;layout(location=3) in vec4 aF;layout(location=4) in vec4 aO;
uniform vec2 uRes,uCam;uniform float uZoom,uRot,uLift;
out vec2 vUV;out vec2 vLC;out vec2 vWP;out vec4 vF;out vec4 vO;out vec2 vGF;
const float GC=${GCELL}.0/${ATLAS}.0;
vec2 rot2(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
void main(){vec2 l=rot2((aC-0.5)*aPS.zw,aRS.x);vec2 w=(aPS.xy-uCam)*uLift+l;vec2 s=rot2(w,-uRot)*uZoom;
 gl_Position=vec4(s.x/(uRes.x*0.5),-s.y/(uRes.y*0.5),0.0,1.0);
 float sl=aRS.y;vUV=(vec2(mod(sl,${GCOLS}.0),floor(sl/${GCOLS}.0))+aC)*GC;vLC=aC;vWP=aPS.xy;vF=aF;vO=aO;vGF=aRS.zw;}`;

// Oakfrogs mottled mineral-gouache pigment + crisp dark woodcut ink engraving & outline
const FS_SPR = `#version 300 es
precision highp float;uniform sampler2D uFont;
in vec2 vUV;in vec2 vLC;in vec2 vWP;in vec4 vF;in vec4 vO;in vec2 vGF;out vec4 o;
float h21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec4 t=texture(uFont,vUV);float f=t.r,ol=t.g*vO.a,g=t.b;
 // Rich Oakfrogs hand-painted mineral gouache mottling + subtle watercolor shift
 vec2 seed=floor(vWP*1.7)*0.41;
 float m1=vn(vLC*4.4+seed);
 float m2=vn(vLC*9.8+seed*2.1+vec2(7.1,3.4));
 float tooth=h21(floor(gl_FragCoord.xy*0.5))-0.5;
 float litGrad=0.88+0.24*(1.0-vLC.y)+0.1*(0.5-vLC.x);
 vec3 drift=vec3(vF.g*0.30-vF.r*0.10,vF.b*0.28-vF.g*0.08,vF.r*0.26-vF.b*0.08);
 vec3 pig=vF.rgb*(0.74+0.42*m1+0.18*(m2-0.5))*litGrad+drift*(m2-0.44)*0.68+tooth*0.06;
 pig=max(pig,vec3(0.0));
 vec3 fc=mix(pig,vec3(1.0,0.97,0.88),vGF.y);
 float A=f+ol*(1.0-f);vec3 C=fc*f+vO.rgb*ol*(1.0-f);
 o=vec4(C,A)*vF.a+vec4(fc*g*vGF.x*0.72*vF.a,0.0);}`;

const VS_FX = `#version 300 es
layout(location=0) in vec2 aC;layout(location=1) in vec4 aPS;layout(location=2) in vec4 aR;layout(location=3) in vec4 aC1;layout(location=4) in vec4 aC2;layout(location=5) in vec4 aP;
uniform vec2 uRes,uCam;uniform float uZoom,uRot;
out vec2 vUV;out vec4 vC1;out vec4 vC2;out vec4 vP;flat out int vK;out float vT;out float vSeed;out vec2 vSize;
vec2 rot2(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
void main(){vec2 l=rot2((aC-0.5)*aPS.zw,aR.x);vec2 w=aPS.xy+l-uCam;vec2 s=rot2(w,-uRot)*uZoom;
 gl_Position=vec4(s.x/(uRes.x*0.5),-s.y/(uRes.y*0.5),0.0,1.0);
 vUV=(aC-0.5)*2.0;vC1=aC1;vC2=aC2;vP=aP;vK=int(aR.y+0.5);vT=aR.z;vSeed=aR.w;vSize=aPS.zw;}`;
const FS_FX = `#version 300 es
precision highp float;
in vec2 vUV;in vec4 vC1;in vec4 vC2;in vec4 vP;flat in int vK;in float vT;in float vSeed;in vec2 vSize;
uniform vec3 uInkC;out vec4 o;
void main(){vec2 uv=vUV;float r=length(uv);
 if(vK==4){float y=abs(uv.y);float core=exp(-y*y*vP.x);float halo=exp(-y*y*vP.y);float ends=smoothstep(1.0,0.85,abs(uv.x));
  vec3 col=vC1.rgb*core+vC2.rgb*halo*(1.0-core);float A=(core*vC1.a+halo*vC2.a*0.7)*ends;o=vec4(col*A,A*(1.0-vP.z));return;}
 float m=1.0-smoothstep(0.0,1.0,r);m*=m;o=vec4(vC1.rgb*m*vC1.a,m*vC1.a*(1.0-vP.z));}`;

const FS_BRIGHT = `#version 300 es
precision highp float;uniform sampler2D uTex;uniform vec2 uOut;uniform float uThr;out vec4 o;
void main(){vec2 uv=gl_FragCoord.xy/uOut;vec2 d=0.5/uOut;
 vec3 c=(texture(uTex,uv+vec2(-d.x,-d.y)).rgb+texture(uTex,uv+vec2(d.x,-d.y)).rgb+texture(uTex,uv+vec2(-d.x,d.y)).rgb+texture(uTex,uv+vec2(d.x,d.y)).rgb)*0.25;
 float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(uThr,uThr+0.42,l),1.0);}`;
const FS_BLUR = `#version 300 es
precision highp float;uniform sampler2D uTex;uniform vec2 uOut,uDir;out vec4 o;
void main(){vec2 uv=gl_FragCoord.xy/uOut;vec3 c=texture(uTex,uv).rgb*0.227;
 c+=(texture(uTex,uv+uDir*1.385).rgb+texture(uTex,uv-uDir*1.385).rgb)*0.316;
 c+=(texture(uTex,uv+uDir*3.231).rgb+texture(uTex,uv-uDir*3.231).rgb)*0.0703;o=vec4(c,1.0);}`;

// Vermis offset-print book finish + super-juicy impact plate-shift, ripples & woodcut speedlines
const FS_POST = `#version 300 es
precision highp float;
uniform sampler2D uScene,uBloom;uniform vec2 uRes,uFocus;uniform float uTime,uAb,uFlash,uInv,uSpeed,uDesat,uVig,uBloomK,uScan;
uniform vec3 uFlashCol,uInkC;uniform vec4 uRip[4];out vec4 o;
float h21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}
void main(){vec2 fc=gl_FragCoord.xy;vec2 uv=fc/uRes;vec2 asp=vec2(uRes.x/uRes.y,1.0);
 for(int i=0;i<4;i++){vec4 r=uRip[i];if(r.w==0.0)continue;vec2 d=(uv-r.xy)*asp;float L=length(d);float ring=exp(-pow((L-r.z)/0.045,2.0));uv-=(d/max(L,1e-4))/asp*ring*r.w;}
 vec2 px=1.0/uRes;float ab=uAb;vec3 col;
 // Lithograph / risograph plate misregistration (crisp at rest, explosive on impacts!)
 col.r=texture(uScene,uv+vec2(ab,ab*0.42)*px).r;col.g=texture(uScene,uv).g;col.b=texture(uScene,uv-vec2(ab*0.82,-ab*0.52)*px).b;
 col+=texture(uBloom,uv).rgb*uBloomK;
 // Dramatic inked speedlines during dash & CAPITAL form
 if(uSpeed>0.001){vec2 d=(uv-uFocus)*asp;float an=atan(d.y,d.x);float L=length(d);float st=floor(an/6.28318*112.0);
  float n=h21(vec2(st,floor(uTime*18.0)));float line=step(0.83,n)*smoothstep(0.38+0.2*n,0.94,L);col+=vec3(0.92,0.86,0.68)*line*uSpeed*0.16;}
 // Tactile Vermis offset-print cotton-paper tooth + subtle mezzotint grain (no harsh CRT scanlines)
 float linen=(h21(floor(fc*0.5))-0.5)*0.036;
 float fibers=(sin(fc.x*0.9)*sin(fc.y*0.9))*0.008;
 float liveGrain=(h21(fc+fract(uTime*6.0)*97.0)-0.5)*0.016;
 col+=linen+fibers+liveGrain;
 // Deep book-plate vignette
 vec2 q=uv-0.5;col*=1.0-dot(q,q)*uVig;
 // Aged Vermis shadow lift (ink-moss matte black instead of sterile digital #000) & warm parchment highlights
 col=max(col,vec3(0.0));
 col=mix(col,col*vec3(1.02,1.0,0.94)+vec3(0.014,0.019,0.015),0.55);
 float l=dot(col,vec3(0.299,0.587,0.114));col=mix(col,vec3(l)*vec3(0.96,0.92,0.82),uDesat);
 col=mix(col,uFlashCol,uFlash);
 // Negative woodcut etching invert frame on mega-impacts
 col=mix(col,vec3(0.95,0.9,0.78)-col,uInv);
 o=vec4(col,1.0);}`;

const R = { ready: false };
const SPR_FLOATS = 16, FX_FLOATS = 20;
const SB = [new Float32Array(SPR_FLOATS * 6000), new Float32Array(SPR_FLOATS * 12000), new Float32Array(SPR_FLOATS * 8000)];
const SBn = [0, 0, 0];
const FB = [new Float32Array(FX_FLOATS * 1500), new Float32Array(FX_FLOATS * 1500)];
const FBn = [0, 0];

function spr(l, x, y, w, h, rot, slot, f, fa, o, oa, glow = 0, flash = 0) {
  const n = SBn[l]; if (n * SPR_FLOATS >= SB[l].length) return; const a = SB[l], i = n * SPR_FLOATS;
  a[i] = x; a[i + 1] = y; a[i + 2] = w; a[i + 3] = h; a[i + 4] = rot; a[i + 5] = slot; a[i + 6] = glow; a[i + 7] = flash;
  a[i + 8] = f[0]; a[i + 9] = f[1]; a[i + 10] = f[2]; a[i + 11] = fa; a[i + 12] = o[0]; a[i + 13] = o[1]; a[i + 14] = o[2]; a[i + 15] = oa;
  SBn[l] = n + 1;
}
function gspr(l, slot, x, y, size, rot, f, fa, o, oa, glow = 0, flash = 0, sx = 1, sy = 1) {
  const ox = MET[slot * 4] * size * sx, oy = MET[slot * 4 + 1] * size * sy, c = Math.cos(rot), s = Math.sin(rot);
  spr(l, x - (ox * c - oy * s), y - (ox * s + oy * c), size * sx, size * sy, rot, slot, f, fa, o, oa, glow, flash);
}
function fx(l, x, y, w, h, rot, kind, t, seed, c1, c2, p0 = 0, p1 = 0, p2 = 0, p3 = 0) {
  const n = FBn[l]; if (n * FX_FLOATS >= FB[l].length) return; const a = FB[l], i = n * FX_FLOATS;
  a[i] = x; a[i + 1] = y; a[i + 2] = w; a[i + 3] = h; a[i + 4] = rot; a[i + 5] = kind; a[i + 6] = t; a[i + 7] = seed;
  a[i + 8] = c1[0]; a[i + 9] = c1[1]; a[i + 10] = c1[2]; a[i + 11] = c1[3]; a[i + 12] = c2[0]; a[i + 13] = c2[1]; a[i + 14] = c2[2]; a[i + 15] = c2[3];
  a[i + 16] = p0; a[i + 17] = p1; a[i + 18] = p2; a[i + 19] = p3; FBn[l] = n + 1;
}
// gothic / monospace text run, centred
function text(l, str, x, y, size, rot, font, f, fa, o, oa, opt = {}) {
  const tr = (opt.track || 0) + 0.48, n = str.length, tot = (n - 1) * tr * size, c = Math.cos(rot), s = Math.sin(rot);
  for (let i = 0; i < n; i++) {
    const ch = str[i]; if (ch === ' ') continue;
    const k = i * tr * size - tot / 2; let sc = 1, wob = 0, dy = 0;
    if (opt.pop !== undefined) { const tt = clamp(opt.pop * 8 - i * 0.5, 0, 1); sc = outBack(tt); if (sc <= 0.001) continue; }
    if (opt.wob) { wob = Math.sin(i * 1.7 + (opt.t || 0) * 9) * opt.wob; dy = Math.cos(i * 2.3 + (opt.t || 0) * 7) * opt.wob * size * 0.6; }
    const px = x + c * k - s * dy, py = y + s * k + c * dy, sz = size * sc;
    const col = opt.grad ? opt.grad(i / Math.max(1, n - 1)) : f;
    spr(l, px, py, sz, sz, rot + wob, font === 'mono' ? sMono(ch) : sAct(ch), col, fa, o, oa, opt.glow || 0, 0);
  }
}
// dramatic gothic callouts (replaces raw block ASCII with layered illuminated blackletter!)
function figText(l, str, x, y, cell, rot, colFn, fa, opt = {}) {
  const chars = [...str.toUpperCase()], sz = cell * 6.2, tr = 0.54, tot = (chars.length - 1) * tr * sz;
  const c = Math.cos(rot), s = Math.sin(rot), dep = opt.depth === undefined ? 2 : opt.depth;
  for (let pass = dep; pass >= 0; pass--) chars.forEach((ch, i) => {
    if (ch === ' ') return;
    let sc = 1; if (opt.pop !== undefined) { sc = outBack(clamp(opt.pop * 7 - i * 0.32, 0, 1)); if (sc <= 0.01) return; }
    const k = i * tr * sz - tot / 2;
    const j = opt.jit ? (Math.sin((i * 7 + 3) + (opt.t || 0) * 23) * opt.jit) : 0;
    const ox = pass * cell * 0.42, oy = pass * cell * 0.52;
    const X = x + ox + c * k - s * j, Y = y + oy + s * k + c * j;
    const u = i / Math.max(1, chars.length - 1);
    if (!pass) {
      spr(l, X, Y, sz * sc, sz * sc, rot, sAct(ch), colFn(0.25, u), fa, [0.03, 0.03, 0.03], fa * 0.96, opt.glow || 0.55);
    } else {
      const cc = colFn(1, u), q = pass === dep ? 0.06 : 0.36 - pass * 0.06;
      spr(l, X, Y, sz * 1.03 * sc, sz * 1.03 * sc, rot, sAct(ch), [cc[0] * q, cc[1] * q, cc[2] * q], fa * 0.9, [0.02, 0.02, 0.02], fa * 0.75, 0);
    }
  });
}

function glInit() {
  const cv = $('gl'); R.cv = cv;
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
  if (!gl) return false; R.gl = gl;
  const mk = (vs, fs, names) => {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const log = gl.getShaderInfoLog(s); console.error(log, src.split('\n').map((l, i) => (i + 1) + ': ' + l).join('\n')); throw new Error('shader: ' + log); } return s; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p));
    const u = {}; for (const n of names) u[n] = gl.getUniformLocation(p, n); return { p, u };
  };
  R.pLight = mk(VS_FULL, FS_LIGHT, ['uMap', 'uMapSize', 'uAmb', 'uN', 'uLP', 'uLC', 'uLD']);
  R.pWorld = mk(VS_FULL, FS_WORLD(), ['uRes', 'uCam', 'uMapSize', 'uZoom', 'uRot', 'uTime', 'uBeat', 'uExit', 'uPrev', 'uMap', 'uLight', 'uDecal', 'uFont', 'uPaper', 'uInk', 'uFA', 'uFB', 'uWall', 'uWallInk', 'uAcc', 'uAcc2', 'uSh', 'uVA', 'uVB', 'uLampC', 'uStyle', 'uVoid', 'uWave', 'uSky', 'uAir']);
  R.pSpr = mk(VS_SPR, FS_SPR, ['uRes', 'uCam', 'uZoom', 'uRot', 'uFont', 'uLift']);
  R.pFx = mk(VS_FX, FS_FX, ['uRes', 'uCam', 'uZoom', 'uRot', 'uInkC']);
  R.pBright = mk(VS_FULL, FS_BRIGHT, ['uTex', 'uOut', 'uThr']);
  R.pBlur = mk(VS_FULL, FS_BLUR, ['uTex', 'uOut', 'uDir']);
  R.pPost = mk(VS_FULL, FS_POST, ['uScene', 'uBloom', 'uRes', 'uFocus', 'uTime', 'uAb', 'uFlash', 'uInv', 'uSpeed', 'uDesat', 'uVig', 'uBloomK', 'uScan', 'uFlashCol', 'uInkC', 'uRip']);
  R.vaoEmpty = gl.createVertexArray();
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const mkVao = (floats, locs) => {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, floats * 4 * 16, gl.STREAM_DRAW);
    for (let i = 0; i < locs; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, floats * 4, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
    gl.bindVertexArray(null); return { vao, buf };
  };
  R.spr = mkVao(SPR_FLOATS, 4); R.fx = mkVao(FX_FLOATS, 5);
  glResize();
  return true;
}
function texNew(w, h, filter, data) {
  const gl = R.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data || null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.LINEAR_MIPMAP_LINEAR ? gl.LINEAR : filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function fbFor(tex) { const gl = R.gl, f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return f; }
function glResize() {
  const gl = R.gl; const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = Math.max(64, Math.floor(innerWidth * dpr)), h = Math.max(64, Math.floor(innerHeight * dpr));
  const s = Math.min(1, Math.sqrt((2560 * 1440) / (w * h))); w = Math.floor(w * s); h = Math.floor(h * s);
  R.dpr = dpr * s;
  if (R.cv.width === w && R.cv.height === h && R.sceneTex) return;
  R.cv.width = w; R.cv.height = h; R.W = w; R.H = h;
  for (const k of ['sceneTex', 'bloomA', 'bloomB']) if (R[k]) gl.deleteTexture(R[k]);
  for (const k of ['sceneFB', 'bloomFA', 'bloomFB']) if (R[k]) gl.deleteFramebuffer(R[k]);
  R.sceneTex = texNew(w, h, gl.LINEAR); R.sceneFB = fbFor(R.sceneTex);
  R.bw = Math.max(16, w >> 2); R.bh = Math.max(16, h >> 2);
  R.bloomA = texNew(R.bw, R.bh, gl.LINEAR); R.bloomB = texNew(R.bw, R.bh, gl.LINEAR);
  R.bloomFA = fbFor(R.bloomA); R.bloomFB = fbFor(R.bloomB);
}

// Procedural Oakfrogs × Vermis medieval woodcut heraldry renderer for the texture atlas
function paintHeraldry(xf, xo, xg, C, N) {
  const put = (slot, silFn, carveFn, ow = 0.16, gb = 10) => {
    const cx = (slot % N) * C + C / 2, cy = Math.floor(slot / N) * C + C / 2, sc = C * 0.37;
    // 1. Thick woodcut outline silhouette on xo
    xo.save(); xo.translate(cx, cy); xo.scale(sc, sc);
    xo.fillStyle = '#fff'; xo.strokeStyle = '#fff'; xo.lineWidth = ow; xo.lineJoin = 'round'; xo.lineCap = 'round';
    silFn(xo, true); xo.restore();
    // 2. Crisp fill + carved woodcut interior ink details on xf (destination-out cuts into fill while leaving outline black!)
    xf.save(); xf.translate(cx, cy); xf.scale(sc, sc);
    xf.fillStyle = '#fff'; xf.strokeStyle = '#fff'; xf.lineWidth = 0.11; xf.lineJoin = 'round'; xf.lineCap = 'round';
    silFn(xf, false);
    if (carveFn) {
      xf.globalCompositeOperation = 'destination-out';
      xf.fillStyle = '#fff'; xf.strokeStyle = '#fff'; xf.lineCap = 'round'; xf.lineJoin = 'round';
      carveFn(xf);
    }
    xf.restore();
    // 3. Soft glow channel on xg
    xg.save(); xg.translate(cx, cy); xg.scale(sc, sc);
    xg.fillStyle = '#fff'; xg.strokeStyle = '#fff'; xg.lineWidth = 0.12;
    xg.shadowColor = '#fff'; xg.shadowBlur = gb;
    silFn(xg, false); xg.shadowBlur = 0; xg.restore();
    MET[slot * 4] = 0; MET[slot * 4 + 1] = 0; MET[slot * 4 + 2] = 0.78; MET[slot * 4 + 3] = 0.78;
  };
  const F = (x, o) => { x.fill(); if (o) x.stroke(); };
  const poly = (x, pts, o) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); F(x, o); };
  const circ = (x, cx, cy, r, o) => { x.beginPath(); x.arc(cx, cy, r, 0, TAU); F(x, o); };

  // CREST_LO: Gothic quatrefoil shield medallion behind lowercase heroes
  put(HER.CREST_LO, (x, o) => {
    x.beginPath();
    x.moveTo(0, -1.04); x.quadraticCurveTo(0.42, -0.78, 0.88, -0.68);
    x.quadraticCurveTo(0.95, 0.25, 0, 1.06);
    x.quadraticCurveTo(-0.95, 0.25, -0.88, -0.68);
    x.quadraticCurveTo(-0.42, -0.78, 0, -1.04); x.closePath(); F(x, o);
  }, x => {
    x.lineWidth = 0.1;
    x.beginPath();
    x.moveTo(0, -0.82); x.quadraticCurveTo(0.32, -0.6, 0.68, -0.52);
    x.quadraticCurveTo(0.72, 0.18, 0, 0.82);
    x.quadraticCurveTo(-0.72, 0.18, -0.68, -0.52);
    x.quadraticCurveTo(-0.32, -0.6, 0, -0.82); x.closePath(); x.stroke();
  }, 0.18, 9);

  // CREST_HI: Illuminated Majuscule thorny sunburst mandorla (CAPITAL form!)
  put(HER.CREST_HI, (x, o) => {
    x.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU - PI / 2, r = i & 1 ? 0.72 : (i % 4 === 0 ? 1.12 : 0.96);
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i ? x.lineTo(px, py) : x.moveTo(px, py);
    }
    x.closePath(); F(x, o);
  }, x => {
    x.lineWidth = 0.09;
    x.beginPath(); x.arc(0, 0, 0.56, 0, TAU); x.fill();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; x.beginPath(); x.moveTo(Math.cos(a) * 0.55, Math.sin(a) * 0.55); x.lineTo(Math.cos(a) * 0.88, Math.sin(a) * 0.88); x.stroke(); }
  }, 0.16, 13);

  // DAGGER: Oakfrogs slender medieval rondel dagger
  put(HER.DAGGER, (x, o) => {
    poly(x, [[0, -1.05], [0.16, -0.35], [0.13, 0.34], [-0.13, 0.34], [-0.16, -0.35]], o);
    poly(x, [[-0.46, 0.28], [0.46, 0.28], [0.38, 0.44], [-0.38, 0.44]], o);
    poly(x, [[-0.09, 0.42], [0.09, 0.42], [0.08, 0.84], [-0.08, 0.84]], o);
    circ(x, 0, 0.92, 0.16, o);
  }, x => {
    x.lineWidth = 0.07; x.beginPath(); x.moveTo(0, -0.78); x.lineTo(0, 0.24); x.stroke();
    circ(x, 0, 0.92, 0.05, false);
  }, 0.18, 8);

  // AXE: Oakfrogs double-bearded medieval war-axe
  put(HER.AXE, (x, o) => {
    poly(x, [[-0.1, -1.02], [0, -1.1], [0.1, -1.02], [0.1, 0.98], [-0.1, 0.98]], o);
    for (const s of [-1, 1]) {
      x.beginPath(); x.moveTo(s * 0.08, -0.36); x.quadraticCurveTo(s * 0.52, -0.58, s * 0.86, -0.78);
      x.quadraticCurveTo(s * 1.04, -0.25, s * 0.84, 0.24);
      x.quadraticCurveTo(s * 0.48, -0.02, s * 0.08, 0.04); x.closePath(); F(x, o);
    }
  }, x => {
    x.lineWidth = 0.08;
    for (const s of [-1, 1]) { x.beginPath(); x.arc(s * 0.52, -0.26, 0.12, 0, TAU); x.fill(); }
    x.beginPath(); x.moveTo(0, -0.82); x.lineTo(0, 0.78); x.stroke();
  }, 0.18, 8);

  // MOON: Oakfrogs ornate crescent moon-blade
  put(HER.MOON, (x, o) => {
    x.beginPath(); x.arc(0.05, 0, 0.94, -PI * 0.74, PI * 0.74, false);
    x.quadraticCurveTo(0.24, 0.28, 0.24, 0); x.quadraticCurveTo(0.24, -0.28, -0.6, -0.68);
    x.closePath(); F(x, o);
  }, x => {
    x.lineWidth = 0.08;
    x.beginPath(); x.arc(0.14, 0, 0.72, -PI * 0.56, PI * 0.56, false); x.stroke();
    circ(x, 0.62, 0, 0.08, false);
  }, 0.18, 12);

  // MAW: Cursed jagged gothic jaws (Conjurer under CAPS LOCK)
  put(HER.MAW, (x, o) => {
    poly(x, [[-0.75, -0.88], [0.85, -0.25], [0.32, -0.18], [0.46, -0.42], [0.05, -0.28], [0.12, -0.55], [-0.24, -0.36], [-0.4, -0.68]], o);
    poly(x, [[-0.75, 0.88], [0.85, 0.25], [0.32, 0.18], [0.46, 0.42], [0.05, 0.28], [0.12, 0.55], [-0.24, 0.36], [-0.4, 0.68]], o);
  }, null, 0.18, 10);

  // GOBLIN (g): Sharp angular medieval folklore goblin silhouette with cowl & swept bat-ears
  put(HER.GOBLIN, (x, o) => {
    // pointed peaked dark-fantasy cowl & hunched jagged shoulders
    poly(x, [[0, -1.04], [0.32, -0.58], [0.64, -0.14], [0.78, 0.84], [0.4, 0.62], [0.16, 0.94], [-0.08, 0.66], [-0.36, 0.94], [-0.76, 0.8], [-0.62, -0.16], [-0.32, -0.58]], o);
    // sweeping curved pointed goblin ears
    poly(x, [[-0.36, -0.44], [-1.06, -0.78], [-0.78, -0.22], [-0.42, -0.14]], o);
    poly(x, [[0.36, -0.44], [1.06, -0.78], [0.78, -0.22], [0.42, -0.14]], o);
  }, x => {
    // dark cowl face recess + sharp predatory eyes + cloak folds
    x.beginPath(); x.moveTo(0, -0.62); x.lineTo(0.36, -0.14); x.lineTo(0, 0.16); x.lineTo(-0.36, -0.14); x.closePath(); x.fill();
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#fff';
    poly(x, [[-0.24, -0.26], [-0.06, -0.18], [-0.2, -0.12]], false);
    poly(x, [[0.24, -0.26], [0.06, -0.18], [0.2, -0.12]], false);
    x.globalCompositeOperation = 'destination-out';
    x.lineWidth = 0.08;
    x.beginPath(); x.moveTo(-0.32, 0.24); x.lineTo(-0.46, 0.72); x.moveTo(0, 0.24); x.lineTo(0, 0.64); x.moveTo(0.32, 0.24); x.lineTo(0.46, 0.72); x.stroke();
  }, 0.2, 10);

  // SKELETON (s): Vermis hooded skull & ribcage archer
  put(HER.SKELETON, (x, o) => {
    // skull cranium
    x.beginPath(); x.arc(0, -0.44, 0.46, PI, 0);
    x.lineTo(0.4, -0.12); x.lineTo(0.26, 0.1); x.lineTo(-0.26, 0.1); x.lineTo(-0.4, -0.12); x.closePath(); F(x, o);
    // bony mantle & ribcage silhouette
    poly(x, [[-0.64, 0.18], [0.64, 0.18], [0.54, 0.92], [0.22, 0.78], [0, 0.96], [-0.22, 0.78], [-0.54, 0.92]], o);
  }, x => {
    // deep hollow eye sockets, nasal triangle, teeth, rib bars
    circ(x, -0.19, -0.4, 0.12, false); circ(x, 0.19, -0.4, 0.12, false);
    poly(x, [[0, -0.26], [0.07, -0.12], [-0.07, -0.12]], false);
    x.lineWidth = 0.065;
    for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(i * 0.09, -0.02); x.lineTo(i * 0.09, 0.1); x.stroke(); }
    for (let r = 0; r < 3; r++) { const ry = 0.34 + r * 0.18; x.beginPath(); x.moveTo(-0.38, ry); x.lineTo(-0.08, ry + 0.04); x.moveTo(0.38, ry); x.lineTo(0.08, ry + 0.04); x.stroke(); }
  }, 0.2, 9);

  // WATCH (h): Horned kettle-helm hobgoblin watchman
  put(HER.WATCH, (x, o) => {
    // horned kettle-helm
    x.beginPath(); x.arc(0, -0.34, 0.5, PI, 0); x.lineTo(0.76, -0.24); x.lineTo(0.68, -0.12); x.lineTo(-0.68, -0.12); x.lineTo(-0.76, -0.24); x.closePath(); F(x, o);
    // curved iron horns
    poly(x, [[-0.4, -0.58], [-0.94, -0.96], [-0.66, -0.42]], o);
    poly(x, [[0.4, -0.58], [0.94, -0.96], [0.66, -0.42]], o);
    // armored cloak body
    poly(x, [[-0.56, -0.1], [0.56, -0.1], [0.74, 0.92], [-0.74, 0.92]], o);
  }, x => {
    x.lineWidth = 0.08;
    // dark helm brow shadow & stern eyes
    x.fillRect(-0.38, -0.1, 0.76, 0.26);
    x.beginPath(); x.moveTo(0, -0.82); x.lineTo(0, -0.18); x.moveTo(-0.36, 0.44); x.lineTo(0.36, 0.44); x.moveTo(0, 0.26); x.lineTo(0, 0.84); x.stroke();
  }, 0.2, 10);

  // JELLY (J): Alchemical oozing crown-slime
  put(HER.JELLY, (x, o) => {
    x.beginPath(); x.moveTo(-0.84, 0.68);
    x.quadraticCurveTo(-0.96, 0.05, -0.58, -0.44);
    x.quadraticCurveTo(-0.32, -0.98, 0, -0.82);
    x.quadraticCurveTo(0.34, -1.0, 0.62, -0.38);
    x.quadraticCurveTo(0.96, 0.08, 0.84, 0.68);
    x.quadraticCurveTo(0.45, 0.96, 0.14, 0.78);
    x.quadraticCurveTo(-0.12, 1.0, -0.42, 0.8);
    x.quadraticCurveTo(-0.7, 0.94, -0.84, 0.68); x.closePath(); F(x, o);
  }, x => {
    circ(x, -0.26, -0.12, 0.13, false); circ(x, 0.26, -0.12, 0.13, false);
    circ(x, -0.45, 0.34, 0.09, false); circ(x, 0.38, 0.4, 0.11, false); circ(x, 0.06, -0.48, 0.08, false);
  }, 0.18, 11);

  // JELLYLING (j): Leaping spore ooze droplet
  put(HER.JELLYLING, (x, o) => {
    x.beginPath(); x.moveTo(0, -0.92);
    x.quadraticCurveTo(0.76, -0.12, 0.68, 0.44);
    x.quadraticCurveTo(0.54, 0.88, 0, 0.84);
    x.quadraticCurveTo(-0.54, 0.88, -0.68, 0.44);
    x.quadraticCurveTo(-0.76, -0.12, 0, -0.92); x.closePath(); F(x, o);
  }, x => {
    circ(x, -0.2, 0.12, 0.11, false); circ(x, 0.2, 0.12, 0.11, false); circ(x, 0.0, 0.48, 0.08, false);
  }, 0.2, 10);

  // KNIGHT (K): Iconic Oakfrogs visored sallet/armet knight helm!
  put(HER.KNIGHT, (x, o) => {
    // flowing heraldic crest plume
    x.beginPath(); x.moveTo(-0.18, -0.78); x.quadraticCurveTo(-0.85, -1.04, -0.94, -0.44);
    x.quadraticCurveTo(-0.62, -0.58, -0.34, -0.46); x.closePath(); F(x, o);
    // domed armet helmet + pointed snout visor + scalloped gorget
    x.beginPath(); x.moveTo(-0.08, -0.92); x.quadraticCurveTo(0.62, -0.88, 0.64, -0.26);
    x.lineTo(0.92, 0.02); x.lineTo(0.56, 0.32); x.lineTo(0.76, 0.84);
    x.lineTo(0.26, 0.94); x.lineTo(-0.34, 0.92); x.lineTo(-0.76, 0.78);
    x.lineTo(-0.54, 0.18); x.quadraticCurveTo(-0.66, -0.62, -0.08, -0.92); x.closePath(); F(x, o);
  }, x => {
    // crisp visor eye slit, breathing holes, helm comb & gorget plates
    x.lineWidth = 0.09;
    x.beginPath(); x.moveTo(0.08, -0.2); x.lineTo(0.76, -0.04); x.stroke();
    x.lineWidth = 0.07;
    x.beginPath(); x.moveTo(-0.46, 0.22); x.lineTo(0.52, 0.3); x.moveTo(-0.54, 0.56); x.lineTo(0.62, 0.62); x.stroke();
    circ(x, 0.34, 0.1, 0.05, false); circ(x, 0.5, 0.12, 0.05, false); circ(x, -0.14, -0.02, 0.06, false);
  }, 0.2, 9);

  // IMP (i): Iconic Oakfrogs winged crimson little dragon-imp!
  put(HER.IMP, (x, o) => {
    // bat-wings spread wide
    poly(x, [[-0.1, -0.08], [-0.98, -0.78], [-0.88, 0.18], [-0.52, 0.02], [-0.36, 0.3]], o);
    poly(x, [[0.1, -0.08], [0.98, -0.78], [0.88, 0.18], [0.52, 0.02], [0.36, 0.3]], o);
    // horned imp head & curling body + barbed tail
    circ(x, 0, -0.34, 0.36, o);
    poly(x, [[-0.24, -0.58], [-0.46, -1.04], [-0.08, -0.66]], o);
    poly(x, [[0.24, -0.58], [0.46, -1.04], [0.08, -0.66]], o);
    x.beginPath(); x.moveTo(-0.34, -0.04); x.quadraticCurveTo(-0.42, 0.72, 0, 0.88);
    x.quadraticCurveTo(0.42, 0.72, 0.34, -0.04); x.closePath(); F(x, o);
    // barbed tail curl
    poly(x, [[0.22, 0.64], [0.76, 0.84], [0.92, 0.56], [0.64, 0.52]], o);
  }, x => {
    // fierce eyes & wing ribs
    poly(x, [[-0.22, -0.44], [-0.05, -0.34], [-0.18, -0.28]], false);
    poly(x, [[0.22, -0.44], [0.05, -0.34], [0.18, -0.28]], false);
    x.lineWidth = 0.07;
    x.beginPath(); x.moveTo(-0.26, -0.08); x.lineTo(-0.82, -0.48); x.moveTo(0.26, -0.08); x.lineTo(0.82, -0.48); x.stroke();
  }, 0.2, 12);

  // WOLF (d): Iconic Oakfrogs snarling heraldic dire-wolf!
  put(HER.WOLF, (x, o) => {
    // jagged mane + fierce pointed ears + long snarling muzzle
    poly(x, [[-0.78, -0.78], [-0.28, -0.54], [0.16, -0.96], [0.32, -0.42], [0.96, -0.14], [0.84, 0.16], [0.38, 0.18], [0.78, 0.42], [0.42, 0.54], [0.14, 0.9], [-0.24, 0.68], [-0.62, 0.9], [-0.88, 0.36], [-0.64, 0.08], [-0.94, -0.2]], o);
  }, x => {
    // fierce eye, snarling jaw cavity & fangs, mane fur strokes
    poly(x, [[0.06, -0.3], [0.34, -0.26], [0.18, -0.14]], false);
    poly(x, [[0.24, 0.08], [0.78, 0.14], [0.56, 0.36], [0.18, 0.24]], false);
    x.lineWidth = 0.07;
    x.beginPath(); x.moveTo(-0.52, -0.14); x.lineTo(-0.18, 0.16); x.moveTo(-0.46, 0.36); x.lineTo(-0.12, 0.52); x.stroke();
  }, 0.2, 9);

  // OGRE (O): Towering horned dungeon ogre-brute
  put(HER.OGRE, (x, o) => {
    // sweeping curved bull horns
    x.beginPath(); x.moveTo(-0.42, -0.46); x.quadraticCurveTo(-1.02, -0.62, -0.92, -1.04);
    x.quadraticCurveTo(-0.62, -0.74, -0.26, -0.68); x.closePath(); F(x, o);
    x.beginPath(); x.moveTo(0.42, -0.46); x.quadraticCurveTo(1.02, -0.62, 0.92, -1.04);
    x.quadraticCurveTo(0.62, -0.74, 0.26, -0.68); x.closePath(); F(x, o);
    // hulking broad shoulders & armored chest
    poly(x, [[-0.46, -0.64], [0.46, -0.64], [0.88, -0.06], [0.78, 0.88], [0.22, 0.96], [-0.22, 0.96], [-0.78, 0.88], [-0.88, -0.06]], o);
  }, x => {
    // heavy brow, burning slit eyes, tusks, iron chest straps
    x.lineWidth = 0.09;
    poly(x, [[-0.36, -0.34], [-0.1, -0.24], [-0.32, -0.18]], false);
    poly(x, [[0.36, -0.34], [0.1, -0.24], [0.32, -0.18]], false);
    x.beginPath(); x.moveTo(-0.34, 0.08); x.lineTo(0.34, 0.08); x.moveTo(-0.56, 0.32); x.lineTo(0.56, 0.74); x.moveTo(0.56, 0.32); x.lineTo(-0.56, 0.74); x.stroke();
  }, 0.2, 9);

  // WRAITH (W): Vermis tall hooded phantasm with weeping shroud
  put(HER.WRAITH, (x, o) => {
    x.beginPath(); x.moveTo(0, -1.06);
    x.quadraticCurveTo(0.62, -0.62, 0.56, -0.05);
    x.quadraticCurveTo(0.92, 0.34, 0.64, 0.94);
    x.lineTo(0.32, 0.68); x.lineTo(0.08, 1.0); x.lineTo(-0.12, 0.72);
    x.lineTo(-0.36, 0.98); x.lineTo(-0.68, 0.9);
    x.quadraticCurveTo(-0.92, 0.34, -0.56, -0.05);
    x.quadraticCurveTo(-0.62, -0.62, 0, -1.06); x.closePath(); F(x, o);
  }, x => {
    // hollow monastic hood void & vertical ghostly drapery ribs
    x.beginPath(); x.ellipse(0, -0.34, 0.24, 0.32, 0, 0, TAU); x.fill();
    x.lineWidth = 0.07;
    x.beginPath(); x.moveTo(-0.28, 0.18); x.lineTo(-0.36, 0.74); x.moveTo(0, 0.14); x.lineTo(0, 0.72); x.moveTo(0.28, 0.18); x.lineTo(0.34, 0.68); x.stroke();
  }, 0.2, 13);

  // CORPSE: Woodcut skull & crossed bones remains
  put(HER.CORPSE, (x, o) => {
    x.lineWidth = 0.22;
    x.beginPath(); x.moveTo(-0.78, -0.58); x.lineTo(0.78, 0.62); x.moveTo(0.78, -0.58); x.lineTo(-0.78, 0.62); x.stroke();
    circ(x, 0, -0.08, 0.42, o);
    poly(x, [[-0.24, 0.14], [0.24, 0.14], [0.2, 0.42], [-0.2, 0.42]], o);
  }, x => {
    circ(x, -0.16, -0.1, 0.11, false); circ(x, 0.16, -0.1, 0.11, false);
    poly(x, [[0, 0.04], [0.06, 0.16], [-0.06, 0.16]], false);
  }, 0.18, 4);

  // BOW: Medieval recurved warbow
  put(HER.BOW, (x, o) => {
    x.lineWidth = 0.18;
    x.beginPath(); x.moveTo(-0.25, -0.96); x.quadraticCurveTo(0.68, -0.48, 0.46, 0);
    x.quadraticCurveTo(0.68, 0.48, -0.25, 0.96); x.stroke();
    x.lineWidth = 0.07; x.beginPath(); x.moveTo(-0.24, -0.92); x.lineTo(-0.24, 0.92); x.stroke();
  }, null, 0.2, 6);

  // ARROW: Medieval broadhead arrow (pointing +X)
  put(HER.ARROW, (x, o) => {
    poly(x, [[0.98, 0], [0.32, -0.34], [0.46, 0], [0.32, 0.34]], o);
    poly(x, [[-0.94, -0.07], [0.5, -0.07], [0.5, 0.07], [-0.94, 0.07]], o);
    poly(x, [[-0.98, -0.28], [-0.52, -0.26], [-0.66, 0], [-0.52, 0.26], [-0.98, 0.28], [-0.82, 0]], o);
  }, null, 0.18, 8);

  // BOLT: Heavy iron crossbow quarrel (pointing +X)
  put(HER.BOLT, (x, o) => {
    poly(x, [[0.96, 0], [0.36, -0.24], [0.36, 0.24]], o);
    poly(x, [[-0.88, -0.11], [0.42, -0.11], [0.42, 0.11], [-0.88, 0.11]], o);
    poly(x, [[-0.96, -0.28], [-0.58, -0.1], [-0.58, 0.1], [-0.96, 0.28]], o);
  }, null, 0.18, 9);

  // SHIELD: Oakfrogs heraldic heater shield with gothic cross
  put(HER.SHIELD, (x, o) => {
    x.beginPath(); x.moveTo(-0.76, -0.88); x.lineTo(0.76, -0.88);
    x.quadraticCurveTo(0.84, 0.24, 0, 1.0);
    x.quadraticCurveTo(-0.84, 0.24, -0.76, -0.88); x.closePath(); F(x, o);
  }, x => {
    x.lineWidth = 0.11;
    x.beginPath(); x.moveTo(0, -0.68); x.lineTo(0, 0.72); x.moveTo(-0.5, -0.22); x.lineTo(0.5, -0.22); x.stroke();
    circ(x, 0, -0.22, 0.14, false);
  }, 0.2, 8);

  // MACE: Oakfrogs spiked morningstar mace
  put(HER.MACE, (x, o) => {
    poly(x, [[-0.09, -0.1], [0.09, -0.1], [0.11, 0.98], [-0.11, 0.98]], o);
    x.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU, r = i & 1 ? 0.36 : 0.72;
      const px = Math.cos(a) * r, py = -0.34 + Math.sin(a) * r;
      i ? x.lineTo(px, py) : x.moveTo(px, py);
    }
    x.closePath(); F(x, o);
  }, x => { circ(x, 0, -0.34, 0.16, false); }, 0.18, 7);

  // LANTERN: Medieval gothic iron watch-lantern
  put(HER.LANTERN, (x, o) => {
    poly(x, [[0, -1.0], [0.56, -0.44], [-0.56, -0.44]], o);
    poly(x, [[-0.46, -0.44], [0.46, -0.44], [0.36, 0.68], [-0.36, 0.68]], o);
    poly(x, [[-0.52, 0.68], [0.52, 0.68], [0.36, 0.92], [-0.36, 0.92]], o);
  }, x => {
    x.lineWidth = 0.08;
    x.beginPath(); x.moveTo(0, -0.36); x.lineTo(0, 0.6); x.moveTo(-0.26, -0.36); x.lineTo(-0.2, 0.6); x.moveTo(0.26, -0.36); x.lineTo(0.2, 0.6); x.stroke();
  }, 0.18, 13);

  // BRAZIER: Oakfrogs ornate gothic chalice-brazier
  put(HER.BRAZIER, (x, o) => {
    // chalice cup + stem + wide stepped base
    x.beginPath(); x.moveTo(-0.74, -0.68); x.lineTo(0.74, -0.68);
    x.quadraticCurveTo(0.68, 0.12, 0.16, 0.22); x.lineTo(0.18, 0.68);
    x.lineTo(0.62, 0.94); x.lineTo(-0.62, 0.94); x.lineTo(-0.18, 0.68);
    x.lineTo(-0.16, 0.22); x.quadraticCurveTo(-0.68, 0.12, -0.74, -0.68); x.closePath(); F(x, o);
    circ(x, 0, 0.44, 0.22, o);
  }, x => {
    x.lineWidth = 0.08;
    x.beginPath(); x.moveTo(-0.56, -0.44); x.lineTo(0.56, -0.44); x.moveTo(-0.34, -0.14); x.lineTo(0.34, -0.14); x.stroke();
  }, 0.18, 7);

  // FLAME: Woodcut curling medieval triple flame
  put(HER.FLAME, (x, o) => {
    x.beginPath(); x.moveTo(0, -1.04);
    x.quadraticCurveTo(0.46, -0.42, 0.28, -0.06);
    x.quadraticCurveTo(0.66, -0.38, 0.68, 0.16);
    x.quadraticCurveTo(0.68, 0.86, 0, 0.96);
    x.quadraticCurveTo(-0.68, 0.86, -0.68, 0.16);
    x.quadraticCurveTo(-0.66, -0.38, -0.28, -0.06);
    x.quadraticCurveTo(-0.46, -0.42, 0, -1.04); x.closePath(); F(x, o);
  }, x => {
    x.beginPath(); x.moveTo(0, -0.38); x.quadraticCurveTo(0.24, 0.18, 0, 0.68); x.quadraticCurveTo(-0.24, 0.18, 0, -0.38); x.fill();
  }, 0.16, 14);

  // KEG: Iron-hooped alchemical powder cask
  put(HER.KEG, (x, o) => {
    x.beginPath(); x.moveTo(-0.54, -0.84); x.lineTo(0.54, -0.84);
    x.quadraticCurveTo(0.92, 0, 0.54, 0.84); x.lineTo(-0.54, 0.84);
    x.quadraticCurveTo(-0.92, 0, -0.54, -0.84); x.closePath(); F(x, o);
  }, x => {
    x.lineWidth = 0.09;
    x.beginPath(); x.moveTo(-0.68, -0.42); x.lineTo(0.68, -0.42); x.moveTo(-0.68, 0.42); x.lineTo(0.68, 0.42);
    x.moveTo(-0.22, -0.22); x.lineTo(0.22, 0.22); x.moveTo(0.22, -0.22); x.lineTo(-0.22, 0.22); x.stroke();
  }, 0.2, 8);

  // SUNBURST: Iconic Oakfrogs 12-ray wavy medieval sunburst!
  put(HER.SUNBURST, (x, o) => {
    x.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU, r = i & 1 ? 0.44 : (i % 4 === 0 ? 1.04 : 0.86);
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i ? x.lineTo(px, py) : x.moveTo(px, py);
    }
    x.closePath(); F(x, o);
  }, x => { circ(x, 0, 0, 0.22, false); }, 0.15, 13);

  // ROSETTE: Oakfrogs 4-petal gothic Tudor rosette
  put(HER.ROSETTE, (x, o) => {
    for (let i = 0; i < 4; i++) {
      const a = i * PI / 2;
      circ(x, Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0.44, o);
      const b = a + PI / 4;
      poly(x, [[0, 0], [Math.cos(b - 0.2) * 0.5, Math.sin(b - 0.2) * 0.5], [Math.cos(b) * 0.94, Math.sin(b) * 0.94], [Math.cos(b + 0.2) * 0.5, Math.sin(b + 0.2) * 0.5]], o);
    }
  }, x => {
    circ(x, 0, 0, 0.22, false);
    x.lineWidth = 0.07;
    for (let i = 0; i < 4; i++) { const a = i * PI / 2; x.beginPath(); x.moveTo(Math.cos(a) * 0.22, Math.sin(a) * 0.22); x.lineTo(Math.cos(a) * 0.66, Math.sin(a) * 0.66); x.stroke(); }
  }, 0.16, 10);

  // THORN: Sweeping woodcut crescent slash arc edged with thorns
  put(HER.THORN, (x, o) => {
    x.beginPath(); x.arc(0, 0, 0.94, -PI * 0.44, PI * 0.44, false);
    x.quadraticCurveTo(0.42, 0, 0.18, -0.92); x.closePath(); F(x, o);
  }, x => {
    x.lineWidth = 0.07; x.beginPath(); x.arc(0.06, 0, 0.72, -PI * 0.34, PI * 0.34, false); x.stroke();
  }, 0.14, 12);

  // CROWN: Vermis spiked five-spire iron sovereign crown!
  put(HER.CROWN, (x, o) => {
    poly(x, [[-0.94, 0.72], [-1.02, -0.44], [-0.56, 0.06], [-0.46, -0.78], [-0.14, -0.02], [0, -1.04], [0.14, -0.02], [0.46, -0.78], [0.56, 0.06], [1.02, -0.44], [0.94, 0.72]], o);
  }, x => {
    x.lineWidth = 0.08;
    x.beginPath(); x.moveTo(-0.8, 0.42); x.lineTo(0.8, 0.42); x.stroke();
    circ(x, 0, 0.12, 0.1, false); circ(x, -0.48, 0.16, 0.08, false); circ(x, 0.48, 0.16, 0.08, false);
  }, 0.18, 12);

  // SKULL_BOSS: Colossal Vermis iron-masked Sovereign visage
  put(HER.SKULL_BOSS, (x, o) => {
    x.beginPath(); x.moveTo(0, -1.02); x.lineTo(0.68, -0.72); x.lineTo(0.84, -0.05);
    x.lineTo(0.56, 0.78); x.lineTo(0, 1.04); x.lineTo(-0.56, 0.78);
    x.lineTo(-0.84, -0.05); x.lineTo(-0.68, -0.72); x.closePath(); F(x, o);
  }, x => {
    // fierce iron-helm brow slit, hollow gaunt cheeks & jaw grill
    poly(x, [[-0.54, -0.32], [-0.12, -0.2], [-0.46, -0.06]], false);
    poly(x, [[0.54, -0.32], [0.12, -0.2], [0.46, -0.06]], false);
    poly(x, [[0, -0.08], [0.11, 0.16], [-0.11, 0.16]], false);
    x.lineWidth = 0.075;
    for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(i * 0.14, 0.38); x.lineTo(i * 0.12, 0.78); x.stroke(); }
  }, 0.2, 12);

  // CLOAK_WING: Tattered gothic tapestry drape for CAPS LORD robes
  put(HER.CLOAK_WING, (x, o) => {
    poly(x, [[-0.68, -0.94], [0.68, -0.94], [0.96, 0.88], [0.54, 0.56], [0.22, 0.98], [-0.04, 0.62], [-0.36, 0.96], [-0.62, 0.58], [-0.96, 0.88]], o);
  }, x => {
    x.lineWidth = 0.08;
    x.beginPath(); x.moveTo(-0.36, -0.76); x.lineTo(-0.52, 0.46); x.moveTo(0, -0.76); x.lineTo(0, 0.5); x.moveTo(0.36, -0.76); x.lineTo(0.52, 0.46); x.stroke();
  }, 0.2, 9);

  // KEY: Oakfrogs ornate medieval skeleton key
  put(HER.KEY, (x, o) => {
    circ(x, -0.56, 0, 0.42, o);
    poly(x, [[-0.22, -0.1], [0.96, -0.1], [0.96, 0.1], [-0.22, 0.1]], o);
    poly(x, [[0.46, 0.08], [0.92, 0.08], [0.92, 0.48], [0.74, 0.48], [0.74, 0.26], [0.62, 0.26], [0.62, 0.48], [0.46, 0.48]], o);
  }, x => { circ(x, -0.56, 0, 0.18, false); }, 0.18, 10);

  // SHARD: Faceted crystal / stone splinter
  put(HER.SHARD, (x, o) => {
    poly(x, [[0, -0.96], [0.46, -0.2], [0.26, 0.92], [-0.42, 0.36], [-0.32, -0.44]], o);
  }, x => {
    x.lineWidth = 0.07; x.beginPath(); x.moveTo(0, -0.76); x.lineTo(0.06, 0.62); x.stroke();
  }, 0.18, 8);

  // SPLAT: Woodcut ink/blood droplet splash
  put(HER.SPLAT, (x, o) => {
    circ(x, 0, 0, 0.52, o);
    circ(x, 0.62, -0.34, 0.22, o); circ(x, -0.58, 0.42, 0.2, o); circ(x, -0.44, -0.56, 0.16, o); circ(x, 0.52, 0.56, 0.14, o);
  }, null, 0.14, 4);
}

function buildAtlas() {
  const S = ATLAS, C = GCELL, N = GCOLS;
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  const cf = mk(), co = mk(), cg = mk();
  const xf = cf.getContext('2d', { willReadFrequently: true }), xo = co.getContext('2d', { willReadFrequently: true }), xg = cg.getContext('2d', { willReadFrequently: true });
  for (const x of [xf, xo, xg]) { x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.lineCap = 'round'; }
  const draw = (slot, ch, font, base, ow, gb) => {
    const cx = (slot % N) * C + C / 2, top = Math.floor(slot / N) * C, by = top + base * C;
    xf.font = xo.font = xg.font = font;
    xf.fillText(ch, cx, by);
    xo.lineWidth = ow; xo.strokeText(ch, cx, by); xo.fillText(ch, cx, by);
    xg.shadowColor = '#fff'; xg.shadowBlur = gb; xg.fillText(ch, cx, by); xg.fillText(ch, cx, by); xg.shadowBlur = 0;
    const m = xf.measureText(ch);
    const l = m.actualBoundingBoxLeft || 0, r = m.actualBoundingBoxRight || 0, a = m.actualBoundingBoxAscent || 0, d = m.actualBoundingBoxDescent || 0;
    MET[slot * 4] = ((r - l) / 2) / C; MET[slot * 4 + 1] = (base * C + (d - a) / 2 - C / 2) / C; MET[slot * 4 + 2] = (l + r) / C; MET[slot * 4 + 3] = (a + d) / C;
  };
  const mono = `600 66px ${FONTS.mono}`, bold = `800 68px ${FONTS.mono}`;
  const gothWorld = `400 64px ${FONTS.goth}`, gothAct = `400 72px ${FONTS.goth}`, serifAct = `700 68px ${FONTS.serif}`;
  // World slots 1..94: blackletter for letters (case wards & Caps Lord slabs!), mono for symbols
  for (let c = 33; c < 127; c++) {
    const ch = String.fromCharCode(c), isL = (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
    draw(c - 32, ch, isL ? gothWorld : mono, isL ? 0.77 : 0.76, C * 0.1, C * 0.1);
  }
  GL_EXTRA.forEach((ch, i) => draw(95 + i, ch, mono, 0.76, C * 0.1, C * 0.1));
  const cell = s => [(s % N) * C, Math.floor(s / N) * C];
  { const [x, y] = cell(SLOT.SOLID); for (const g of [xf, xo, xg]) g.fillRect(x + 2, y + 2, C - 4, C - 4); }
  { const [x, y] = cell(SLOT.DOT); for (const g of [xf, xo, xg]) { g.beginPath(); g.arc(x + C / 2, y + C / 2, C * 0.42, 0, TAU); g.fill(); } }
  { const [x, y] = cell(SLOT.RING); for (const g of [xf, xo, xg]) { g.lineWidth = C * 0.08; g.beginPath(); g.arc(x + C / 2, y + C / 2, C * 0.38, 0, TAU); g.stroke(); } }
  { const [x, y] = cell(SLOT.SOFT); for (const g of [xf, xo, xg]) { const gr = g.createRadialGradient(x + C / 2, y + C / 2, 0, x + C / 2, y + C / 2, C * 0.48); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, y, C, C); g.fillStyle = '#fff'; } }
  // Actor & callout slots 121..214: Blankenburg blackletter for A-Z, a-z, 0-9, &; EB Garamond / mono for brackets & marks
  for (let c = 33; c < 127; c++) {
    const ch = String.fromCharCode(c);
    const isAlnum = (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || (c >= 48 && c <= 57) || ch === '&';
    const isBrk = '[]{}()<>+-=|/\\'.includes(ch);
    draw(120 + c - 32, ch, isAlnum ? gothAct : isBrk ? bold : serifAct, isAlnum ? 0.78 : 0.76, C * 0.16, C * 0.18);
  }
  for (let i = 0; i < 24; i++) draw(215 + i, RUNES[i], `66px ${FONTS.rune}`, 0.76, C * 0.15, C * 0.18);
  SYMS.forEach((ch, i) => draw(239 + i, ch, bold, 0.76, C * 0.15, C * 0.18));
  // Custom Oakfrogs × Vermis procedural woodcut heraldry sheet!
  paintHeraldry(xf, xo, xg, C, N);
  const df = xf.getImageData(0, 0, S, S).data, dO = xo.getImageData(0, 0, S, S).data, dg = xg.getImageData(0, 0, S, S).data;
  const out = new Uint8Array(S * S * 4);
  for (let i = 0, j = 3; i < S * S; i++, j += 4) { const k = i * 4; out[k] = df[j]; out[k + 1] = dO[j]; out[k + 2] = dg[j]; out[k + 3] = 255; }
  const gl = R.gl;
  R.font = texNew(S, S, gl.LINEAR_MIPMAP_LINEAR, out); gl.generateMipmap(gl.TEXTURE_2D);
}
function glLevel(w, h) {
  const gl = R.gl;
  for (const k of ['mapTex', 'decalTex', 'lightTex']) if (R[k]) gl.deleteTexture(R[k]);
  R.mw = w; R.mh = h; R.lw = w * CPTX; R.lh = h * CPTY;
  R.mapTex = texNew(w, h, gl.NEAREST); R.decalTex = texNew(R.lw, R.lh, gl.NEAREST); R.lightTex = texNew(R.lw, R.lh, gl.LINEAR);
  if (R.lightFB) gl.deleteFramebuffer(R.lightFB);
  R.lightFB = fbFor(R.lightTex);
}
function glUpload(tex, w, h, data) { const gl = R.gl; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, data); }
const LBUF = { P: new Float32Array(48 * 4), C: new Float32Array(48 * 4), D: new Float32Array(48 * 4), n: 0 };
const RIP = new Float32Array(16);

function glFrame(V) {
  const gl = R.gl, pal = V.pal;
  gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.lightFB); gl.viewport(0, 0, R.lw, R.lh);
  let p = R.pLight; gl.useProgram(p.p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.mapTex); gl.uniform1i(p.u.uMap, 0);
  gl.uniform2f(p.u.uMapSize, R.mw, R.mh); gl.uniform3fv(p.u.uAmb, V.amb); gl.uniform1i(p.u.uN, LBUF.n);
  gl.uniform4fv(p.u.uLP, LBUF.P); gl.uniform4fv(p.u.uLC, LBUF.C); gl.uniform4fv(p.u.uLD, LBUF.D);
  gl.bindVertexArray(R.vaoEmpty); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.sceneFB); gl.viewport(0, 0, R.W, R.H);
  p = R.pWorld; gl.useProgram(p.p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.mapTex); gl.uniform1i(p.u.uMap, 0);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.lightTex); gl.uniform1i(p.u.uLight, 1);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, R.decalTex); gl.uniform1i(p.u.uDecal, 2);
  gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, R.font); gl.uniform1i(p.u.uFont, 3);
  gl.uniform2f(p.u.uRes, R.W, R.H); gl.uniform2f(p.u.uCam, V.cx, V.cy); gl.uniform2f(p.u.uMapSize, R.mw, R.mh);
  gl.uniform1f(p.u.uZoom, V.zoom); gl.uniform1f(p.u.uRot, V.rot); gl.uniform1f(p.u.uTime, V.time); gl.uniform1f(p.u.uBeat, V.beat);
  gl.uniform1f(p.u.uExit, V.exit); gl.uniform1f(p.u.uPrev, V.wave[4]);
  for (const k of ['Paper', 'Ink', 'FA', 'FB', 'Wall', 'WallInk', 'Acc', 'Acc2', 'Sh', 'VA', 'VB', 'LampC']) gl.uniform3fv(p.u['u' + k], pal.c[k]);
  gl.uniform1i(p.u.uStyle, pal.style); gl.uniform1i(p.u.uVoid, pal.void); gl.uniform3fv(p.u.uSky, V.sky); gl.uniform1f(p.u.uAir, V.air); gl.uniform4f(p.u.uWave, V.wave[0], V.wave[1], V.wave[2], V.wave[3]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const drawS = l => {
    if (!SBn[l]) return; const q = R.pSpr; gl.useProgram(q.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.font); gl.uniform1i(q.u.uFont, 0);
    gl.uniform2f(q.u.uRes, R.W, R.H); gl.uniform2f(q.u.uCam, V.cx, V.cy); gl.uniform1f(q.u.uZoom, V.zoom); gl.uniform1f(q.u.uRot, V.rot); gl.uniform1f(q.u.uLift, l === 1 ? 1 / (1 - 0.45 / CAMH) : 1);
    gl.bindVertexArray(R.spr.vao); gl.bindBuffer(gl.ARRAY_BUFFER, R.spr.buf); gl.bufferData(gl.ARRAY_BUFFER, SB[l].subarray(0, SBn[l] * SPR_FLOATS), gl.STREAM_DRAW);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, SBn[l]);
  };
  const drawF = l => {
    if (!FBn[l]) return; const q = R.pFx; gl.useProgram(q.p);
    gl.uniform2f(q.u.uRes, R.W, R.H); gl.uniform2f(q.u.uCam, V.cx, V.cy); gl.uniform1f(q.u.uZoom, V.zoom); gl.uniform1f(q.u.uRot, V.rot); gl.uniform3fv(q.u.uInkC, pal.c.Ink);
    gl.bindVertexArray(R.fx.vao); gl.bindBuffer(gl.ARRAY_BUFFER, R.fx.buf); gl.bufferData(gl.ARRAY_BUFFER, FB[l].subarray(0, FBn[l] * FX_FLOATS), gl.STREAM_DRAW);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, FBn[l]);
  };
  drawS(0); drawF(0); drawS(1); drawF(1); drawS(2);
  // bloom
  gl.disable(gl.BLEND); gl.bindVertexArray(R.vaoEmpty);
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.bloomFA); gl.viewport(0, 0, R.bw, R.bh);
  p = R.pBright; gl.useProgram(p.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.sceneTex); gl.uniform1i(p.u.uTex, 0);
  gl.uniform2f(p.u.uOut, R.bw, R.bh); gl.uniform1f(p.u.uThr, V.post.thr || 0.5); gl.drawArrays(gl.TRIANGLES, 0, 3);
  p = R.pBlur; gl.useProgram(p.p); gl.uniform1i(p.u.uTex, 0); gl.uniform2f(p.u.uOut, R.bw, R.bh);
  for (let it = 0; it < 2; it++) {
    const sp = it ? 2.2 : 1.2;
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.bloomFB); gl.bindTexture(gl.TEXTURE_2D, R.bloomA); gl.uniform2f(p.u.uDir, sp / R.bw, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.bloomFA); gl.bindTexture(gl.TEXTURE_2D, R.bloomB); gl.uniform2f(p.u.uDir, 0, sp / R.bh); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // post
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, R.W, R.H);
  p = R.pPost; gl.useProgram(p.p); const P_ = V.post;
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.sceneTex); gl.uniform1i(p.u.uScene, 0);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.bloomA); gl.uniform1i(p.u.uBloom, 1);
  gl.uniform2f(p.u.uRes, R.W, R.H); gl.uniform2f(p.u.uFocus, P_.fx, P_.fy); gl.uniform1f(p.u.uTime, V.time);
  gl.uniform1f(p.u.uAb, P_.ab * R.dpr); gl.uniform1f(p.u.uFlash, P_.flash); gl.uniform1f(p.u.uInv, P_.inv); gl.uniform1f(p.u.uSpeed, P_.speed);
  gl.uniform1f(p.u.uDesat, P_.desat); gl.uniform1f(p.u.uVig, P_.vig); gl.uniform1f(p.u.uBloomK, P_.bloom); gl.uniform1f(p.u.uScan, P_.scan);
  gl.uniform3fv(p.u.uFlashCol, P_.flashCol); gl.uniform3fv(p.u.uInkC, pal.c.Ink); gl.uniform4fv(p.u.uRip, RIP);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
