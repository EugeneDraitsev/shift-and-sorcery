// ===== renderer: WebGL2 ASCII world (fantasy) =====
const CPTX = 4, CPTY = 3;              // ASCII cells per tile
const ATLAS = 2048, GCELL = 112, GCOLS = 18;
// world extras: codes 128.. (slots 95..)
const GL_EXTRA = ['█', '▓', '▒', '░', '♣', '♠', '≈', '•', '·', '¥', '†', '◆', '▲', '▼', '◀', '▶', '×', '°', '⇧'];
const RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
const SYMS = ['♣', '♠', '♥', '♦', '☼', '†', '‡', '¥', '≈', '•', '·', '°', '¤', '×', '÷', '§', '¶', '«', '»', '▲', '▼', '◄', '►', '■', '●', '○', '◆', '▓', '▒', '░', '█', '─', '│', '┌', '┐', '└', '┘', '═', '║', '╔', '╗', '╚', '╝', '⇧', '✦'];
const SLOT = { SOLID: 114, DOT: 115, RING: 116, SOFT: 117 };
const CAMH = 14;
const FONTS = {
  mono: "'JetBrains Mono','DejaVu Sans Mono',Menlo,Consolas,'Segoe UI Symbol',monospace",
  rune: "'Noto Sans Runic','Segoe UI Historic','Segoe UI Symbol',serif"
};
const MET = new Float32Array(330 * 4);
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
  float s=self?0.6:shadow(p,lp.xy);L+=uLC[i].rgb*exp(-BR*dd*0.085)*1.15*uLC[i].a*att*s;}
 float ao=1.0;
 if(!self){ivec2 t=ivec2(floor(p));
  for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++){if(dx==0&&dy==0)continue;vec2 bm=vec2(t+ivec2(dx,dy));
   if(opq(bm+0.5)){vec2 q=clamp(p,bm,bm+1.0);ao=min(ao,0.55+0.45*smoothstep(0.0,0.75,length(p-q)));}}}
 o=vec4(min(L*0.5,vec3(1.0)),ao);}`;

function FS_WORLD() {
  return `#version 300 es
precision highp float;precision highp int;
uniform vec2 uRes,uCam,uMapSize;uniform float uZoom,uRot,uTime,uBeat,uExit,uPrev;
uniform sampler2D uMap,uLight,uDecal,uFont;
uniform vec3 uPaper,uInk,uFA,uFB,uWall,uWallInk,uAcc,uAcc2,uSh,uVA,uVB,uLampC;
uniform int uStyle,uVoid;uniform vec4 uWave;uniform vec3 uSky;uniform float uAir;
out vec4 o;
// Rayleigh: scattering ~ 1/lambda^4 -> (440/680)^4, (440/550)^4, 1 for R,G,B
const vec3 BR=vec3(0.175,0.41,1.0);
#define CX ${CPTX}
#define CY ${CPTY}
const vec2 CPT=vec2(${CPTX}.0,${CPTY}.0);
const float GC=${GCELL}.0/${ATLAS}.0;
const int SM[95]=int[95](${SHIFTMAP.join(',')});
vec2 rot2(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
float h21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}
int TT(ivec2 t){if(t.x<0||t.y<0||t.x>=int(uMapSize.x)||t.y>=int(uMapSize.y))return 0;return int(texelFetch(uMap,t,0).r*255.0+0.5);}
int slotOf(int c){if(c<128)return c-32;if(c<200)return c-33;return c+15;}
float G(int c,vec2 lc,vec2 gx,vec2 gy){int s=slotOf(c);vec2 base=vec2(float(s%${GCOLS}),float(s/${GCOLS}))*GC;
 vec2 k=vec2(0.62,0.86);vec2 g=vec2(0.5,0.53)+(lc-0.5)*k;return textureGrad(uFont,base+g*GC,gx*k*GC,gy*k*GC).r;}
