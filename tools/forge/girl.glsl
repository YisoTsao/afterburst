/* The little girl under her lion hood. In picture units, about 72 tall. pose: 0 standing, 1 running, 2 casting.
   C: 0 robe, 1 sleeves and mane, 2 trim, 3 gold line, 4 sash, 5 shoe, 6 brow, 7 fringe */
float W(){ return sin(ph*TAU); }
vec3 body(vec3 p){ float r = pose == 1. ? 1. : 0.; p.y -= r*1.6*abs(cos(ph*TAU)) + (1.-r)*.5*W(); p.yz = rot(r*.13)*p.yz; p.xz = rot(r*.16*W())*p.xz; return p; }
vec3 headAt(vec3 p){ p = body(p)-vec3(0,29,0); float r = pose == 1. ? 1. : 0.; p.xz = rot(-r*.2*W())*p.xz; p.xy = rot(r*.05*W()+(1.-r)*.02*W())*p.xy; p.yz = rot(-r*.1+(pose == 2. ? -.12 : 0.))*p.yz; return p; }
const vec3 F = vec3(13.4,11.8,11.6);
vec2 map(vec3 P){
  vec2 r = vec2(1e9,0.); float run = pose == 1. ? 1. : 0., s1 = W();
  // legs and shoes
  for(int i=0;i<2;i++){ float s = float(i)*2.-1., a = run*sin(ph*TAU+(s>0.?0.:PI)), l = run*max(0.,cos(ph*TAU+(s>0.?0.:PI))); vec3 foot = vec3(s*4.6, 2.6+l*4.6, a*8.5+.5), hip = vec3(s*4.2,14.,0.); ADD(bent(P,hip,vec3(s*4.6,8.5+l*2.,a*3.5+2.*l+1.),foot+vec3(0,2.,-1.),3.,2.6),1.); vec3 z = P-foot; z.yz = rot(-l*.7+max(0.,a)*.25)*z.yz; ADD(max(ell(z-vec3(0,.3,1.2),vec3(3.9,3.4,5.6)),-z.y-2.3),2.); ADD(ell(z-vec3(0,1.6,5.8),vec3(1.7)),3.); }
  vec3 b = body(P);
  // the robe swings behind her stride
  vec3 z = b; z.z += run*.02*(29.-b.y)*(29.-b.y)*.3; z.x += run*s1*(24.-b.y)*.05; float w = mix(12.4,5.2,smoothstep(9.,30.,z.y)); float fold = .35*sin(atan(z.x,z.z)*9.)*smoothstep(24.,10.,z.y); ADD((max(length(z.xz*vec2(1.,1.12))-w-fold, max(z.y-31.,9.-z.y))-.8)*.8,0.);
  { float a = atan(z.x,z.z); vec3 t = z-vec3(0,9.6,0); float puff = .35*sin(a*22.)+.3*sin(t.y*3.+a*9.); ADD((length(vec2(length(t.xz*vec2(1.,1.1))-12.4,t.y))-2.5-puff)*.85,4.); }
  ADD(tor((z-vec3(0,20.5,0))*vec3(1,1,1.1),8.4,1.3),5.); ADD(ell(z-vec3(0,20.4,9.),vec3(2.6,2.2,1.6)),3.);
  // arms
  for(int i=0;i<2;i++){ float s = float(i)*2.-1., a = run*sin(ph*TAU+(s>0.?PI:0.)); vec3 sh = vec3(s*6.4,27.,0.), el, h; if(s < 0.){ el = vec3(-12.,21.,-1.-a*3.); h = vec3(-14.5,16.5+run*3.,2.+a*8.); if(pose == 2.){ el = vec3(-13.,24.,-3.); h = vec3(-18.,24.,-4.); } } else { el = vec3(12.5,21.5,2.); h = vec3(16.,23.+a*1.2,8.); if(pose == 2.){ el = vec3(13.,29.,6.); h = vec3(17.,35.,11.); } }
    ADD(bent(b,sh,el,h,3.2,5.),6.); vec3 d = normalize(h-el); ADD(ell(b-h-d*.6,vec3(5.2))+.3*sin(b.x*5.)*sin(b.y*5.),4.); ADD(ball(b-h-d*4.6,3.1),1.);
    if(s > 0.){ vec3 g = h+d*4.6, tip = pose == 2. ? g+vec3(5.,16.,6.) : g+vec3(4.,16.,2.); ADD(limb(b,g-(tip-g)*.25,tip,.95,.8),7.); ADD(ball(b-tip,3.),8.); for(int k=0;k<5;k++){ float t = float(k)/5.*TAU+ph*TAU*.2; vec3 v = vec3(cos(t),sin(t),0.); ADD(limb(b,tip,tip+v*6.4,1.5,.15),8.); } } }
  // head: face, fringe, hood, ring of fleece, the lion's own face above hers
  vec3 h = headAt(P); ADD(ell(h-vec3(0,12.,2.),F),9.); ADD(ell(h-vec3(0,15.,-1.),vec3(14.4,12.4,12.)),10.);
  { vec3 g = h-vec3(0,20.6,8.4); g.x += 2.; float e = ell(g,vec3(10.4,4.8,4.8)); e = min(e, ell(h-vec3(9.6,17.6,7.4),vec3(3.2,5.6,4.))); e = min(e, ell(h-vec3(-10.4,16.4,7.2),vec3(3.,6.4,4.))); ADD(e+.12*sin(h.x*3.4),10.); }
  float hd = ell(h-vec3(0,17.5,-2.6),vec3(17.4,16.2,15.)); hd = max(hd, -ell(h-vec3(0,11.,12.),vec3(12.6,12.6,17.))); hd = max(hd, -(h.y-3.)); ADD(hd,11.);
  { vec2 v = (h.xy-vec2(0,13.))/vec2(1.,.96); float a = atan(v.y,v.x), n = 15., id = floor(a/TAU*n+.5)/n*TAU, z0 = 7.2-3.*abs(sin(id))*step(0.,sin(id)); if(abs(id+PI*.5) > .55){ ADD(ell(h-vec3(cos(id)*14.4,13.+sin(id)*13.4,z0),vec3(3.6))+.22*sin(h.x*4.)*sin(h.y*4.+h.z*3.),4.); } id = (floor(a/TAU*n)+.5)/n*TAU; if(abs(id+PI*.5) > .7) ADD(ell(h-vec3(cos(id)*17.,14.5+sin(id)*15.4,1.),vec3(4.4)),12.); }
  for(int i=0;i<2;i++){ float s = float(i)*2.-1.; vec3 e = vec3(s*6.9,31.6,8.2); ADD(ball(h-e,4.9),13.); ADD(bent(h,vec3(s*2.4,34.2,12.),vec3(s*8.,39.6,11.),vec3(s*13.6,34.6,6.6),1.2,1.9),14.); vec3 q = h-vec3(s*15.2,30.4+.6*run*s1,-1.); q.xy = rot(s*.6)*q.xy; ADD(ell(q,vec3(4.,6.6,2.8)),15.); vec3 t = vec3(s*(16.4+run*1.2),1.2+run*1.5*sin(ph*TAU+1.),4.-run*3.); ADD(limb(h,vec3(s*15.,8.,5.),t,.6,.6),3.); ADD(ball(h-t,2.9)+.2*sin(h.y*6.)*sin(h.x*6.),16.); }
  ADD(ell(h-vec3(0,28.4,13.),vec3(3.6,2.4,2.4)),3.); { vec3 q = h-vec3(0,33.8,6.); ADD(limb(q,vec3(0),vec3(0,9.,-1.5),3.1,.4)+.12*sin(q.y*2.6),3.); ADD(ball(h-vec3(0,34.4,9.6),2.1),17.); }
  return r;
}
vec4 skin(float m, vec3 P, vec3 n){
  vec3 h = headAt(P), b = body(P);
  if(m < .5){ vec3 c = C[0]; float y = b.y-12.; if(b.z > 0.){ c = mix(c, C[3], smoothstep(.75,.4,abs(abs(b.x)-1.9))*step(b.y,28.)); } c = mix(c, C[3], smoothstep(.55,.25,abs(b.y-14.6))); float a = atan(b.x,b.z)*4.; vec2 g = vec2(fract(a)-.5,(b.y-16.9)/3.4); c = mix(c, C[3], smoothstep(.3,.2,length(g))*.9); return vec4(c,.25); }
  if(m < 1.5) return vec4(1.,.84,.72,.3); if(m < 2.5) return vec4(C[5],.8); if(m < 3.5) return vec4(1.,.76,.24,.95); if(m < 4.5) return vec4(C[2],.05); if(m < 5.5) return vec4(C[4],.5);
  if(m < 6.5) return vec4(mix(C[1], C[3], smoothstep(.5,.2,abs(length(b.xy-vec2(sign(b.x)*11.,22.))-2.4))*.7),.25); if(m < 7.5) return vec4(.55,.3,.14,.4); if(m < 8.5) return vec4(1.,.95,.7,-1.);
  if(m < 9.5){ // her face, painted: big eyes, blush, a small open smile
    vec3 c = vec3(1.,.885,.79); vec2 v = h.xy-vec2(0.,10.6); if(h.z > 4.){ float s = sign(v.x); vec2 e = vec2(abs(v.x)-5.1, v.y); bool shut = pose == 0. && ph > .7; 
      if(shut) c = mix(c, vec3(.2,.08,.12), smoothstep(.75,.45,abs(length(e-vec2(0.,1.6))-2.6))*step(e.y,.6)); else { float d = length(e/vec2(2.55,3.5)); c = mix(c, vec3(.17,.07,.12), smoothstep(1.06,.94,d)); c = mix(c, vec3(.55,.22,.12), smoothstep(.75,.6,length((e+vec2(0.,1.1))/vec2(2.2,2.3)))*.9); vec2 g = vec2(v.x-s*5.1,v.y); c = mix(c, vec3(1.), smoothstep(1.2,.95,length(g-vec2(-.75,1.4)))); c = mix(c, vec3(1.), smoothstep(.7,.45,length(g-vec2(.9,-1.3)))*.9); c = mix(c, vec3(.17,.07,.12), smoothstep(.45,.2,abs(e.y-3.2+.13*e.x*e.x*1.4))*step(abs(e.x-.5),3.2)); }
      c = mix(c, vec3(1.,.5,.48), smoothstep(1.,.3,length(vec2(abs(v.x)-8.4,v.y+3.9)/vec2(2.5,1.6)))*.75); vec2 k = v-vec2(0.,-4.3); float mo = max(length(k/vec2(2.2,2.1))-1., k.y/2.); c = mix(c, vec3(.62,.13,.17), smoothstep(.12,-.05,mo)); c = mix(c, vec3(1.,.5,.5), smoothstep(.12,-.05,max(mo,length((k+vec2(0.,2.))/vec2(1.6,1.1))-1.))); }
    return vec4(c,.15); }
  if(m < 10.5) return vec4(.2,.1,.17,.75); if(m < 11.5) return vec4(C[0],.3); if(m < 12.5) return vec4(C[1],.15);
  if(m < 13.5){ vec2 v = (h.xy-vec2(sign(h.x)*6.9,31.6))/4.9-vec2(.12,.05); vec3 c = mix(vec3(1.,.99,.95), vec3(.1,.04,.08), smoothstep(.6,.52,length(v))); c = mix(c, vec3(1.), smoothstep(.22,.16,length(v-vec2(-.2,.22)))); return vec4(c,.95); }
  if(m < 14.5) return vec4(C[6],.35); if(m < 15.5) return vec4(mix(C[1], C[2], smoothstep(.2,.6,n.z)*.7),.15); if(m < 16.5) return vec4(C[4],.1); return vec4(.45,.93,.92,1.);
}
