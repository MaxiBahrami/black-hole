/* The live view of two black holes. Each hole is an exact black hole in Kerr-Schild form, moving with its real speed:
       g = flat + H1 l1^2 + H2 l2^2      ("superposed Kerr-Schild")
   This is exact when the holes are far apart, and again when they have become one. In between it is a good guess.
   Light takes time, so every ray sees the holes where they were when it passed. */
(function () {
"use strict";
const BH = window.BH, P = BH.physics, W = 512, H = 16, N = W * H;
const TRACE = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
out vec4 o;
uniform vec2 uRes, uJit; uniform float uTan, uNow, uT0, uDt, uGain, uFar, uEps, uX1, uX2, uWaves; uniform int uSteps, uSky, uDoppler;
uniform vec3 uPos; uniform vec4 uE0, uE1, uE2, uE3; uniform mat3 uCam; uniform sampler2D uBody, uMilky, uPath;
const float PI = 3.14159265;
${BH.SKY}
vec4 row(int i, int k){ return texelFetch(uPath, ivec2(i%${W}, i/${W}+k*${H}), 0); }
vec4 when(float t, int k){ float f = clamp((t-uT0)/uDt,0.,${N - 2}.); int i = int(f); return mix(row(i,k),row(i+1,k),f-float(i)); }

struct Hole { vec3 at, v; float m, a, g; };         // place, speed, mass, spin length, 1/sqrt(1-v^2)
void holes(float t, out Hole A, out Hole B){
  vec4 p = when(t,0), q = when(t,1);                 // p: direction and distance, turning; q: speed inwards, masses, spins
  float early = min(t-uT0,0.); vec2 e = normalize(p.xy); if(early<0.){ float an = early*p.w; e = mat2(cos(an),sin(an),-sin(an),cos(an))*e; }
  vec2 s = vec2(-e.y,e.x); vec3 at = vec3(e*p.z,0.), v = vec3(e*q.x+s*p.z*p.w,0.);
  A.at = at*uX2; A.v = v*uX2; B.at = -at*uX1; B.v = -v*uX1; A.m = uX1*q.y; B.m = uX2*q.y; A.a = q.z; B.a = q.w;
  A.g = 1./sqrt(max(1.-dot(A.v,A.v),.2)); B.g = 1./sqrt(max(1.-dot(B.v,B.v),.2)); }
/* one hole seen by a point x, in the hole's own frame */
struct Pull { float r, h, D, W; vec3 y, l, L; float L0; };
Pull pull(Hole h, vec3 x){
  Pull q; vec3 d = x-h.at; float v2 = max(dot(h.v,h.v),1e-9), g1 = (h.g-1.)/v2; q.y = d+g1*dot(d,h.v)*h.v;
  float a = h.a, w = dot(q.y,q.y)-a*a; q.r = sqrt(max(.5*(w+sqrt(w*w+4.*a*a*q.y.z*q.y.z)),1e-5)); float r2 = q.r*q.r;
  q.W = r2+a*a; q.D = r2*r2+a*a*q.y.z*q.y.z; q.h = 2.*h.m*r2*q.r/q.D; q.l = vec3((q.r*q.y.x+a*q.y.y)/q.W,(q.r*q.y.y-a*q.y.x)/q.W,q.y.z/q.r);
  float vl = dot(h.v,q.l); q.L0 = h.g*(1.-vl); q.L = q.l+g1*vl*h.v-h.g*h.v; return q; }
/* push on the light, dp = 1/2 grad(H (l.k)^2) with k held fixed: worked out in the hole's frame, then carried back */
vec3 push(Hole h, Pull q, vec3 k, float kt){
  float v2 = max(dot(h.v,h.v),1e-9), g1 = (h.g-1.)/v2, kv = dot(k,h.v); vec3 K = k+g1*kv*h.v-h.g*kt*h.v; float K0 = h.g*(kt-kv), a = h.a, r = q.r, r2 = r*r; vec3 y = q.y;
  float S = dot(q.l,K)+K0, xp = y.x*K.x+y.y*K.y, Nn = r*xp+a*(y.y*K.x-y.x*K.y);
  float Hr = 6.*h.m*r2/q.D-q.h*4.*r2*r/q.D, Hz = -2.*q.h*a*a*y.z/q.D, Sr = xp/q.W-2.*r*Nn/(q.W*q.W)-y.z*K.z/r2, A = .5*S*S*Hr+q.h*S*Sr, HS = q.h*S;
  vec3 f = A*vec3(y.xy*(r2*r/q.D), y.z*r*q.W/q.D)+HS*vec3((r*K.x-a*K.y)/q.W,(r*K.y+a*K.x)/q.W,K.z/r)+vec3(0.,0.,.5*S*S*Hz);
  return f+g1*dot(f,h.v)*h.v; }
/* p: momentum in space. Its time part pt always follows from g(k,k) = 0, so light stays light even while the holes speed up */
void flow(vec3 x, vec3 p, float t, out vec3 dx, out vec3 dp, out float dt, out float near, out float pt){
  Hole A,B; holes(t,A,B); Pull a = pull(A,x), b = pull(B,x);
  float c = dot(a.L,b.L)-a.L0*b.L0, det = 1.-a.h*b.h*c*c, A1 = dot(a.L,p), B1 = dot(b.L,p), hh = a.h*b.h*c;
  float qa = -1.-(a.h*a.L0*a.L0+b.h*b.L0*b.L0-2.*hh*a.L0*b.L0)/det, qb = 2.*(a.h*a.L0*A1+b.h*b.L0*B1-hh*(a.L0*B1+b.L0*A1))/det, qc = dot(p,p)-(a.h*A1*A1+b.h*B1*B1-2.*hh*A1*B1)/det;
  pt = (-qb+sqrt(max(qb*qb-4.*qa*qc,0.)))/(2.*qa); float Pa = A1-a.L0*pt, Pb = B1-b.L0*pt;
  float Sa = (Pa-b.h*c*Pb)/det, Sb = (Pb-a.h*c*Pa)/det;
  dx = p-a.h*Sa*a.L-b.h*Sb*b.L; dt = -pt+a.h*Sa*a.L0+b.h*Sb*b.L0;
  dp = push(A,a,dx,dt)+push(B,b,dx,dt);
  near = min(a.r-(A.m+sqrt(max(A.m*A.m-A.a*A.a,0.))), b.r-(B.m+sqrt(max(B.m*B.m-B.a*B.a,0.)))); }

/* the wave, drawn as a sheet in the plane of the orbit */
vec4 sheet(vec3 x, float t){
  float R = length(x.xy); if(R>uFar*.98||R<4.) return vec4(0.); float back = t-R; vec4 q = when(back,0), w = when(back,2); vec2 e = normalize(q.xy);
  float early = min(back-uT0,0.), an = early*q.w, c = cos(an), s = sin(an); e = mat2(c,s,-s,c)*e; vec2 u = x.xy/R; float co = dot(u,e), h = w.x*(2.*co*co-1.);
  float zone = smoothstep(7.,18.,R)*(1.-smoothstep(uFar*.55,uFar*.95,R)), v = h*2.1; vec3 col = mix(vec3(.10,.42,1.),vec3(1.,.46,.08),smoothstep(-.12,.12,v)); float m = min(abs(v),1.);
  return vec4(col*(m*m*.55+m*.16), m*.34)*zone; }

void main(){
  vec2 s = ((gl_FragCoord.xy+uJit)*2.-uRes)/uRes.y; vec3 d = normalize(uCam*vec3(s*uTan,1.)); float pix = 2.*uTan/uRes.y;
  vec4 k = uE0-d.x*uE1-d.y*uE2-d.z*uE3; vec3 x = uPos, K = k.yzw; float t = uNow; Hole A,B; holes(t,A,B); Pull a = pull(A,x), b = pull(B,x);
  float la = dot(a.L,K), lb = dot(b.L,K), qa = -1.+a.h*a.L0*a.L0+b.h*b.L0*b.L0, qb = 2.*(a.h*a.L0*la+b.h*b.L0*lb), qc = dot(K,K)+a.h*la*la+b.h*lb*lb, kt = (-qb-sqrt(max(qb*qb-4.*qa*qc,0.)))/(2.*qa);
  float sa = a.h*(a.L0*kt+la), sb = b.h*(b.L0*kt+lb); vec3 p = K+sa*a.L+sb*b.L; vec3 col = vec3(0.); float T = 1., p0 = length(p);
  for(int i=0;i<uSteps;i++){
    vec3 a1,a2,a3,a4,b1,b2,b3,b4; float t1,t2,t3,t4,near,n2,pt,p2; flow(x,p,t,a1,b1,t1,near,pt);
    if(dot(x,x)>uFar*uFar&&dot(a1,x)<0.){ col += T*sky(-normalize(a1),1./max(-pt,1e-3),false,pix); break; }
    if(near<.03*min(uX1,uX2)||length(p)>12.*p0) break;
    float h = -uEps*max(min(near+.35*min(uX1,uX2)+.12, .7*length(x)+.4),.05)/max(length(a1),1e-4);
    flow(x+.5*h*a1,p+.5*h*b1,t+.5*h*t1,a2,b2,t2,n2,p2); flow(x+.5*h*a2,p+.5*h*b2,t+.5*h*t2,a3,b3,t3,n2,p2); flow(x+h*a3,p+h*b3,t+h*t3,a4,b4,t4,n2,p2);
    vec3 x1 = x+h/6.*(a1+2.*a2+2.*a3+a4); float dt = h/6.*(t1+2.*t2+2.*t3+t4); p += h/6.*(b1+2.*b2+2.*b3+b4);
    if(uWaves>0.&&x.z*x1.z<0.){ float f = x.z/(x.z-x1.z); vec4 q = sheet(mix(x,x1,f),t+dt*f)*uWaves; col += T*q.rgb; T *= 1.-q.a; }
    x = x1; t += dt; }
  o = vec4(min(col*uGain,vec3(60.)),1.); }`;

BH.Renderer2 = class extends BH.Renderer {
  constructor(canvas) { super(canvas, TRACE); const gl = this.gl; this.path = new Float32Array(W * H * 3 * 4); this.pathTex = this.tex(W, H * 3, gl.RGBA32F, gl.RGBA, gl.FLOAT, this.path, gl.NEAREST, gl.CLAMP_TO_EDGE); }
  /* S: a solution from merge.js. Its whole history goes to the graphics chip once */
  story(S) {
    const gl = this.gl, a = this.path; this.t0 = S.tStart; this.dt = (S.tEnd + 60 - S.tStart) / (N - 1);
    const mix = (u, v, f) => u + (v - u) * f, near = t => { const f = Math.min(Math.max((t - S.tJoin) / (S.tTouch - S.tJoin), 0), 1); return f * f * (3 - 2 * f); };
    for (let i = 0; i < N; i++) { const t = this.t0 + i * this.dt, o = S.at(t), b = S.at(t + .05), g = near(t), c = Math.cos(o.phase), s = Math.sin(o.phase), last = S.spin * S.mass;
      a.set([c, s, o.gap, o.w], i * 4); a.set([(b.gap - o.gap) / .05, 1 - S.lostBy(t) , mix(S.p.s1 * S.x1, last, g), mix(S.p.s2 * S.x2, last, g)], (i + N) * 4); a.set([o.amp, 0, 0, 0], (i + 2 * N) * 4); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.pathTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H * 3, gl.RGBA, gl.FLOAT, a); }
  load(v, samples) { const gl = this.gl, { u } = this.prog.trace, f = (n, x) => gl.uniform1f(u[n], x); this.bind(this.prog.trace, this.chain[0], { uBody: this.body, uMilky: this.milky, uPath: this.pathTex });
    f("uTan", v.tan); f("uNow", v.now); f("uT0", this.t0); f("uDt", this.dt); f("uGain", v.gain / samples); f("uFar", v.far); f("uEps", v.eps); f("uX1", v.x1); f("uX2", v.x2); f("uWaves", v.waves);
    gl.uniform1i(u.uSteps, v.steps); gl.uniform1i(u.uSky, v.sky); gl.uniform1i(u.uDoppler, 1); gl.uniform3fv(u.uPos, v.pos); v.tetrad.forEach((e, i) => gl.uniform4fv(u["uE" + i], e)); gl.uniformMatrix3fv(u.uCam, false, v.cam); }
};
})();
