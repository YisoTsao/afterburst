#version 300 es
/* The studio every figure is photographed in: shapes are distance fields, seen by a level camera a little from above and lit
   from the upper left. A figure supplies `vec2 map(vec3)` (distance, material) and `vec4 skin(float, vec3, vec3)` (colour, gloss).
   1 unit here is 1 unit of the game's picture; feet stand at the origin; y is up, z comes toward the viewer. */
precision highp float; precision highp int;
in vec2 q; layout(location=0) out vec4 o; uniform vec4 box; uniform vec2 px; uniform float ph, pose, yaw, pitch, ink, pass; uniform vec3 C[12];
const float TAU = 6.2831853, PI = 3.14159265;
float hash(vec2 p){ p = fract(p*vec2(.1031,.1137)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c,-s,s,c); }
float smin(float a, float b, float k){ float h = max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float ball(vec3 p, float r){ return length(p)-r; }
float ell(vec3 p, vec3 r){ float a = length(p/r), b = length(p/(r*r)); return a < .001 ? -min(r.x,min(r.y,r.z)) : a*(a-1.)/b; }
float bx(vec3 p, vec3 b, float r){ vec3 d = abs(p)-b+r; return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r; }
float cyl(vec3 p, float h, float r, float e){ vec2 d = vec2(length(p.xz)-r+e, abs(p.y)-h+e); return min(max(d.x,d.y),0.)+length(max(d,0.))-e; }
float tor(vec3 p, float a, float b){ return length(vec2(length(p.xz)-a,p.y))-b; }
/* A limb from a to b, r1 thick at a and r2 at b */
float limb(vec3 p, vec3 a, vec3 b, float r1, float r2){ vec3 ba = b-a, pa = p-a; float h = clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(r1,r2,h); }
/* A bent limb through c */
float bent(vec3 p, vec3 a, vec3 c, vec3 b, float r1, float r2){ float d = 1e9; vec3 l = a; for(int i=1;i<=6;i++){ float t = float(i)/6.; vec3 n = mix(mix(a,c,t),mix(c,b,t),t); d = min(d, limb(p,l,n,mix(r1,r2,t-1./6.),mix(r1,r2,t))); l = n; } return d; }
vec2 u(vec2 a, vec2 b){ return a.x < b.x ? a : b; }
#define ADD(d,m) r = u(r, vec2(d,m))
//FIGURE
vec3 bend(vec3 p){ p.yz = rot(pitch)*p.yz; p.xz = rot(yaw)*p.xz; return p; }
float field(vec3 p){ return map(bend(p)).x; }
vec3 normal(vec3 p, float e){ vec2 h = vec2(1,-1)*e; return normalize(h.xyy*field(p+h.xyy)+h.yyx*field(p+h.yyx)+h.yxy*field(p+h.yxy)+h.xxx*field(p+h.xxx)); }
void main(){
  vec4 sum = vec4(0.); vec3 ns = vec3(0.); float S = (box.z+box.w)*.02;
  for(int j=0;j<AA;j++) for(int i=0;i<AA;i++){
    vec2 w = box.xy+(gl_FragCoord.xy+(vec2(i,j)+.5)/float(AA)-.5)*px; vec3 ro = vec3(w.x, w.y, 260.), rd = vec3(0,0,-1); float t = 120., near = 1e9; vec2 h; bool hit = false;
    for(int k=0;k<150;k++){ h = map(bend(ro+rd*t)); near = min(near, h.x); if(h.x < .012*S){ hit = true; break; } t += h.x*.75; if(t > 400.) break; }
    if(!hit){ float a = 1.-smoothstep(ink-px.x*.5, ink+px.x*.5, near); sum += vec4(vec3(.085,.03,.09)*a, a); continue; }
    vec3 p = ro+rd*t, n = normal(p,.05*S), m = bend(p); vec4 s = skin(h.y, m, bend(n)); vec3 c = pow(s.rgb, vec3(2.2)); float gloss = s.a;
    if(pass > .5){ ns += vec3(n.xy, 1.); sum.a += 1.; continue; }
    vec3 L = normalize(vec3(-.5,.8,.62)), V = vec3(0,0,1), H = normalize(L+V);
    float ao = 1.; for(int k=1;k<=4;k++){ float d = float(k)*.9*S; ao -= max(0.,d-field(p+n*d))/d*.2; } ao = clamp(ao,0.,1.);
    float sh = 1.; { float d = .6*S; for(int k=0;k<22;k++){ float g = field(p+n*.12*S+L*d); sh = min(sh, .5+.5*g/(d*.16)); if(sh < 0.) break; d += clamp(g, .3*S, 3.*S); if(d > 40.*S) break; } sh = smoothstep(0.,1.,clamp(sh,0.,1.)); }
    // Light in soft steps, as a painter lays it: lit, half, shade. Shade leans to violet, never to black
    float nl = dot(n,L)*.5+.5, lit = smoothstep(.42,.6,nl)*mix(.25,1.,sh), up = smoothstep(.74,.95,nl)*sh;
    vec3 col = c*(mix(vec3(.4,.28,.5), vec3(1.05,1.,.93), lit)+up*vec3(.32,.28,.2))*mix(.5,1.,ao);
    col += c*vec3(.35,.2,.25)*pow(max(0.,-n.y),2.)*.35;                                    // light off the ground
    float f = pow(1.-max(n.z,0.),3.); col += (c*.55+.12)*f*smoothstep(-.2,.7,n.y+.35*n.x)*vec3(1.,.9,.72)*1.5*ao;   // the edge of light around the top
    float sp = pow(max(dot(n,H),0.), mix(12.,110.,gloss)); col += smoothstep(.25,.65,sp)*gloss*vec3(1.,.96,.88)*.75*mix(.3,1.,sh);
    if(gloss < 0.) col = c*1.25;                                                              // it shines by itself
    float line = smoothstep(.3,.12,n.z); if(gloss >= 0.) col = mix(col, col*vec3(.35,.2,.35), line*.75);
    col = col/(1.+max(vec3(0.),col-.8)*.5); sum += vec4(pow(clamp(col,0.,1.), vec3(1./2.2)), 1.);
  }
  float k = float(AA*AA); o = pass > .5 ? (ns.z > 0. ? vec4(ns.xy/ns.z*.5+.5, 0., ns.z/k) : vec4(.5,.5,0.,0.)) : sum/k; if(pass < .5 && o.a > 0.) o.rgb /= o.a;
}
