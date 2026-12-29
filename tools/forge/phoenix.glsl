/* The lantern spirit's great bird, flying to the right. ph: one beat of its wings. */
float W(){ return sin(ph*TAU); }
vec2 map(vec3 p){
  vec2 r = vec2(1e9,0.); p.y -= 40.+W()*2.; float b = W();
  ADD(smin(ell(p-vec3(0,0,0),vec3(27.,15.,14.)), bent(p,vec3(14.,3.,0),vec3(27.,8.,0),vec3(30.,20.,0),11.,8.),8.),0.); ADD(ell(p-vec3(4.,-5.,2.),vec3(19.,10.,12.)),1.);
  vec3 h = p-vec3(33.,25.,0.); ADD(ell(h,vec3(12.,11.,10.5)),0.); ADD(max(limb(h,vec3(8.,-1.,0),vec3(24.,-5.,0),5.6,.8),-h.y-7.),2.); ADD(ball(h-vec3(4.4,2.4,8.2),4.2),4.); ADD(bent(h,vec3(-1.,7.,8.),vec3(4.,10.4,9.),vec3(10.,6.,7.),1.4,1.),3.);
  for(int i=0;i<4;i++){ float k = float(i); vec3 a = vec3(-1.-k*2.,9.,0), t = vec3(-8.-k*9.,24.-k*5.+b*1.5,(k-1.5)*2.); ADD(bent(h,a,a+vec3(-1.,10.,0),t,2.6,1.1),i%2==0?2.:3.); ADD(ball(h-t,3.1),5.); }
  // wings: a row of long feathers, each a flat blade, opened like a fan
  for(int s=0;s<2;s++){ float z = s==0?1.:-1.; vec3 sh = vec3(6.,7.,z*9.); for(int i=0;i<8;i++){ float k = float(i)/7., a = mix(1.2,3.05,k)+(s==0?0.:.16)+b*.42*(1.-k*.4)-.12, L = mix(50.,36.,k*k)*(i%2==0?1.:.93); vec3 d = vec3(cos(a)*.86,sin(a),z*(.34+.18*b)); vec3 t = sh+normalize(d)*L; vec3 md = mix(sh,t,.6)+vec3(-1.5,2.,0); float f = min(limb(p,sh,md,2.4,5.),limb(p,md,t,5.,.5)); ADD(f,s==0?(i%2==0?6.:7.):8.); ADD(limb(p,mix(md,t,.62),t+(t-md)*.1,2.4,.4)-.3,2.); } for(int i=0;i<6;i++){ float k = float(i)/5., a = mix(1.3,2.9,k)+b*.4*(1.-k*.4)-.1; vec3 t = sh+normalize(vec3(cos(a)*.86,sin(a),z*.5))*22.; ADD(limb(p,sh,t,5.,4.2),s==0?1.:8.); } }
  // tail: five ribbons with an eye at the end of each
  for(int i=0;i<5;i++){ float k = float(i)-2., w = sin(ph*TAU+k)*3.; vec3 a = vec3(-22.,-1.,k*2.), c = vec3(-44.,3.+k*7.+w,k*3.), t = vec3(-70.+abs(k)*5.,-7.+k*13.-w,k*4.); ADD(bent(p,a,c,t,4.4,2.4),abs(k)<.5?3.:mod(abs(k),2.)<1.5&&abs(k)>1.5?1.:2.); ADD(ell(p-t,vec3(6.6,6.,4.)),0.); ADD(ell(p-t-vec3(0,0,3.),vec3(4.2,3.8,3.)),2.); ADD(ell(p-t-vec3(0,0,5.4),vec3(2.2,2.,1.6)),5.); }
  for(int i=0;i<2;i++){ float z = float(i)*2.-1.; ADD(bent(p,vec3(-6.,-12.,z*5.),vec3(-14.,-20.,z*5.),vec3(-24.,-19.,z*5.),2.2,1.6),2.); }
  return r;
}
vec4 skin(float m, vec3 p, vec3 n){
  p.y -= 40.+W()*2.; float f = .5+.5*sin(p.x*1.1+p.y*.9);
  if(m < .5) return vec4(mix(vec3(.9,.16,.1),vec3(1.,.36,.12),smoothstep(.3,.8,f)*.6),.45); if(m < 1.5) return vec4(1.,.62,.16,.4); if(m < 2.5) return vec4(1.,.82,.3,.8); if(m < 3.5) return vec4(.08,.62,.55,.6);
  if(m < 4.5){ vec2 v = (p.xy-vec2(37.4,27.4))/4.2; vec3 c = mix(vec3(1.),vec3(.1,.03,.08),smoothstep(.72,.62,length(v-vec2(.08,0.)))); c = mix(c,vec3(1.),smoothstep(.3,.22,length(v-vec2(-.2,.28)))); return vec4(c,.95); }
  if(m < 5.5) return vec4(.1,.75,.68,1.); if(m < 6.5) return vec4(1.,.42,.1,.4); if(m < 7.5) return vec4(.93,.2,.1,.4); return vec4(.66,.09,.12,.3);
}
