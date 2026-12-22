/* The live view. For every pixel, a ray of light is followed backwards from your eye
   through curved spacetime (same equations as physics.js, on the graphics chip). */
(function () {
"use strict";
const BH = window.BH = window.BH || {}, P = BH.physics;

const QUAD = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(p*2.-1.,0.,1.); }`;

/* stars, galaxy and grid, used by both pages. Needs uBody, uMilky, uSky, uDoppler and PI */
const SKY = `vec3 body(float kelvin){ return texture(uBody, vec2(clamp((kelvin-1000.)/29000.,.002,.998),.5)).rgb; }
float hash(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }

vec3 stars(vec3 d, float shift, float pix){
  vec3 c = vec3(0.);
  for(int k=0;k<2;k++){
    float s = k==0 ? 34. : 90.; vec3 q = d*s, id = floor(q); float h = hash(id+float(k)*71.);
    float keep = k==0 ? .30 : .38; if(h>keep) continue;
    vec3 at = normalize(id+.25+.5*vec3(hash(id+3.1),hash(id+7.7),hash(id+13.3)));
    float w = max(pix*.75, k==0?.0011:.0007), e = length(d-at)/w; if(e>4.) continue;
    float m = pow(hash(id+21.7),k==0?9.:6.), t = 3000.+9000.*pow(hash(id+29.3),1.6);
    float b = (k==0? .35+7.*m : .10+1.1*m)*min(1.,.0011*.0011/(w*w)*2.2+.35);
    c += body(t*shift)*b*exp(-.5*e*e); }
  return c; }
vec3 grid(vec3 d, bool other){
  float lat = asin(clamp(d.z,-1.,1.))/PI*12., lon = atan(d.y,d.x)/PI*12.;
  vec2 g = abs(fract(vec2(lat,lon)-.5)-.5)/max(fwidth(vec2(lat,lon)),vec2(1e-4)), w = vec2(1.2);
  if(fwidth(lon)>3.) g.y = 9.;
  float line = 1.-min(min(g.x/w.x, g.y/w.y),1.);
  vec3 c = vec3(.10)+.16*vec3(d.x>0.?1.:.2, d.y>0.?.75:.25, d.z>0.?1.:.3)*(other?vec3(1.3,.6,.4):vec3(.7,.9,1.1));
  return mix(c*.55, vec3(.9), line*.75); }
vec3 sky(vec3 d, float shift, bool other, float pix){
  if(other) d = vec3(d.z,-d.x,d.y);
  float gain = uDoppler==1 ? clamp(shift*shift*shift*shift,.0,40.) : 1.; if(uDoppler==0) shift = 1.;
  if(uSky==1) return grid(d,other)*min(gain,6.);
  vec3 q = vec3(.82*d.x+.57*d.z, d.y, .82*d.z-.57*d.x);
  vec2 uv = vec2(atan(q.y,q.x)/(2.*PI)+.5, asin(clamp(q.z,-1.,1.))/PI+.5);
  vec3 m = textureLod(uMilky,uv,0.).rgb; m = m*m*1.25;
  if(other) m = m.bgr*vec3(1.5,.75,1.1);
  float tint = clamp(log2(max(shift,.01)),-2.,2.);
  m *= vec3(exp(-.35*tint),1.,exp(.35*tint));
  return (m+stars(d,shift,pix))*gain; }

`;

const TRACE = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
out vec4 o;
uniform vec2 uRes, uJit; uniform float uTan, uTime, uM, uA, uQ2, uRh, uFar, uEps, uGain;
uniform int uSteps, uProbes, uSky, uHole, uDoppler, uShells, uInside, uClouds;
uniform vec3 uPos; uniform vec4 uT0, uT1, uT2, uT3; uniform mat3 uCam;
uniform float uCut, uTurn;           // how fast the horizon turns
uniform float uCatch;          // light traced back below this radius never came out
uniform vec4 uDisk;            // inner edge, outer edge, temperature, amount
uniform vec4 uMarks;           // light circle, last stable orbit, ergosphere shown, horizon grid shown
uniform vec3 uHoleW;           // wormhole: throat, place along the tunnel
uniform sampler2D uNoise, uBody, uMilky, uTrack;
const float PI = 3.14159265;

float rad(vec3 x){ float w = dot(x,x)-uA*uA; return sqrt(max(.5*(w+sqrt(w*w+4.*uA*uA*x.z*x.z)),1e-7)); }
void metric(vec3 x, out float r, out float H, out vec3 l){
  r = rad(x); float W = r*r+uA*uA; H = uM*(2.*r*r*r-uQ2*r*r)/(r*r*r*r+uA*uA*x.z*x.z);
  l = vec3((r*x.x+uA*x.y)/W, (r*x.y-uA*x.x)/W, x.z/r); }
void flow(vec3 x, vec3 p, float pt, out vec3 dx, out vec3 dp, out float dt){
  if(uA==0.&&uQ2==0.){      // no spin and no charge: the same rule, but much shorter
    float q = length(x); vec3 n = x/q; float B = dot(n,p), K = 2.*uM/q*(B-pt); dt = K-pt; dx = p-K*n; dp = (K*p-(.5*(B-pt)+B)*K*n)/q; return; }
  float r = rad(x), r2 = r*r, W = r2+uA*uA, D = r2*r2+uA*uA*x.z*x.z;
  float H = uM*(2.*r2*r-uQ2*r2)/D;
  vec3 l = vec3((r*x.x+uA*x.y)/W, (r*x.y-uA*x.x)/W, x.z/r);
  float S = dot(l,p)-pt, xp = x.x*p.x+x.y*p.y, N = r*xp+uA*(x.y*p.x-x.x*p.y);
  float Hr = uM*(6.*r2-2.*uQ2*r)/D-H*4.*r2*r/D, Hz = -2.*H*uA*uA*x.z/D;
  float Sr = xp/W-2.*r*N/(W*W)-x.z*p.z/r2, A = .5*S*S*Hr+H*S*Sr, HS = H*S;
  dt = -pt+HS; dx = p-HS*l;
  dp = A*vec3(x.xy*(r2*r/D), x.z*r*W/D)+HS*vec3((r*p.x-uA*p.y)/W,(r*p.y+uA*p.x)/W,p.z/r)+vec3(0.,0.,.5*S*S*Hz); }

${SKY}
vec4 disk(vec3 x, vec3 p, float pt, float t, float wide){
  float r = sqrt(max(dot(x.xy,x.xy)-uA*uA,1e-4)); if(r<uDisk.x||r>uDisk.y||uDisk.w<=0.) return vec4(0.);
  float s = sqrt(max(r-uQ2,1e-3)), om = s/(r*r+uA*s), w = (2.*r-uQ2)/(r*r);
  float n = 1.-w+2.*om*uA*w-om*om*(r*r+uA*uA*(1.+w)); if(n<=0.) return vec4(0.);
  float g = sqrt(n)/max(-pt-om*(x.x*p.y-x.y*p.x),1e-3); if(uDoppler==0) g = 1.;
  float in01 = uDisk.x/r, heat = pow(in01,.75)*pow(max(1.-.985*sqrt(in01),0.),.25)*2.04;
  float edge = pow(clamp((uDisk.y-r)/(uDisk.y*.5),0.,1.),1.3)*clamp((r-uDisk.x)/(.12*uDisk.x),0.,1.);
  float a = atan(x.y,x.x), dens = 1.;
  if(uClouds==1){ dens = 0.;
    for(int k=0;k<2;k++){ float life = 90., c = t/life+.5*float(k), age = fract(c), nn = floor(c);
      float b = (a-om*(age-.5)*life)/(2.*PI);
      vec2 q = vec2(log(r)*1.15+nn*.37+float(k)*.51, b);
      vec2 dx1 = vec2(wide/r*1.15, max(wide/r*.16,.0015));
      float v = textureGrad(uNoise,vec2(q.x*1.,q.y*1.+nn*.21),dx1.xx*vec2(1,0),dx1.yy*vec2(0,1)).r*1.05
              + textureGrad(uNoise,vec2(q.x*4.,q.y*3.),dx1.xx*vec2(4,0),dx1.yy*vec2(0,3)).g*.62
              + textureGrad(uNoise,vec2(q.x*13.,q.y*7.),dx1.xx*vec2(13,0),dx1.yy*vec2(0,7)).b*.42;
      dens += (v-1.02)*3.1*pow(sin(PI*age),2.); }
    dens = exp(1.0*dens-.25); }
  dens *= edge*uDisk.w;
  float bright = heat*heat*heat*pow(g,4.)*dens*.95;
  return vec4(body(uDisk.z*heat*g)*bright, 1.-exp(-2.6*dens)); }

float lines(vec3 x, float wide){ float la = asin(clamp(normalize(x).z,-1.,1.))/PI*12., lo = atan(x.y,x.x)/PI*12.;
  vec2 g = abs(fract(vec2(la,lo)-.5)-.5); g.y *= max(cos(la*PI/12.),.05); return smoothstep(wide,wide*.35,min(g.x,g.y)); }
float ergo(vec3 x){ float c = x.z/rad(x); return rad(x)-1.-sqrt(max(1.-uQ2-uA*uA*c*c,0.)); }

vec4 track(int k, float t, int row){                 // where a probe was at time t
  float f = t*4.; float i = floor(f); vec4 a = texelFetch(uTrack,ivec2(int(mod(i,512.)),k*2+row),0), b = texelFetch(uTrack,ivec2(int(mod(i+1.,512.)),k*2+row),0);
  if(row==0&&(a.w<.5||b.w<.5)) return vec4(0.); return mix(a,b,f-i); }

const vec3 TINT[4] = vec3[4](vec3(.35,1.,.75),vec3(1.,.5,.75),vec3(.55,.75,1.),vec3(1.,.85,.4));
// thrown things near the piece of ray from a (at place la) to b (at lb), t: when the light was there. A track holds direction*(l+200)
vec3 thrown(vec3 a, float la, vec3 b, float lb, vec3 ray, float vl, float t, float pix, float gone){
  vec3 c = vec3(0.); for(int k=0;k<uProbes;k++){ vec4 q = track(k,t,0); if(q.w<.5) continue; float s = length(q.xyz), lp = s-200., Rp = sqrt(lp*lp+uHoleW.x*uHoleW.x); if(lp<min(la,lb)-3.||lp>max(la,lb)+3.) continue; vec3 n = q.xyz/s;
    vec4 A = vec4(Rp*a,la), B = vec4(Rp*b,lb)-A, C = vec4(Rp*n,lp)-A; float f = clamp(dot(C,B)/max(dot(B,B),1e-9),0.,1.), e = length(C-f*B), R = max(q.w>1.5?.10:.16,gone*pix*1.6); if(e>R*5.||f>=1.) continue;
    vec4 u = track(k,t,1); float g = q.w>1.5 ? 1. : clamp(1./max(sqrt(1.+dot(u,u))+vl*u.x+dot(ray,u.yzw),.02),0.,2.5);
    vec3 tint = mix(vec3(1.,.12,.02),TINT[k],clamp(g*1.4-.2,0.,1.))*(uDoppler==1?g*g*g:1.); c += tint*(1.5*smoothstep(R,R*.7,e)*(1.-.6*e/R)+.4*exp(-e*e/(R*R)*.8))*.6; }
  return c; }
vec3 wormhole(vec3 d, float pix){
  vec3 n = normalize(uPos); float b = uHoleW.x, l = uHoleW.y, vl = dot(d,n), R2 = l*l+b*b; vec3 tv = d-vl*n; float tl = length(tv), L = sqrt(R2)*tl, phi = 0.;
  tv = tl>1e-5 ? tv/tl : vec3(0.); float glow = 0., gone = 0.; vec3 balls = vec3(0.);
  for(int i=0;i<uSteps;i++){ R2 = l*l+b*b; float h = .06*sqrt(R2), l1 = l;
    float p0 = phi, a1 = L*L*l/(R2*R2), vm = vl+.5*h*a1, lm = l+.5*h*vl, Rm = lm*lm+b*b; phi += h*L/Rm;
    l += h*vm; vl += h*L*L*lm/(Rm*Rm);
    if(uProbes>0) balls += thrown(cos(p0)*n+sin(p0)*tv,l1,cos(phi)*n+sin(phi)*tv,l,L/sqrt(l*l+b*b)*(-sin(phi)*n+cos(phi)*tv),vl,uTime-gone-.5*h,pix,gone); gone += h;
    if(uShells==1&&l1*l<0.){ glow += lines(cos(phi)*n+sin(phi)*tv,.05); }
    if(abs(l)>uFar&&l*vl>0.) break; }
  float R = sqrt(l*l+b*b); vec3 out1 = cos(phi)*n+sin(phi)*tv, side = -sin(phi)*n+cos(phi)*tv;
  return sky(normalize(abs(vl)*out1+L/R*side),1.,l<0.,pix)+glow*vec3(.25,.6,.7)*.6+balls; }

void main(){
  vec2 s = ((gl_FragCoord.xy+uJit)*2.-uRes)/uRes.y; vec3 d = normalize(uCam*vec3(s*uTan,1.));
  float pix = 2.*uTan/uRes.y;
  if(uHole==1){ o = vec4(wormhole(d,pix)*uGain,1.); return; }
  vec4 k4 = uT0-d.x*uT1-d.y*uT2-d.z*uT3; float r,H; vec3 l; metric(uPos,r,H,l);
  float sl = H*(k4.x+dot(l,k4.yzw)); float pt = -k4.x+sl; vec3 p = k4.yzw+sl*l, x = uPos;
  vec3 col = vec3(0.); float T = 1., t = 0.; bool inside = uInside==1; float r0 = r; bool done = false;
  // from inside, only light that fell in through the horizon can be seen: finite there means E - turn*L > 0.
  // rays with almost none left always fall back; cut them early, this chip cannot follow them precisely
  if(inside&&-pt-uTurn*(x.x*p.y-x.y*p.x)<=uCut*length(p)*pow(r/uRh,1.5)){ o = vec4(0.,0.,0.,1.); return; }
  float e0 = uMarks.z>0. ? ergo(x) : 1.;
  for(int i=0;i<uSteps;i++){
    vec3 a1,b1,a2,b2,a3,b3,a4,b4; float t1,t2,t3,t4; flow(x,p,pt,a1,b1,t1);
    float h = -uEps*max(r,.12)*(inside?1.:clamp((r-uRh)/r*2.5,.12,1.))/max(length(a1),1e-4);
    if(r>uFar*.98&&dot(a1,x)<0.) { done = true; }
    if(done){ if(uM==0.||true){ col += T*sky(-normalize(a1),1./max(-pt,1e-3),false,pix); } break; }
    flow(x+.5*h*a1,p+.5*h*b1,pt,a2,b2,t2); flow(x+.5*h*a2,p+.5*h*b2,pt,a3,b3,t3); flow(x+h*a3,p+h*b3,pt,a4,b4,t4);
    vec3 x1 = x+h/6.*(a1+2.*a2+2.*a3+a4), p1 = p+h/6.*(b1+2.*b2+2.*b3+b4); float dt = h/6.*(t1+2.*t2+2.*t3+t4), r1 = rad(x1);
    if(x.z*x1.z<0.){ float f = x.z/(x.z-x1.z); vec3 c = mix(x,x1,f); vec3 way = x1-x; vec4 q = disk(c,mix(p,p1,f),pt,uTime+t+dt*f,2.*pix*length(c-uPos)/max(abs(way.z)/length(way),.06));
      float rc = sqrt(max(dot(c.xy,c.xy)-uA*uA,0.));
      if(uShells==1){ float w = .012*rc+.01; float li = smoothstep(w,w*.3,abs(rc-uMarks.y)); col += T*li*vec3(.35,.75,1.)*1.1; }
      col += T*q.rgb; T *= 1.-q.a; }
    if(uShells==1){
      if((r-uMarks.x)*(r1-uMarks.x)<0.&&uMarks.x>uRh){ float f = (r-uMarks.x)/(r-r1), g = lines(mix(x,x1,f),.035); col += T*g*vec3(1.,.82,.35)*.55; }
      if(uMarks.z>0.){ float e1 = ergo(x1); if(e0*e1<0.&&r1>uRh*1.0){ float g = lines(mix(x,x1,e0/(e0-e1)),.04); col += T*(g*.6+.05)*vec3(.75,.45,1.)*.7; } e0 = e1; } }
    for(int k=0;k<uProbes;k++){ vec4 q = track(k,uTime+t+.5*dt,0); if(q.w<.5) continue;
      vec3 s1 = x1-x; float f = clamp(dot(q.xyz-x,s1)/dot(s1,s1),0.,1.); vec3 c = x+f*s1; float R = q.w>1.5?.10:.16, e = length(q.xyz-c);
      float far = length(q.xyz-uPos)*pix*1.6; R = max(R,far);
      if(e<R*5.){ vec4 u = track(k,uTime+t+.5*dt,1); float g = q.w>1.5 ? 1. : clamp(1./max(-(pt*u.x+dot(p,u.yzw)),.02),0.,2.5);
        vec3 tint = TINT[k];
        float dim = uDoppler==1?g*g*g:1.; tint = mix(vec3(1.,.12,.02),tint,clamp(g*1.4-.2,0.,1.));
        col += T*tint*dim*(1.5*smoothstep(R,R*.7,e)*(1.-.6*e/R)+.4*exp(-e*e/(R*R)*.8))*.6; } }
    if(uRh>0.&&r1<r&&r1<uCatch){ if(uMarks.w>0.) col += T*lines(x1,.05)*vec3(.9,.28,.12)*.35; break; }
    if(inside&&r1>uRh*1.0015) inside = false;
    if(r1<.03) break;
    x = x1; p = p1; r = r1; t += dt; if(T<.01) break; }
  o = vec4(min(col*uGain,vec3(60.)),1.); }`;

const DOWN = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uTex; uniform vec2 uRes; uniform float uFirst;
void main(){ vec2 u = gl_FragCoord.xy/uRes, d = .5/uRes; vec3 c = vec3(0.);
  for(int i=0;i<4;i++){ vec3 s = texture(uTex,u+d*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb; if(uFirst>0.) s = min(s,vec3(12.)); c += s*.25; } o = vec4(c,1.); }`;
const UP = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uTex; uniform vec2 uRes, uPx;
void main(){ vec2 u = gl_FragCoord.xy/uRes; vec3 c = texture(uTex,u).rgb*4.;
  c += (texture(uTex,u+vec2(uPx.x,0.)).rgb+texture(uTex,u-vec2(uPx.x,0.)).rgb+texture(uTex,u+vec2(0.,uPx.y)).rgb+texture(uTex,u-vec2(0.,uPx.y)).rgb)*2.;
  c += texture(uTex,u+uPx).rgb+texture(uTex,u-uPx).rgb+texture(uTex,u+vec2(uPx.x,-uPx.y)).rgb+texture(uTex,u+vec2(-uPx.x,uPx.y)).rgb; o = vec4(c/16.,1.); }`;
const SHOW = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uTex, uGlow; uniform vec2 uRes; uniform float uFade, uWhite, uBloom, uN;
void main(){ vec2 u = gl_FragCoord.xy/uRes; vec3 v = texture(uTex,u).rgb/uN+texture(uGlow,u).rgb*uBloom;
  v = v*(2.51*v+.03)/(v*(2.43*v+.59)+.14); v = pow(clamp(v,0.,1.),vec3(1./2.2));
  v += (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.; o = vec4(mix(v*uFade,vec3(1.,.93,.82),uWhite),1.); }`;

/* colour of a hot body, from Planck's law and the eye's three colour curves */
function bodyColours() {
  const n = 256, out = new Float32Array(n * 4), bell = (l, p, a, b) => Math.exp(-0.5 * ((l - p) / (l < p ? a : b)) ** 2);
  for (let i = 0; i < n; i++) { const T = 1000 + 29000 * (i + .5) / n; let X = 0, Y = 0, Z = 0;
    for (let l = 380; l <= 780; l += 5) { const B = l ** -5 / (Math.exp(1.4388e7 / (l * T)) - 1);
      X += B * (1.056 * bell(l, 599.8, 37.9, 31) + .362 * bell(l, 442, 16, 26.7) - .065 * bell(l, 501.1, 20.4, 26.2));
      Y += B * (.821 * bell(l, 568.8, 46.9, 40.5) + .286 * bell(l, 530.9, 16.3, 31.1));
      Z += B * (1.217 * bell(l, 437, 11.8, 36) + .681 * bell(l, 459, 26, 13.8)); }
    const c = [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z].map(v => Math.max(v, 0)), m = Math.max(...c);
    out.set([c[0] / m, c[1] / m, c[2] / m, 1], i * 4); }
  return out; }
/* seamless clouds: layers of smooth random dots, finer and weaker each time */
function clouds(w, h, cx, cy, layers, fall, seed) {
  const out = new Float32Array(w * h); let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; let amp = 1, sum = 0;
  for (let L = 0; L < layers; L++, cx *= 2, cy *= 2, amp *= fall) { const g = Float32Array.from({ length: cx * cy }, rnd); sum += amp;
    const rows = new Float32Array(cy * w);          // first along every row of dots, then between the rows
    for (let x = 0; x < w; x++) { const u = x / w * cx, i = Math.floor(u), e = u - i, fx = e * e * (3 - 2 * e), i0 = i % cx, i1 = (i + 1) % cx; for (let j = 0; j < cy; j++) rows[j * w + x] = g[j * cx + i0] * (1 - fx) + g[j * cx + i1] * fx; }
    for (let y = 0; y < h; y++) { const v = y / h * cy, j = Math.floor(v), f = v - j, fy = f * f * (3 - 2 * f), a = (j % cy) * w, b = ((j + 1) % cy) * w, k = y * w; for (let x = 0; x < w; x++) out[k + x] += amp * (rows[a + x] * (1 - fy) + rows[b + x] * fy); } }
  return out.map(v => v / sum); }

BH.Renderer = class {
  constructor(canvas, trace = TRACE) {
    const gl = this.gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
    if (!gl) throw new Error("This browser has no WebGL 2, which the live view needs.");
    if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) throw new Error("This graphics chip cannot store bright light values.");
    this.canvas = canvas; gl.bindVertexArray(gl.createVertexArray());
    this.prog = Object.fromEntries(Object.entries({ trace, down: DOWN, up: UP, show: SHOW }).map(([k, f]) => [k, this.program(f)]));
    this.textures(); this.scale = Math.min(1, 900 / Math.max(innerHeight, 1)); this.size = [0, 0]; }
  program(frag) { const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, QUAD], [gl.FRAGMENT_SHADER, frag]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u }; }
  tex(w, h, inner, format, type, data, filter, wrap) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, format, type, data);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filter);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, wrap); return t; }
  textures() { const gl = this.gl;
    this.body = this.tex(256, 1, gl.RGBA16F, gl.RGBA, gl.FLOAT, bodyColours(), gl.LINEAR, gl.CLAMP_TO_EDGE);
    const n = 512, px = new Uint8Array(n * n * 4), a = [clouds(n, n, 6, 3, 6, .62, 11), clouds(n, n, 8, 3, 6, .68, 23), clouds(n, n, 8, 4, 6, .74, 37)];
    for (let i = 0; i < n * n; i++) for (let c = 0; c < 3; c++) px[i * 4 + c] = Math.max(0, Math.min(255, 128 + (a[c][i] - .5) * 520));
    this.noise = this.tex(n, n, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, px, gl.LINEAR, gl.REPEAT); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const w = 1536, h = 768, m = new Uint8Array(w * h * 4), c1 = clouds(w, h, 10, 5, 7, .62, 5), c2 = clouds(w, h, 16, 8, 7, .66, 9), c3 = clouds(w, h, 5, 3, 4, .5, 3), c4 = clouds(w, h, 12, 6, 6, .6, 17);
    for (let y = 0; y < h; y++) { const la = ((y + .5) / h - .5) * Math.PI; for (let x = 0; x < w; x++) { const i = y * w + x, lo = ((x + .5) / w - .5) * 2 * Math.PI, wv = (c3[i] - .5) * .14;
      const band = Math.exp(-Math.abs(la + wv) / .16) * (.3 + .7 * Math.exp(-((lo / 1.5) ** 2))), core = Math.exp(-((lo / .42) ** 2) - (la / .2) ** 2);
      const lane = Math.exp(-(((la + 1.6 * wv) / .085) ** 2)) * Math.max(0, .8 + (c2[i] - .5) * 5), light = (band + .9 * core) * Math.exp((c1[i] - .5) * 6) * Math.exp(-2 * lane);
      const warm = Math.min(1, core * 1.5 + .35 * lane), neb = Math.max(0, (c4[i] - .62) * 5) * band;
      [[1, .52, .6], [.66, .68, .2], [.4, 1, .42]].forEach(([hot, cold, nb], c) => { m[i * 4 + c] = Math.min(255, 255 * Math.sqrt((.13 * light * (warm * hot + (1 - warm) * cold) + .14 * neb * nb + .0011) / 1.25)); }); m[i * 4 + 3] = 255; } }
    this.milky = this.tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, m, gl.LINEAR, gl.REPEAT);
    this.track = new Float32Array(512 * 8 * 4); this.trackTex = this.tex(512, 8, gl.RGBA32F, gl.RGBA, gl.FLOAT, this.track, gl.NEAREST, gl.REPEAT); }
  target(w, h) { const gl = this.gl, t = this.tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, null, gl.LINEAR, gl.CLAMP_TO_EDGE), f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
  resize(w, h) { if (this.size[0] === w && this.size[1] === h) return; const gl = this.gl; this.size = [w, h];
    (this.chain || []).forEach(c => { gl.deleteTexture(c.t); gl.deleteFramebuffer(c.f); }); this.chain = [this.target(w, h)]; this.ups = [];
    for (let i = 1; i < 6; i++) this.chain.push(this.target(Math.max(2, w >> i), Math.max(2, h >> i))); }
  bind(prog, to, texs) { const gl = this.gl; gl.useProgram(prog.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : this.canvas.width, to ? to.h : this.canvas.height);
    Object.entries(texs).forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(prog.u[n], i); });
    if (prog.u.uRes) gl.uniform2f(prog.u.uRes, to ? to.w : this.canvas.width, to ? to.h : this.canvas.height); }
  load(v, samples) { const gl = this.gl, { u } = this.prog.trace;
    gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.trackTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 512, 8, gl.RGBA, gl.FLOAT, this.track);
    this.bind(this.prog.trace, this.chain[0], { uNoise: this.noise, uBody: this.body, uMilky: this.milky, uTrack: this.trackTex });
    gl.uniform1f(u.uTan, v.tan); gl.uniform1f(u.uTime, v.time); gl.uniform1f(u.uM, v.k.M); gl.uniform1f(u.uA, v.k.a); gl.uniform1f(u.uQ2, v.k.q * v.k.q);
    gl.uniform1f(u.uRh, v.rh); gl.uniform1f(u.uCatch, v.lost); gl.uniform1f(u.uTurn, v.turn); gl.uniform1f(u.uCut, v.cut); gl.uniform1f(u.uFar, v.far); gl.uniform1f(u.uEps, v.eps); gl.uniform1f(u.uGain, v.gain / samples);
    gl.uniform1i(u.uSteps, v.steps); gl.uniform1i(u.uProbes, v.probes); gl.uniform1i(u.uSky, v.sky); gl.uniform1i(u.uHole, v.wormhole ? 1 : 0); gl.uniform1i(u.uDoppler, v.doppler ? 1 : 0);
    gl.uniform1i(u.uShells, v.shells ? 1 : 0); gl.uniform1i(u.uInside, v.inside ? 1 : 0); gl.uniform1i(u.uClouds, v.clouds ? 1 : 0);
    gl.uniform3fv(u.uPos, v.pos); v.tetrad.forEach((e, i) => gl.uniform4fv(u["uT" + i], e)); gl.uniformMatrix3fv(u.uCam, false, v.cam);
    gl.uniform4fv(u.uDisk, v.disk); gl.uniform4fv(u.uMarks, v.marks); gl.uniform3fv(u.uHoleW, v.hole);
  }
  /* v: everything the picture depends on, made in app.js. samples > 1 gives a smoother still picture */
  draw(v, samples = 1) {
    const gl = this.gl, c = this.canvas, w = Math.max(64, Math.round(c.width * this.scale)), h = Math.max(64, Math.round(c.height * this.scale)); this.resize(w, h);
    this.load(v, samples); const { u } = this.prog.trace;
    if (samples > 1) { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); }
    for (let i = 0; i < samples; i++) { gl.uniform2f(u.uJit, samples > 1 ? (i + .5) / samples - .5 : 0, samples > 1 ? (i * .618 + .3) % 1 - .5 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.disable(gl.BLEND);
    for (let i = 1; i < 6; i++) { this.bind(this.prog.down, this.chain[i], { uTex: this.chain[i - 1].t }); gl.uniform1f(this.prog.down.u.uFirst, i === 1 ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = 5; i > 1; i--) { const s = this.chain[i]; this.bind(this.prog.up, this.chain[i - 1], { uTex: s.t }); gl.uniform2f(this.prog.up.u.uPx, 1 / s.w, 1 / s.h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.disable(gl.BLEND); const { u: q } = this.prog.show; this.bind(this.prog.show, null, { uTex: this.chain[0].t, uGlow: this.chain[1].t });
    gl.uniform1f(q.uFade, v.fade); gl.uniform1f(q.uWhite, v.white); gl.uniform1f(q.uBloom, .045); gl.uniform1f(q.uN, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); }
};
BH.SKY = SKY; BH.TRACE = TRACE;
})();
