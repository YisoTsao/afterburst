/* The Nian: a lion-dance head on four paws. Written around a radius of 1 and grown to R.
   C: 0 mane, 1 mane tips, 2 face, 3 brow, 4 horn, 5 nose. pose: 0 calm, 1 frightened, 2 roaring */
vec3 eyeAt(float s){ return vec3(s*.33,1.08,.72); }
float step1(float a){ return max(0.,sin(ph*TAU+a)); }
vec2 map(vec3 P){
  vec3 p = P/R; vec2 r = vec2(1e9,0.); float sw = sin(ph*TAU), hop = (1.-cos(ph*2.*TAU))*.035; vec3 h = p-vec3(0.,hop+.06,0.); h.xy = rot(sw*.05)*h.xy;
  // paws
  if(PAWS > .5) for(int i=0;i<4;i++){ float s = i%2 == 0 ? 1. : -1., b = i < 2 ? 1. : 0., a = (s*b+s*(b-1.)) > 0. ? 0. : PI; vec3 c = vec3(s*(.44+.08*b), .13+.13*step1(a), b > .5 ? .42 : -.35), z = p-c-vec3(0,0,.12*cos(ph*TAU+a)); float d = smin(ell(z,vec3(.27,.2,.33)), limb(z,vec3(0,.05,-.05),vec3(-s*.06,.45,-.15),.2,.24), .12); ADD(d,1.); for(int k=-1;k<2;k++) ADD(ball(z-vec3(float(k)*.12,-.06,.29),.075),9.); }
  // the head, and a ring of curls round it, each wound like a snail
  float fluff = .02*sin(h.x*19.)*sin(h.y*17.+h.z*9.); ADD(ell(h-vec3(0,1.,-.12),vec3(.9,.86,.78))+fluff,0.);
  { vec2 v = h.xy-vec2(0,1.); float a = atan(v.y,v.x), st = TAU/CURLS;
    for(int k=0;k<2;k++){ float id = floor(a/st+(k==0?0.:.5)), b = (id+(k==0?.5:0.))*st; vec3 c = vec3(vec2(cos(b)*.9,sin(b)*.86)*(k==0?1.:1.07), k==0?.2:-.16), z = h-vec3(0,1.,0)-c; float odd = mod(id+8.*CURLS,2.); float d = ell(z,vec3(.3,.3,.25)); float g = atan(z.y,z.x)-b, w = length(z.xy); d += .018*sin(g+w*34.); ADD(d, KING > .5 ? (k==0 ? mod(id+30.,3.) < .5 ? 0. : mod(id+30.,3.) < 1.5 ? 1. : 1.9 : mod(id+30.,3.) < .5 ? 1.9 : mod(id+30.,3.) < 1.5 ? 0. : 1.) : k==0 ? (odd < .5 ? 0. : 1.) : 2.); } }
  // face, cheeks, muzzle. Small beasts have a larger one, so it still reads at their size
  h = vec3(0.,.9,.2)+(h-vec3(0.,.9,.2))/FACE;
  float f = ell(h-vec3(0,.96,.3),vec3(.7,.62,.52)); f = smin(f, ell(vec3(abs(h.x),h.yz)-vec3(.24,.76,.74),vec3(.27,.2,.2)),.16); f = smin(f, ell(h-vec3(0,1.02,.8),vec3(.13,.2,.12)),.14);
  float open = pose > 1.5 ? 1. : pose > .5 ? .55 : MOUTH; vec3 mz = h-vec3(0,.6-.06*open,.84); float mo = ell(mz,vec3(pose>.5&&pose<1.5?.16:.4,.1+.17*open,.3)); if(open > .2){ f = max(f,-mo); ADD(max(ell(h-vec3(0,.72,.4),vec3(.56,.42,.4)),-f-.02),6.); ADD(ell(h-vec3(0,.52-.09*open,.72),vec3(.2,.07,.22)),7.); } ADD(f,3.);
  if(pose < .5 || pose > 1.5) for(int i=0;i<2;i++){ float s = float(i)*2.-1.; vec3 a = vec3(s*.27,.68,.93); ADD(limb(h,a,a+vec3(-s*.02,-.19,.03),.075,.012),9.); if(open > .6) ADD(limb(h,vec3(s*.2,.44-.1*open,.86),vec3(s*.19,.58-.1*open,.9),.055,.01),9.); }
  ADD(ell(h-vec3(0,.86,.98),vec3(.16,.1,.11)),5.);
  for(int i=0;i<2;i++){ float s = float(i)*2.-1.; vec3 e = eyeAt(s); float big = pose > .5 && pose < 1.5 ? .29 : .255; ADD(ball(h-e,big),4.);
    vec3 a = pose > .5 && pose < 1.5 ? vec3(s*.13,1.42,.88) : vec3(s*.07,1.17,1.), b = pose > .5 && pose < 1.5 ? vec3(s*.6,1.28,.72) : vec3(s*.66,1.5,.68); ADD(bent(h,a,(a+b)*.5+vec3(0,.08,.1),b,.085,.13),8.);
    if(EARS > .5) ADD(max(ell((h-vec3(s*.72,1.66,.05))*1.,vec3(.2,.28,.12)),-1e3),1.); }
  // horns
  if(HORN == 1){ vec3 z = h-vec3(0,1.62,.34); ADD(limb(z,vec3(0),vec3(0,.72,.1),.19,.02)+.012*sin(z.y*34.),10.); }
  if(HORN == 2) for(int i=0;i<2;i++){ float s = float(i)*2.-1.; ADD(bent(h,vec3(s*.36,1.66,.2),vec3(s*1.1,1.72,.12),vec3(s*1.02,2.42,.1),.17,.02),10.); ADD(limb(h,vec3(s*.72,1.82,.16),vec3(s*.6,2.14,.2),.085,.02),10.); }
  if(HORN == 3) for(int k=-1;k<2;k++){ float x = float(k); ADD(bent(h,vec3(x*.12,1.6,.28),vec3(x*.3,2.05,.3),vec3(x*.62,2.2-abs(x)*.12,.1),.16,.03),k==0?1.:0.); }
  EXTRA
  r.x *= R; return r;
}
vec4 skin(float m, vec3 P, vec3 n){
  vec3 p = P/R; float hop = (1.-cos(ph*2.*TAU))*.035; vec3 h = p-vec3(0.,hop+.06,0.); h.xy = rot(sin(ph*TAU)*.05)*h.xy;
  if(m < 2.5){ vec3 c = m < .5 ? C[0] : m < 1.5 ? C[1] : m < 1.95 ? C[9] : mix(C[0],vec3(.1,.03,.12),.38); vec2 v = h.xy-vec2(0,1.); float a = atan(v.y,v.x), st = TAU/CURLS; float k = m < 1.95 && (KING < .5 || length(v) < 1.02) ? 0. : 1.; if(length(v) > .62 && h.y > .3){ float id = floor(a/st+(k<.5?0.:.5)), b = (id+(k<.5?.5:0.))*st; vec2 z = v-vec2(cos(b)*.9,sin(b)*.86)*(k<.5?1.:1.07); float g = atan(z.y,z.x)-b, w = length(z); c = mix(c, mix(C[6],c,.25), smoothstep(.35,.95,sin(g+w*34.))*smoothstep(.31,.24,w)*.75); } return vec4(c,.12); }
  h = vec3(0.,.9,.2)+(h-vec3(0.,.9,.2))/FACE;
  if(m < 3.5){ vec3 c = C[2]; float bl = smoothstep(.2,.05,length(vec2(abs(h.x)-.5,h.y-.8))); c = mix(c,vec3(1.,.45,.4),bl*.5); c = mix(c, C[0], smoothstep(1.25,1.5,h.y+.12*abs(h.x))*.6); if(pose < .5 && MOUTH < .2){ float w = h.y-(.6+.5*h.x*h.x+.0); c = mix(c,vec3(.16,.04,.1), step(abs(h.x),.42)*smoothstep(.05,.03,abs(w))); } return vec4(c,.25); }
  if(m < 4.5){ vec3 e = eyeAt(sign(h.x)); vec2 v = (h.xy-e.xy)/.26; bool sc = pose > .5 && pose < 1.5; if(sc && KING > .5){ vec2 w = v; float x = min(abs(w.x-w.y),abs(w.x+w.y)); return vec4(mix(vec3(1.,.98,.94), vec3(.12,.04,.1), smoothstep(.26,.18,x)*smoothstep(.85,.75,length(w))),.95); } vec2 g = v-(sc ? vec2(0.,-.05) : vec2(.12-.12*sign(h.x),-.1)); float d = length(g); vec3 c = vec3(1.,.98,.94); float R0 = sc ? .26 : .6; if(!sc) c = mix(c, C[7], smoothstep(R0+.05,R0-.02,d)); c = mix(c, vec3(.09,.03,.08), smoothstep(R0*.72+.04,R0*.72-.03,d)); c = mix(c, vec3(1.), smoothstep(.2,.14,length(v-vec2(-.18,.24)))); c = mix(c,vec3(1.),smoothstep(.1,.06,length(v-vec2(.2,-.2)))*.8); return vec4(c,.95); }
  if(m < 5.5) return vec4(C[5],.9); if(m < 6.5) return vec4(.3,.05,.1,0.); if(m < 7.5) return vec4(1.,.42,.46,.5); if(m < 8.5) return vec4(C[3],.3); if(m < 9.5) return vec4(1.,.97,.88,.6); if(m < 10.5) return vec4(mix(C[4]*.72,C[4],smoothstep(-.4,.4,sin(h.y*34.))),.7);
  return MORE;
}
