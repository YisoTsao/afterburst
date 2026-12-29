/* 阿鐵, about 78 tall: bare arms, a leather apron, a topknot and a headband. His hammer is a picture of its own.
   pose: 0 standing, 1 running. C: 0 cloth, 1 cloth in the shade */
float W(){ return sin(ph*TAU); }
vec3 body(vec3 p){ float r = pose == 1. ? 1. : 0.; p.y -= r*1.5*abs(cos(ph*TAU)) + (1.-r)*.6*W(); p.yz = rot(r*.15)*p.yz; p.xz = rot(r*.18*W())*p.xz; return p; }
vec3 headAt(vec3 p){ p = body(p)-vec3(0,42,1.); float r = pose == 1. ? 1. : 0.; p.xz = rot(-r*.22*W())*p.xz; p.yz = rot(-r*.12)*p.yz; return p; }
vec2 map(vec3 P){
  vec2 r = vec2(1e9,0.); float run = pose == 1. ? 1. : 0., s1 = W();
  for(int i=0;i<2;i++){ float s = float(i)*2.-1., a = run*sin(ph*TAU+(s>0.?0.:PI)), l = run*max(0.,cos(ph*TAU+(s>0.?0.:PI))); vec3 foot = vec3(s*7.4, 3.+l*5., a*9.5+.5), hip = vec3(s*5.8,19.,0.); ADD(bent(P,hip,vec3(s*7.4,11.+l*2.,a*4.+2.5*l+1.5),foot+vec3(0,3.,-1.),6.2,4.8),2.); ADD(tor(P-foot-vec3(0,4.4,-.8),4.2,1.2),0.); vec3 z = P-foot; z.yz = rot(-l*.7+max(0.,a)*.25)*z.yz; ADD(max(ell(z-vec3(0,.6,1.6),vec3(5.2,4.6,7.4)),-z.y-2.8),3.); }
  vec3 b = body(P); float chest = ell(b-vec3(0,35.,0.),vec3(15.6,10.6,10.)); chest = smin(chest, ell(b-vec3(0,25.,.5),vec3(11.8,10.,9.4)),5.); chest = smin(chest, ell(vec3(abs(b.x),b.yz)-vec3(6.4,37.,5.4),vec3(6.6,5.,4.6)),2.); ADD(chest,1.);
  // apron, straps, belt, buckle
  float ap = max(max(chest-1., abs(b.x)-9.6+.18*(b.y-30.)), max(b.y-39., -b.z-1.)); ap = max(ap, 20.-b.y); vec3 z = b; z.z += run*s1*.4; float sk = max(max(abs(length(z.xz*vec2(.9,1.))-10.4-.12*(22.-z.y))-.8, max(z.y-22.5,8.-z.y)), -z.z-1.); ADD(ap,4.); ADD(sk*.8,4.); ADD(tor((b-vec3(0,21.6,.3))*vec3(.92,1.,1.),11.,2.1),0.); ADD(cyl((b-vec3(0,21.8,13.)).xzy,1.2,4.2,.6),5.);
  for(int i=0;i<2;i++){ float s = float(i)*2.-1.; ADD(bent(b,vec3(s*7.4,38.,8.8),vec3(s*9.4,45.,4.),vec3(s*8.,43.,-5.),1.5,1.5),4.); float a = run*sin(ph*TAU+(s>0.?PI:0.)); vec3 sh = vec3(s*16.,38.,0.), el = vec3(s*22.,28.,-1.-a*3.), h = vec3(s*19.5,18.5+run*4.,5.+a*8.); if(s > 0.){ el = vec3(22.,27.,1.); h = vec3(14.,30.+a,11.); } float arm = smin(ball(b-sh,6.6), limb(b,sh,el,5.8,5.),3.); arm = smin(arm, limb(b,el,h,5.4,3.9),2.); ADD(arm,1.); vec3 d = normalize(h-el); vec3 q = b-(el+d*length(h-el)*.68); float along = dot(q,d); ADD(max(length(q-d*along)-5.4, abs(along)-2.6)-.4,6.); ADD(ell(b-h-d*2.2,vec3(4.6)),1.); }
  // head
  vec3 h = headAt(P); ADD(ell(h-vec3(0,12.5,1.5),vec3(12.4,12.,11.4)),7.); ADD(ell(h-vec3(0,15.5,-1.6),vec3(13.6,12.4,11.8)),8.); for(int i=0;i<2;i++){ float s = float(i)*2.-1.; ADD(ell(h-vec3(s*12.6,11.6,0.),vec3(2.2,3.4,2.8)),1.); ADD(bent(h,vec3(s*1.8,14.2,12.8),vec3(s*5.,16.4,12.8),vec3(s*8.8,16.,10.),1.,1.6),8.); }
  float be = ell(h-vec3(0,5.2,4.4),vec3(10.6,8.4,8.2)); be = max(be, -ell(h-vec3(0,11.4,11.),vec3(8.4,5.,9.))); be += .3*sin(h.x*2.2+h.y*.6); ADD(be*.85,8.); ADD(bent(h,vec3(-6.4,5.8,12.),vec3(0.,9.8,14.),vec3(6.4,5.8,12.),1.,1.),8.); ADD(ell(h-vec3(0,9.6,13.2),vec3(2.4,1.9,2.)),1.);
  { float d = tor((h-vec3(0,18.4,-.4)-vec3(0,.1*h.z,0))*vec3(.98,1.,1.06),12.8,2.); ADD(d,0.); ADD(ball(h-vec3(0,19.8,13.),2.),5.); ADD(ball(h-vec3(0,29.6,-2.5),5.4)+.2*sin(h.x*3.),8.); ADD(tor(h-vec3(0,25.8,-2.),3.4,1.4),0.); vec3 t = vec3(-14.,17.,-10.); float f = 2.*sin(ph*TAU); ADD(bent(h,t,t+vec3(-6.,1.+f,-6.),t+vec3(-13.,-3.-f+run*5.,-8.-run*3.),1.5,2.2),0.); ADD(bent(h,t,t+vec3(-3.,-5.-f*.5,-5.),t+vec3(-8.,-11.+f+run*8.,-7.-run*4.),1.4,2.),9.); }
  return r;
}
vec4 skin(float m, vec3 P, vec3 n){
  vec3 h = headAt(P), b = body(P); vec3 S = vec3(.93,.66,.47);
  if(m < .5) return vec4(C[0],.35); if(m < 1.5){ vec3 c = S; c = mix(c, vec3(.75,.42,.3), smoothstep(.4,.0,abs(b.x))*step(28.,b.y)*step(b.y,39.)*.5); return vec4(c,.45); } if(m < 2.5) return vec4(.24,.29,.45,.1); if(m < 3.5) return vec4(.2,.14,.18,.7);
  if(m < 4.5){ vec3 c = vec3(.52,.28,.15); c = mix(c, vec3(.78,.5,.26), smoothstep(.5,.2,abs(b.y-10.2))*step(.3,fract(b.x*.5))); float sp = hash(floor(b.xy*.5)); c = mix(c, vec3(1.,.6,.2), step(.95,sp)*.8); return vec4(c,.3); }
  if(m < 5.5) return vec4(1.,.74,.24,.95); if(m < 6.5) return vec4(mix(vec3(.33,.38,.5),vec3(.62,.68,.8),step(.6,fract(b.y*.4))),.8);
  if(m < 7.5){ vec3 c = S*1.04; vec2 v = h.xy-vec2(0.,12.2); if(h.z > 3.){ float s = sign(v.x); vec2 g = vec2(v.x-s*4.7,v.y); c = mix(c, vec3(.12,.05,.08), smoothstep(1.08,.92,length(g/vec2(1.7,2.2)))); c = mix(c, vec3(1.), smoothstep(.8,.6,length(g-vec2(-.5,.8)))); vec2 k = v-vec2(0.,-5.4); float mo = max(length(k/vec2(3.6,2.4))-1., k.y/2.); c = mix(c, vec3(1.,.97,.9), smoothstep(.1,-.05,mo)); c = mix(c, S*.72, smoothstep(.35,.1,abs(v.x-7.6-.35*v.y))*step(abs(v.y+2.),2.6)); c = mix(c, vec3(.9,.45,.33), smoothstep(1.,.2,length(vec2(abs(v.x)-7.6,v.y+2.9)/vec2(2.4,1.6)))*.5); } return vec4(c,.35); }
  if(m < 8.5) return vec4(.17,.12,.18,.6); return vec4(C[1],.3);
}
