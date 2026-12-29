/* The blue cub that shows the way: a small lion on four legs. It is seen from the side. C: 0 fur, 1 tips, 2 cream */
float W(){ return sin(ph*TAU); }
vec2 map(vec3 P){
  vec2 r = vec2(1e9,0.); float run = pose; vec3 b = P; b.y -= run*2.4*abs(W())+(1.-run)*.5*W(); b.xy = rot(-run*.1*cos(ph*TAU))*b.xy;
  for(int i=0;i<4;i++){ float f = i < 2 ? 1. : -1., s = i%2 == 0 ? 1. : -1., a = ph*TAU+(f>0.?0.:PI*.75)+s*.35; vec3 foot = vec3(f*11.+run*8.*sin(a)-2., 2.6+run*5.*max(0.,cos(a)), s*6.), hip = vec3(f*9.-3.,14.,s*5.2); ADD(limb(P,hip,foot+vec3(-1,2.,0),5.6,3.8),0.); ADD(ell(P-foot-vec3(1.,0,0),vec3(5.,3.1,4.2)),2.); }
  ADD(ell(b-vec3(-4.,18.,0),vec3(17.,10.6,10.4)),0.); ADD(ell(b-vec3(-2.,12.5,0),vec3(13.,6.,8.)),2.);
  for(int i=0;i<4;i++){ float k = float(i); vec3 c = vec3(-23.-k*2.4, 22.+k*6., 0.); c.x += sin(ph*TAU+k)*1.4; ADD(ell(b-c,vec3(6.6-k*1.,6.4,5.4-k*.7)),mod(k,2.)); }
  vec3 h = b-vec3(12.,30.,0.); h.xy = rot(.08*W())*h.xy; h.xz = rot(-.75)*h.xz; // the head turns to the viewer: z is its front
  { vec2 v = h.xy; float a = atan(v.y,v.x), st = TAU/12.; for(int k=0;k<2;k++){ float id = (floor(a/st+(k==0?0.:.5))+(k==0?.5:0.))*st; vec3 z = h-vec3(cos(id)*14.6,sin(id)*14.,k==0?1.:-4.); float d = ball(z,5.); d += .35*sin(atan(z.y,z.x)-id+length(z.xy)*2.1); ADD(d,k==0?(mod(floor(a/st)+12.,2.)<.5?1.:2.):0.); } }
  ADD(ell(h-vec3(0,0,1.),vec3(14.,13.4,12.4)),0.); float mu = smin(ell(h-vec3(0,-4.6,9.),vec3(9.6,6.6,7.)), ell(vec3(abs(h.x),h.yz)-vec3(4.,-4.4,13.),vec3(4.6,3.8,4.)),2.); ADD(max(mu,-ell(h-vec3(0,-8.8,14.),vec3(5.2,2.8,5.))),2.); ADD(ell(h-vec3(0,-8.6,12.),vec3(4.6,2.6,4.4)),6.); ADD(ell(h-vec3(0,-.6,16.4),vec3(2.9,2.,2.)),5.);
  for(int i=0;i<2;i++){ float s = float(i)*2.-1.; ADD(ball(h-vec3(s*5.8,3.8,9.6),4.7),4.); ADD(bent(h,vec3(s*2.2,8.6,12.),vec3(s*6.4,12.6,11.),vec3(s*11.4,8.8,7.),1.1,1.7),3.); vec3 q = h-vec3(s*11.,13.4,-1.); q.xy = rot(s*.6)*q.xy; ADD(ell(q,vec3(4.,5.8,2.6)),1.); }
  ADD(limb(h,vec3(0,12.,5.),vec3(0,21.,2.),2.6,.3),7.); return r;
}
vec4 skin(float m, vec3 P, vec3 n){
  if(m < .5) return vec4(C[0],.15); if(m < 1.5) return vec4(C[1],.15); if(m < 2.5) return vec4(C[2],.1); if(m < 3.5) return vec4(.1,.42,.5,.4);
  if(m < 4.5){ vec3 b = P; b.y -= pose*2.4*abs(W())+(1.-pose)*.5*W(); b.xy = rot(-pose*.1*cos(ph*TAU))*b.xy; vec3 h = b-vec3(12.,30.,0.); h.xy = rot(.08*W())*h.xy; h.xz = rot(-.75)*h.xz; vec2 v = (h.xy-vec2(sign(h.x)*5.8,3.8))/4.7; vec3 c = mix(vec3(1.), vec3(.09,.05,.12), smoothstep(.68,.6,length(v-vec2(0.,-.04)))); c = mix(c, vec3(1.), smoothstep(.26,.2,length(v-vec2(-.22,.26)))); c = mix(c, vec3(1.), smoothstep(.14,.09,length(v-vec2(.22,-.24)))); return vec4(c,.95); }
  if(m < 5.5) return vec4(.9,.25,.25,.9); if(m < 6.5) return vec4(.95,.42,.45,.3); return vec4(1.,.76,.24,.9);
}