int SHF(int c){return (c>=32&&c<127)?SM[c-32]:c;}
bool wallish(int t){return t==2||t==0||t==15;}
float luma(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
int rune(float h){return 200+int(h*23.99);}
const float ZT=1.15,ZE=-2.6,CAMH=${CAMH}.0,SFAR=1.5;
float HT(ivec2 t){
 if(t.x<0||t.y<0||t.x>=int(uMapSize.x)||t.y>=int(uMapSize.y))return -99.0;
 vec4 m=texelFetch(uMap,t,0);int k=int(m.r*255.0+0.5);
 if(k==0||k==11)return -99.0;
 if(k==2)return ZT;if(k==3)return 1.0;if(k==5)return 0.42;
 if(k==15)return 0.95*clamp((1.0-m.b)/0.04,0.0,1.0)*clamp(m.b/0.06,0.0,1.0);
 if(k==8||k==9){float s=distance(vec2(t)+0.5,uWave.xy)<uWave.z?uWave.w:uPrev;return ((k==8)==(s<0.5))?0.8:0.0;}
 return 0.0;}
float floorPat(vec2 w,ivec2 ti,float h){
 if(uStyle==0){float row=floor(w.y);float off=h21(vec2(row,7.0))*6.0;return 0.25+0.5*h21(vec2(floor((w.x+off)/4.0),row));}
 if(uStyle==1){return 0.3+0.25*mod(float(ti.x+ti.y),2.0)+0.15*h;}
 if(uStyle==2){return 0.25+0.55*h21(floor(w*1.2));}
 if(uStyle==3){return 0.3+0.35*h21(floor(w/2.0));}
 if(uStyle==4){return 0.2+0.2*mod(float(ti.x+ti.y),2.0);}
 if(uStyle==5){return 0.2+0.6*h21(floor(w*0.8));}
 if(uStyle==6){return 0.25+mod(floor(w.x/2.0)+floor(w.y),2.0)*0.3;}
 if(uStyle==7){return 0.2+0.6*h21(floor(w*1.5));}
 if(uStyle==8){vec2 q=fract(w/3.0)-0.5;float d=abs(q.x)+abs(q.y);return (d>0.3&&d<0.4)?0.95:0.25;}
 if(uStyle==9){vec2 q=fract(w/2.0);float e=step(0.07,q.x)*step(q.x,0.93)*step(0.1,q.y)*step(q.y,0.9);return e>0.5?0.25:0.8;}
 return 0.3;}
int floorGlyph(vec2 w,ivec2 ci,ivec2 ti,ivec2 sb,float h,float h2){
 if(uStyle==0){float row=floor(w.y);float off=h21(vec2(row,7.0))*6.0;float fx=fract((w.x+off)/4.0);
  if(fx<0.0625)return 124;if(sb.y==CY-1)return h<0.55?95:32;return h<0.12?44:(h<0.5?61:(h<0.56?46:32));}
 if(uStyle==1){if(sb.x==0&&sb.y==0)return 43;if(sb.y==0)return h<0.6?45:32;if(sb.x==0)return h<0.6?124:32;return h<0.08?42:(h<0.16?46:32);}
 if(uStyle==2){return h<0.3?111:(h<0.38?79:(h<0.55?46:(h<0.62?96:32)));}
 if(uStyle==3){bool gx=(ti.x&1)==0&&sb.x==0;bool gy=(ti.y&1)==0&&sb.y==0;if(gx&&gy)return 43;if(gx)return 124;if(gy)return 61;return h<0.22?46:32;}
 if(uStyle==4){if(sb.x==0&&sb.y==0)return 43;if(h<0.05)return rune(h2);return h<0.2?46:32;}
 if(uStyle==5){return h<0.28?46:(h<0.38?44:(h<0.45?58:(h<0.5?59:(h<0.53?34:32))));}
 if(uStyle==6){bool ex=(ti.x&1)==0&&sb.x==0;bool ey=sb.y==0;if(ex&&ey)return 43;if(ex)return 124;if(ey)return 45;return h<0.45?61:32;}
 if(uStyle==7){return h<0.3?46:(h<0.4?44:(h<0.47?58:(h<0.51?111:(h<0.55?39:32))));}
 if(uStyle==8){vec2 q=fract(w/3.0)-0.5;float d=abs(q.x)+abs(q.y);if(d>0.3&&d<0.4)return (q.x*q.y>0.0)?92:47;if(d<0.08)return 42;return h<0.25?46:(h<0.32?120:32);}
 if(uStyle==9){vec2 q=fract(w/2.0);ivec2 k=ivec2(floor(w/2.0));bool bx=q.x<0.13||q.x>0.87,by=q.y<0.17||q.y>0.83;
  if(bx&&by)return 43;if(bx)return 124;if(by)return 45;int lx=ci.x-k.x*CX*2,ly=ci.y-k.y*CY*2;
  if(lx==2&&ly==2)return 97+int(h21(vec2(k))*26.0);return h<0.1?46:32;}
 return 46;}
void main(){
 vec2 sp=gl_FragCoord.xy-0.5*uRes;sp.y=-sp.y;
 vec2 w0=uCam+rot2(sp,uRot)/uZoom;vec2 rd=w0-uCam;
 vec2 gx=dFdx(w0*CPT),gy=dFdy(w0*CPT);
 // 2.5D: march the view ray (camera CAMH above the screen centre) through the tile heightfield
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
 ivec2 lci=kind==1?clamp(ivec2(floor((w+nrm*0.08)*CPT)),ivec2(0),ivec2(uMapSize*CPT)-1):ci;
 vec4 L=inMap?texelFetch(uLight,lci,0):vec4(0.0,0.0,0.0,1.0);vec3 lt=L.rgb*2.0*L.a;float lum=luma(lt);
 vec4 dc=(inMap&&kind==0)?texelFetch(uDecal,ci,0):vec4(0);
 float h=h21(cell),h2=h21(cell+31.7),h3=h21(cell*1.7+5.1);
 float dW=distance(cc,uWave.xy);float sh=dW<uWave.z?uWave.w:uPrev;
 float front=(uWave.z>0.0&&uWave.z<140.0)?exp(-pow((dW-uWave.z)*1.3,2.0)):0.0;
 vec3 bg=uPaper,gc=uInk;int code=32;float ga=1.0;bool ns=false;bool flr=false;
 if(kind==1){
  int ts=TT(tp);t=-1;
  vec2 scf=vec2((xf?w.y:w.x)*4.0,hz*3.0+64.0);lc=fract(scf);lc.y=1.0-lc.y;h=h21(floor(scf)+vec2(float(face)*17.0,3.0));
  float fsh=xf?(stp.x<0?0.82:0.66):(stp.y<0?1.0:0.5);
  float fz=clamp(hz/max(hT,0.3),0.0,1.0);
  vec3 wc=uWall,wi=uWallInk;
  if(ts==15){wc=vec3(0.2,0.17,0.14);wi=vec3(0.8,0.72,0.58);}
  else if(ts==3){wc=mix(uPaper,uAcc,0.4);wi=mix(uAcc,vec3(1.0),0.45);}
  else if(ts==5){wc=uAcc2*0.3;wi=uAcc2;}
  else if(ts==8||ts==9){vec3 pc=ts==8?uAcc:uAcc2;wc=pc*0.35;wi=pc*1.2;}
  if(hz<0.0){float d=clamp(hz/ZE,0.0,1.0);float f=(1.0-d)*(1.0-d);
   code=h<0.3?61:(h<0.5?45:(h<0.62?126:(h<0.72?58:32)));
   float rim=smoothstep(0.16,0.0,d);bg=mix(uPaper,wc,0.5)*(0.6+1.1*rim)*f*fsh*(0.6+0.8*lum);gc=mix(wi,uFB,0.5)*(0.7+1.4*rim)*f*fsh*(0.5+lum);if(rim>0.5)code=h<0.5?61:35;}
  else{code=h<0.62?124:(h<0.8?33:(h<0.92?58:105));
   bg=wc*(0.42+0.5*fz)*fsh*(0.8+0.7*lum);gc=wi*(0.5+0.8*fz)*fsh*(0.65+1.2*lum);
   if(fz>0.84){gc*=1.5;bg*=1.3;code=61;}}
  ns=true;
 }else if(t==0){
  if(uVoid==0){float tr=h21(floor(cell/vec2(2.0,1.0)));code=tr<0.5?132:(tr<0.72?133:(tr<0.8?34:(tr<0.86?44:32)));
   float sw=0.75+0.25*sin(uTime*1.3+cell.x*0.21+cell.y*0.13);gc=mix(uVA,uVB,h)*sw;bg=uPaper*0.55;}
  else if(uVoid==1){code=h<0.025?42:(h<0.07?46:(h<0.08?43:32));gc=mix(uVA,uVB,h2)*(0.45+0.55*sin(uTime*2.5+h*60.0));bg=uPaper*0.5;}
  else if(uVoid==2){code=h<0.012?46:32;gc=uVA*0.4;bg=uPaper*0.35;}
  else if(uVoid==3){float f=sin(w.x*1.3+uTime*1.5)+sin(w.y*1.7-uTime*1.1)+sin((w.x+w.y)*0.7+uTime*0.8);
   code=f>1.0?134:(f>0.0?126:(f>-1.0?45:46));gc=mix(uVA,uVB,clamp(f*0.3+0.5,0.0,1.0))*1.25;bg=uVB*(0.18+0.08*sin(uTime*2.0+f));}
  else if(uVoid==4){vec2 q=vec2(cell.x,cell.y+floor(uTime*1.2));float r=h21(floor(q*vec2(1.0,0.5)));
   code=r<0.04?rune(h2):(r<0.08?46:32);gc=mix(uVA,uVB,h2)*(0.35+0.65*fract(uTime*0.25+r*7.0));bg=uPaper*0.45;}
  else if(uVoid==5){code=h<0.4?37:(h<0.6?58:(h<0.7?59:32));gc=uVA*(0.35+0.35*h2);bg=uVB;}
  else if(uVoid==6){float f=sin(w.x*0.4+uTime*0.3)*sin(w.y*0.5+uTime*0.2)+0.3*sin(w.x*1.3-uTime);
   code=f>0.3?126:(f>0.0?45:(f>-0.3?46:32));gc=mix(uVA,uVB,f*0.5+0.5);bg=uPaper*0.7;}
  else{float f=sin(w.x*1.1+uTime*1.2)+sin(w.y*1.4+uTime*0.9);code=f>1.0?134:(f>0.0?126:46);gc=mix(uVA,uVB,f*0.25+0.5);bg=uVB*0.3;}
  if(pitHole){gc*=0.22;bg*=0.12;}
  ns=true;
 }else if(t==2||t==15){
  bool e=(sb.x==0&&!wallish(TT(ti+ivec2(-1,0))))||(sb.x==CX-1&&!wallish(TT(ti+ivec2(1,0))))||(sb.y==0&&!wallish(TT(ti+ivec2(0,-1))))||(sb.y==CY-1&&!wallish(TT(ti+ivec2(0,1))));
  float lit=0.32+1.35*lum;
  if(t==15){code=e?35:(h<0.5?129:37);bg=vec3(0.16,0.14,0.12)*(0.6+0.6*lum);gc=vec3(0.75,0.68,0.55)*lit;if(st<0.25&&fract(uTime*8.0)<0.5)gc*=0.5;}
  else if(uStyle==8){float bh=h21(vec2(float(ci.x),floor(float(ci.y)/3.0)));int pk=int(bh*5.0);
   code=pk==0?124:pk==1?108:pk==2?73:pk==3?49:105;gc=mix(uWallInk,vec3(bh,0.4+0.4*h,1.0-bh),0.35)*lit;bg=uWall*(0.6+0.4*h)*(0.7+0.5*lum);}
  else if(uStyle==3||uStyle==7){code=e?(uStyle==3?129:37):(h<0.5?130:58);bg=uWall*(0.7+0.5*lum);gc=uWallInk*lit*(e?1.0:0.6);}
  else if(uStyle==1){code=e?35:(h<0.3?42:32);bg=uWall*(0.7+0.6*lum);gc=uWallInk*lit*(e?1.2:0.7);}
  else{code=e?35:(h<0.45?35:(h<0.7?61:32));bg=uWall*(e?1.0:0.65)*(0.65+0.6*lum);gc=uWallInk*lit*(e?1.0:0.55);}
 }else if(t==3){
  bg=mix(uPaper,uAcc,0.25)*(0.6+0.8*lum);float k=fract((cell.x*0.6-cell.y)/9.0+uTime*0.05);
  code=k<0.13?47:(h<0.12?42:(h<0.3?46:32));gc=mix(uAcc,vec3(1.0),0.4)*(0.5+lum);
 }else if(t==5){
  bool l_=TT(ti+ivec2(-1,0))==5,r_=TT(ti+ivec2(1,0))==5,u_=TT(ti+ivec2(0,-1))==5,d_=TT(ti+ivec2(0,1))==5;
  bool ex=(sb.x==0&&!l_)||(sb.x==CX-1&&!r_);bool ey=(sb.y==0&&!u_)||(sb.y==CY-1&&!d_);
  vec3 m=uAcc2;bg=m*0.22*(0.5+0.9*lum);gc=m*(0.35+1.3*lum);
  if(ex&&ey)code=43;else if(ex)code=124;else if(ey)code=45;else{code=(uStyle==3||uStyle==5||uStyle==7)?((((ci.x+ci.y)&1)==0)?120:32):61;gc*=0.6;}
 }else if(t==6){
  int dir=par;if(sh>0.5)dir=(dir+2)%4;
  vec2 dv=dir==0?vec2(1,0):dir==1?vec2(0,1):dir==2?vec2(-1,0):vec2(0,-1);
  bool side=(dir==0||dir==2)?((sb.y==0&&TT(ti+ivec2(0,-1))!=6)||(sb.y==CY-1&&TT(ti+ivec2(0,1))!=6)):((sb.x==0&&TT(ti+ivec2(-1,0))!=6)||(sb.x==CX-1&&TT(ti+ivec2(1,0))!=6));
  bg=uWall*0.7*(0.6+0.5*lum);ns=true;
  if(side){code=(((ci.x+ci.y+int(uTime*8.0))&3)<2)?61:45;gc=uWallInk*(0.8+1.2*lum);}
  else{float al=dot(cc,dv)*3.0-uTime*5.0*3.0;float f=fract(al/4.0);code=f<0.3?(dir==0?62:dir==2?60:dir==1?118:94):(f<0.55?(dir==0||dir==2?45:124):32);gc=mix(uAcc,vec3(1.0),0.3)*(1.15+0.6*sin(al*0.8));}
 }else if(t==7){
  float f=sin(w.x*3.0+uTime*4.0)+sin(w.y*2.6-uTime*3.0);
  bg=mix(vec3(0.35,0.04,0.02),vec3(0.9,0.25,0.03),0.5+0.25*f);code=f>0.8?134:(f>-0.2?126:(h<0.5?42:46));gc=mix(vec3(1.0,0.85,0.3),vec3(1.0,0.4,0.1),h)*1.3;ns=true;
 }else if(t==8||t==9){
  bool lower=t==8;bool solid=lower?(sh<0.5):(sh>0.5);vec3 pc=lower?uAcc:uAcc2;
  bool e=(sb.x==0&&TT(ti+ivec2(-1,0))!=t)||(sb.x==CX-1&&TT(ti+ivec2(1,0))!=t)||(sb.y==0&&TT(ti+ivec2(0,-1))!=t)||(sb.y==CY-1&&TT(ti+ivec2(0,1))!=t);
  code=(lower?97:65)+int(h*25.99);ns=true;
  if(solid){bg=pc*(0.25+0.35*lum);gc=pc*(0.9+0.6*sin(uTime*3.0+h*9.0)*0.3);if(e){code=35;gc=pc*1.3;}}
  else{bg=uPaper+pc*0.06;gc=pc*0.6;ga=0.22;if(e){code=((ci.x+ci.y)&1)==0?43:46;gc=pc*0.95;ga=0.75;}}
 }else if(t==11){
  bool edge=(sb.x==0&&TT(ti+ivec2(-1,0))!=11)||(sb.x==CX-1&&TT(ti+ivec2(1,0))!=11)||(sb.y==0&&TT(ti+ivec2(0,-1))!=11)||(sb.y==CY-1&&TT(ti+ivec2(0,1))!=11);
  bg=vec3(0.0);gc=uFB*0.5*(0.3+lum);code=edge?131:(h<0.02?46:32);ns=true;
 }else{
  flr=true;float p=floorPat(w,ti,h);vec3 fa=mix(uFA,uFB,p);
  bg=uPaper+fa*lt*0.08;gc=fa*(0.16+lt*1.55);ga=clamp(0.4+lum*1.5,0.0,1.0);
  code=floorGlyph(w,ci,ti,sb,h,h2);
  if(t==4&&h2<0.24){code=h3<0.5?47:42;gc=mix(uAcc,vec3(1.0),0.4)*(0.4+lum);}
  if(t==10){bg=mix(bg,vec3(0.6,0.08,0.04),clamp(st*0.6,0.0,0.6));float thr=0.34+st*0.6;if(h2<thr){int cs[5]=int[5](47,92,95,96,118);code=cs[int(h3*4.99)];gc=mix(vec3(0.95,0.72,0.45),vec3(1.0,0.22,0.12),clamp(st*1.4,0.0,1.0))*(0.5+1.2*lum+st*0.8);ga=1.0;ns=true;}
   bg*=0.7;if(st>0.02)lc+=vec2(sin(uTime*70.0+h*20.0),cos(uTime*63.0+h2*20.0))*0.08*st;}
  if(t==12&&uExit>0.5){float pu=0.5+0.5*sin(uTime*6.0-float(ci.x+ci.y)*0.6);bg=uAcc*0.25*pu;code=((ci.x+ci.y)&1)==0?62:46;gc=mix(uAcc,vec3(1.0),0.5*pu)*1.6;ns=true;ga=1.0;}
 }
 if(dc.a>0.04&&(t==1||t==4||t==6||t==10||t==12||t==13||t==14)){
  float cov=dc.a;bool soot=luma(dc.rgb)<0.1;bool ice=dc.b>dc.r*1.3;
  bg=mix(bg,dc.rgb*(soot?1.0:0.35),clamp(cov*1.2,0.0,0.85));
  if(cov>0.2&&h3<cov*1.25){int gs[6]=int[6](44,59,37,38,42,39);code=soot?(h<0.5?129:35):ice?(h<0.5?42:43):gs[int(h2*5.99)];gc=soot?vec3(0.12,0.1,0.09):dc.rgb*(0.7+lum*0.8);ga=1.0;ns=true;}
 }
 if(sh>0.5&&t!=0){bg=mix(bg,bg+uSh*0.05,0.6);if(flr&&!ns){code=rune(h3);gc=mix(gc,uSh*(0.18+lum*0.9),0.6);ga=max(ga*0.85,0.35);}else if(!ns)gc=mix(gc,uSh,0.35);}
 if(front>0.22&&h2<front*0.9&&t!=0){code=h21(cell+floor(uTime*40.0))<0.6?rune(h21(cell*3.1+floor(uTime*30.0))):65+int(h3*25.99);gc=uSh*1.6;ga=1.0;ns=true;}
 if(!ns&&sh>0.5)code=SHF(code);
 float m=code==32?0.0:G(code,lc,gx,gy);
 vec3 col=mix(bg,gc,m*ga);col+=uSh*front*0.25;
 // Rayleigh scattering along the view ray: extinction + in-scattered skylight; the abyss below the floor is 3x denser
 float zH=kind==2?-(SFAR-1.0)*CAMH:hz;vec3 vr=vec3(rd*ps,zH-CAMH);float len=length(vr);
 float below=zH<0.0?len*(-zH)/(CAMH-zH):0.0;float tau=uAir*(max(len-below-(CAMH-ZT),0.0)+2.4*below);
 float mu=dot(vr/len,normalize(vec3(-0.45,-0.55,-0.7)));
 vec3 Tr=exp(-BR*tau);col=col*Tr+uSky*BR*(0.75*(1.0+mu*mu))*(1.0-Tr)*(pitHole?0.35:1.0);
 o=vec4(col,1.0);}`;
}

const VS_SPR = `#version 300 es
layout(location=0) in vec2 aC;layout(location=1) in vec4 aPS;layout(location=2) in vec4 aRS;layout(location=3) in vec4 aF;layout(location=4) in vec4 aO;
uniform vec2 uRes,uCam;uniform float uZoom,uRot,uLift;
out vec2 vUV;out vec4 vF;out vec4 vO;out vec2 vGF;
const float GC=${GCELL}.0/${ATLAS}.0;
vec2 rot2(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
void main(){vec2 l=rot2((aC-0.5)*aPS.zw,aRS.x);vec2 w=(aPS.xy-uCam)*uLift+l;vec2 s=rot2(w,-uRot)*uZoom;
 gl_Position=vec4(s.x/(uRes.x*0.5),-s.y/(uRes.y*0.5),0.0,1.0);
 float sl=aRS.y;vUV=(vec2(mod(sl,${GCOLS}.0),floor(sl/${GCOLS}.0))+aC)*GC;vF=aF;vO=aO;vGF=aRS.zw;}`;
const FS_SPR = `#version 300 es
precision highp float;uniform sampler2D uFont;
in vec2 vUV;in vec4 vF;in vec4 vO;in vec2 vGF;out vec4 o;
void main(){vec4 t=texture(uFont,vUV);float f=t.r,ol=t.g*vO.a,g=t.b;
 vec3 fc=mix(vF.rgb,vec3(1.0),vGF.y);float A=f+ol*(1.0-f);vec3 C=fc*f+vO.rgb*ol*(1.0-f);
 o=vec4(C,A)*vF.a+vec4(fc*g*vGF.x*vF.a,0.0);}`;

const VS_FX = `#version 300 es
layout(location=0) in vec2 aC;layout(location=1) in vec4 aPS;layout(location=2) in vec4 aR;layout(location=3) in vec4 aC1;layout(location=4) in vec4 aC2;layout(location=5) in vec4 aP;
uniform vec2 uRes,uCam;uniform float uZoom,uRot;
out vec2 vUV;out vec4 vC1;out vec4 vC2;out vec4 vP;flat out int vK;out float vT;out float vSeed;out vec2 vSize;
vec2 rot2(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
void main(){vec2 l=rot2((aC-0.5)*aPS.zw,aR.x);vec2 w=aPS.xy+l-uCam;vec2 s=rot2(w,-uRot)*uZoom;
 gl_Position=vec4(s.x/(uRes.x*0.5),-s.y/(uRes.y*0.5),0.0,1.0);
 vUV=(aC-0.5)*2.0;vC1=aC1;vC2=aC2;vP=aP;vK=int(aR.y+0.5);vT=aR.z;vSeed=aR.w;vSize=aPS.zw;}`;
// fx: only soft glows remain (4 = glow line, 6 = soft blob)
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
 float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(uThr,uThr+0.4,l),1.0);}`;
const FS_BLUR = `#version 300 es
precision highp float;uniform sampler2D uTex;uniform vec2 uOut,uDir;out vec4 o;
void main(){vec2 uv=gl_FragCoord.xy/uOut;vec3 c=texture(uTex,uv).rgb*0.227;
 c+=(texture(uTex,uv+uDir*1.385).rgb+texture(uTex,uv-uDir*1.385).rgb)*0.316;
 c+=(texture(uTex,uv+uDir*3.231).rgb+texture(uTex,uv-uDir*3.231).rgb)*0.0703;o=vec4(c,1.0);}`;

const FS_POST = `#version 300 es
precision highp float;
uniform sampler2D uScene,uBloom;uniform vec2 uRes,uFocus;uniform float uTime,uAb,uFlash,uInv,uSpeed,uDesat,uVig,uBloomK,uScan;
uniform vec3 uFlashCol,uInkC;uniform vec4 uRip[4];out vec4 o;
float h21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}
void main(){vec2 fc=gl_FragCoord.xy;vec2 uv=fc/uRes;vec2 asp=vec2(uRes.x/uRes.y,1.0);
 for(int i=0;i<4;i++){vec4 r=uRip[i];if(r.w==0.0)continue;vec2 d=(uv-r.xy)*asp;float L=length(d);float ring=exp(-pow((L-r.z)/0.045,2.0))*smoothstep(0.03,0.12,r.z);uv-=(d/max(L,1e-4))/asp*ring*r.w;}
 vec2 px=1.0/uRes;float ab=uAb*smoothstep(0.06,0.45,length((uv-uFocus)*asp));vec3 col;
 col.r=texture(uScene,uv+vec2(ab,ab*0.45)*px).r;col.g=texture(uScene,uv).g;col.b=texture(uScene,uv-vec2(ab*0.8,-ab*0.55)*px).b;
 col+=texture(uBloom,uv).rgb*uBloomK;
 if(uSpeed>0.001){vec2 d=(uv-uFocus)*asp;float an=atan(d.y,d.x);float L=length(d);float st=floor(an/6.28318*120.0);
  float n=h21(vec2(st,floor(uTime*18.0)));float line=step(0.84,n)*smoothstep(0.4+0.2*n,0.95,L);col+=vec3(1.0,0.95,0.85)*line*uSpeed*0.12;}
 col*=1.0-uScan*0.5*(0.5+0.5*sin(fc.y*3.14159*0.5));
 float g=h21(fc+fract(uTime*7.0)*100.0)-0.5;col+=g*0.025;
 vec2 q=uv-0.5;col*=1.0-dot(q,q)*uVig;
 float l=dot(col,vec3(0.299,0.587,0.114));col=mix(col,vec3(l)*vec3(1.0,0.9,0.85),uDesat);
 col=mix(col,uFlashCol,uFlash);col=mix(col,1.0-col,uInv);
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
// monospace text run (mono 800), centred
function text(l, str, x, y, size, rot, font, f, fa, o, oa, opt = {}) {
  const tr = (opt.track || 0) + 0.44, n = str.length, tot = (n - 1) * tr * size, c = Math.cos(rot), s = Math.sin(rot);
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
// big ASCII letters built from glyphs (5x7 font)
const FIGCH = ['#', '#', '@', '#', '%', '#', '&', '#', '$'];
function figText(l, str, x, y, cell, rot, colFn, fa, opt = {}) {
  const chars = [...str.toUpperCase()], W = chars.length * 6 - 1, c = Math.cos(rot), s = Math.sin(rot);
  const dep = opt.depth === undefined ? 2 : opt.depth;
  for (let pass = dep; pass >= 0; pass--) chars.forEach((ch, i) => {
    for (const [k, r] of figCells(ch)) {
      const gx = (i * 6 + k - W / 2 + 0.5) * cell * 0.8, gy = (r - 3) * cell;
      let sc = 1; if (opt.pop !== undefined) { sc = outBack(clamp(opt.pop * 7 - (i * 0.35 + r * 0.05), 0, 1)); if (sc <= 0.01) continue; }
      const j = opt.jit ? (Math.sin((i * 7 + k * 3 + r * 5) + (opt.t || 0) * 23) * opt.jit) : 0;
      const ox = pass * cell * 0.2, oy = pass * cell * 0.24, X = x + ox + c * gx - s * (gy + j), Y = y + oy + s * gx + c * (gy + j);
      if (!pass) spr(l, X, Y, cell * 1.3 * sc, cell * 1.3 * sc, rot, sAct(opt.glyph || FIGCH[(i * 3 + k + r * 2) % FIGCH.length]), colFn(r / 6, i / Math.max(1, chars.length - 1)), fa, [0, 0, 0], fa * 0.9, opt.glow || 0.5);
      else { const cc = colFn(1, i / Math.max(1, chars.length - 1)), q = pass === dep ? 0.06 : 0.42 - pass * 0.07; spr(l, X, Y, cell * 1.4 * sc, cell * 1.4 * sc, rot, sAct('#'), [cc[0] * q, cc[1] * q, cc[2] * q], fa * 0.95, [0, 0, 0], fa * 0.7, 0); }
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
  const gl = R.gl; const dpr = Math.min(window.devicePixelRatio || 1, 2) * (R.scale || 1);   // R.scale: dynamic resolution (10_main.js lowers it when frames run long)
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
  const mono = `600 78px ${FONTS.mono}`, bold = `800 78px ${FONTS.mono}`;
  for (let c = 33; c < 127; c++) draw(c - 32, String.fromCharCode(c), mono, 0.76, C * 0.1, C * 0.12);
  GL_EXTRA.forEach((ch, i) => draw(95 + i, ch, mono, 0.76, C * 0.1, C * 0.12));
  const cell = s => [(s % N) * C, Math.floor(s / N) * C];
  { const [x, y] = cell(SLOT.SOLID); for (const g of [xf, xo, xg]) g.fillRect(x + 2, y + 2, C - 4, C - 4); }
  { const [x, y] = cell(SLOT.DOT); for (const g of [xf, xo, xg]) { g.beginPath(); g.arc(x + C / 2, y + C / 2, C * 0.42, 0, TAU); g.fill(); } }
  { const [x, y] = cell(SLOT.RING); for (const g of [xf, xo, xg]) { g.lineWidth = C * 0.08; g.beginPath(); g.arc(x + C / 2, y + C / 2, C * 0.38, 0, TAU); g.stroke(); } }
  { const [x, y] = cell(SLOT.SOFT); for (const g of [xf, xo, xg]) { const gr = g.createRadialGradient(x + C / 2, y + C / 2, 0, x + C / 2, y + C / 2, C * 0.48); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, y, C, C); g.fillStyle = '#fff'; } }
  for (let c = 33; c < 127; c++) draw(120 + c - 32, String.fromCharCode(c), bold, 0.76, C * 0.15, C * 0.2);
  for (let i = 0; i < 24; i++) draw(215 + i, RUNES[i], `76px ${FONTS.rune}`, 0.76, C * 0.15, C * 0.2);
  SYMS.forEach((ch, i) => draw(239 + i, ch, bold, 0.76, C * 0.15, C * 0.2));
  { const slot = 239 + SYMS.indexOf('⇧'), cx = (slot % N) * C + C / 2, cy = Math.floor(slot / N) * C + C / 2, u = C * 0.92;   // the fonts draw ⇧ small and thin: it is drawn by hand, as tall and bold as a capital
    const pts = [[0, -0.42], [0.37, 0], [0.17, 0], [0.17, 0.38], [-0.17, 0.38], [-0.17, 0], [-0.37, 0]];
    for (const g of [xf, xo, xg]) g.clearRect(cx - C / 2, cy - C / 2, C, C);
    const path = g => { g.beginPath(); pts.forEach(([x, y], k) => (k ? g.lineTo : g.moveTo).call(g, cx + x * u, cy + y * u)); g.closePath(); };
    path(xf); xf.lineWidth = C * 0.085; xf.stroke();
    path(xo); xo.lineWidth = C * 0.085 + C * 0.15; xo.stroke();
    path(xg); xg.shadowColor = '#fff'; xg.shadowBlur = C * 0.2; xg.lineWidth = C * 0.085; xg.stroke(); xg.stroke(); xg.shadowBlur = 0;
    MET[slot * 4] = 0; MET[slot * 4 + 1] = 0; MET[slot * 4 + 2] = 0.74 * 0.92; MET[slot * 4 + 3] = 0.8 * 0.92; }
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
  R.mapTex = texNew(w, h, gl.NEAREST); R.decalTex = texNew(R.lw, R.lh, gl.NEAREST); R.lightTex = texNew(R.lw, R.lh, gl.NEAREST);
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
