/* Lamps, tools, what is thrown, and the pieces of the king's body. SHAPE says which. pose 1: it is lit or hot. */
float W(){ return 0.; }
vec2 map(vec3 p){
  vec2 r = vec2(1e9,0.);
#if SHAPE == 0
  ADD(cyl(p-vec3(0,2.6,0),2.4,15.,1.2),2.); ADD(cyl(p-vec3(0,7.6,0),3.,10.,1.4),3.); ADD(cyl(p-vec3(0,32.,0),26.,2.8,.6),2.); ADD(tor(p-vec3(0,14.,0),3.4,1.3),1.); ADD(tor(p-vec3(0,51.,0),3.4,1.3),1.);
  { vec3 z = p-vec3(0,77.,0); float a = atan(z.x,z.z); ADD(ell(z,vec3(20.5,21.5,20.5))+.7*abs(cos(a*6.))*smoothstep(22.,6.,abs(z.y)),0.); } ADD(cyl(p-vec3(0,99.5,0),2.4,10.5,1.),1.); ADD(cyl(p-vec3(0,55.,0),2.4,10.5,1.),1.); { vec3 z = p-vec3(0,104.5,0); float d = max(length(z.xz)*.62+z.y*.8-4.6,-z.y-1.8); ADD(d,3.); ADD(ball(p-vec3(0,109.8,0),2.4),1.); }
  for(int i=0;i<7;i++){ float a = float(i)/7.*TAU; ADD(limb(p,vec3(cos(a)*7.,53.,sin(a)*7.),vec3(cos(a)*7.6,41.,sin(a)*7.6),1.2,.9),3.); }
#elif SHAPE == 1
  ADD(cyl(p-vec3(0,51.,0),7.,1.1,.4),4.); { vec3 z = p-vec3(0,24.,0); float a = atan(z.x,z.z); ADD(ell(z,vec3(21.,19.,21.))+.7*abs(cos(a*6.))*smoothstep(20.,6.,abs(z.y)),0.); } ADD(cyl(p-vec3(0,43.4,0),2.6,10.,1.),1.); ADD(cyl(p-vec3(0,5.,0),2.6,10.,1.),1.); for(int i=0;i<7;i++){ float a = float(i)/7.*TAU; ADD(limb(p,vec3(cos(a)*6.6,3.,sin(a)*6.6),vec3(cos(a)*7.2,-11.,sin(a)*7.2),1.2,.9),3.); }
#elif SHAPE == 2
  ADD(cyl(p-vec3(0,30.,0),29.,26.,3.),0.); ADD(tor(p-vec3(0,53.,0),26.,3.2),1.); ADD(tor(p-vec3(0,8.,0),26.,3.2),1.); ADD(cyl(p-vec3(0,60.,0),2.,21.,1.5),5.); ADD(bent(p,vec3(0,60.,0),vec3(2.,74.,0),vec3(12.,76.,2.),2.2,1.8),6.); ADD(ball(p-vec3(13.,77.,2.),4.),7.);
#elif SHAPE == 3
  { float d = cyl(p.xzy,1.4,7.4,.5); d = max(d,-bx(p,vec3(2.,2.,9.),.1)); d = min(d, max(tor(p.xzy,6.6,1.),-1e3)+0.); d = min(d, max(bx(p,vec3(2.9,2.9,1.9),.3),-bx(p,vec3(2.,2.,9.),.1))); ADD(d,1.); }
#elif SHAPE == 4
  { float w = mix(5.6,4.4,smoothstep(-12.,30.,p.y)); w = min(w,(41.-p.y)*.62); float d = max(abs(p.x)-w,abs(p.z)-1.+.28*abs(p.x)-1.); d = max(d,-12.-p.y); ADD(d*.8,8.); for(int i=0;i<3;i++) ADD(ell(p-vec3(0,2.+float(i)*10.,1.8),vec3(2.1,2.1,1.2)),0.); ADD(bx(p-vec3(0,-13.6,0),vec3(11.,2.6,3.4),1.2),1.); ADD(limb(p,vec3(0,-16.,0),vec3(0,-29.,0),3.,2.7)+.25*sin(p.y*2.4+p.x),3.); ADD(ball(p-vec3(0,-32.,0),3.8),1.); for(int i=0;i<2;i++){ float s = float(i)*2.-1.; ADD(limb(p,vec3(0,-34.,0),vec3(s*3.4,-42.,0),1.6,.9),0.); } }
#elif SHAPE == 5
  ADD(limb(p,vec3(0,-6.,0),vec3(0,44.,0),3.8,3.4),9.); ADD(ball(p-vec3(0,-6.5,0),4.6),1.); for(int i=0;i<4;i++) ADD(tor((p-vec3(0,1.+float(i)*4.2,0)).xyz+vec3(0,p.x*.25,0),3.7,1.1),0.); { vec3 z = p-vec3(0,56.,0); ADD(bx(z,vec3(23.,14.,12.5),2.5),10.); for(int i=0;i<2;i++){ float s = float(i)*2.-1.; ADD(bx(z-vec3(s*22.5,0,0),vec3(5.,16.5,15.),2.),1.); } ADD(bx(z,vec3(5.,15.8,14.2),1.4),1.); ADD(ell(z-vec3(0,0,14.4),vec3(4.2,4.2,2.6)),0.); }
#elif SHAPE == 6
  { vec3 z = p-vec3(-6.,0,0); ADD(bx(z-vec3(0,4.6,0),vec3(28.,4.6,14.),1.6),11.); float w = 11.+.022*pow(abs(z.y-20.),2.); ADD(max(bx(z-vec3(0,20.,0),vec3(w,14.,8.+.01*pow(abs(z.y-20.),2.)),2.)*.8,-1e3),11.); ADD(bx(z-vec3(8.,42.,0),vec3(33.,10.,13.),2.),10.); ADD(limb(z*vec3(1.,1.15,1.),vec3(-22.,52.,0),vec3(-54.,56.,0),9.5,1.),10.); ADD(bx(z-vec3(8.,51.6,0),vec3(33.4,1.4,13.4),.8),12.); ADD(bx(z-vec3(12.,39.,12.8),vec3(12.5,7.,1.3),1.),0.); }
#elif SHAPE == 7
  { ADD(ball(p,14.6),0.); ADD(tor(p,14.4,1.6),1.); for(int i=0;i<26;i++){ float k = float(i)+.5, y = 1.-2.*k/26., a = k*2.39996, q = sqrt(1.-y*y); vec3 d = vec3(cos(a)*q,y,sin(a)*q); ADD(limb(p,d*13.,d*23.,3.4,.35),1.); } }
#elif SHAPE == 8
  ADD(cyl(p-vec3(0,0,0),6.2,3.5,.6),0.); ADD(tor(p-vec3(0,-4.6,0),3.4,.7),1.); ADD(tor(p-vec3(0,3.4,0),3.4,.7),1.); { vec3 z = p-vec3(0,6.,0); ADD(max(length(z.xz)*.82+z.y*.57-4.2,-z.y),1.); } ADD(limb(p,vec3(1.,-4.,-2.),vec3(1.,-18.,-1.),.95,.95),6.);
#elif SHAPE == 9
  ADD(cyl(p,9.4,5.,1.2),0.); ADD(cyl(p-vec3(0,5.6,0),1.5,5.35,.4),1.); ADD(cyl(p-vec3(0,-5.6,0),1.5,5.35,.4),1.);
#elif SHAPE == 10
  { // looking right. Mane of flames behind, antlers swept back, whiskers of gold
  ADD(smin(ell(p-vec3(-12.,3.,0),vec3(31.,23.,20.)), ell(p-vec3(20.,1.,0),vec3(25.,12.5,13.)),10.),0.); ADD(smin(ell(p-vec3(38.,4.,0),vec3(9.,8.,11.)),ell(p-vec3(22.,8.,0),vec3(18.,6.,10.)),5.),2.); ADD(ell(p-vec3(20.,-15.5,0),vec3(25.,5.6,10.)),3.); ADD(ell(p-vec3(22.,-10.,0),vec3(22.,4.4,9.)),13.); ADD(ell(p-vec3(26.,-10.5,3.),vec3(17.,2.4,6.)),14.);
  for(int i=0;i<5;i++){ float x = 14.+float(i)*7.; ADD(limb(p,vec3(x,-5.,8.5-.12*x),vec3(x+1.,-12.,9.2-.12*x),2.,.3),15.); if(i < 4) ADD(limb(p,vec3(x+3.,-14.5,8.),vec3(x+3.,-8.6,8.4),1.7,.3),15.); }
  for(int i=0;i<2;i++){ float s = float(i)*2.-1.; ADD(ball(p-vec3(3.,13.,s*13.),9.4),16.); ADD(bent(p,vec3(-8.,20.,s*13.),vec3(4.,29.,s*17.),vec3(17.,17.,s*13.),2.4,3.4),1.); ADD(bent(p,vec3(-14.,20.,s*8.),vec3(-26.,42.,s*12.),vec3(-52.,44.,s*14.),4.,1.4),1.); ADD(limb(p,vec3(-26.,35.,s*11.),vec3(-22.,48.,s*14.),2.6,.8),1.); ADD(limb(p,vec3(-38.,41.,s*12.),vec3(-42.,52.,s*15.),2.2,.7),1.); ADD(ball(p-vec3(44.,8.,s*5.5),3.6),1.); vec3 w = vec3(44.,2.,s*9.); ADD(bent(p,w,w+vec3(16.,14.,s*4.),w+vec3(28.,-4.,s*5.),1.9,.8),1.); }
  for(int i=0;i<9;i++){ float k = float(i), a = -1.25+k*.31, l = mod(k,2.) < .5 ? 34. : 25.; vec3 q = vec3(-20.-cos(a)*8.,2.+sin(a)*17.,(mod(k,3.)-1.)*7.); ADD(bent(p,q,q+vec3(-l*.6,sin(a)*10.+4.,0),q+vec3(-l,sin(a)*15.-2.,0),6.6,.6),mod(k,2.) < .5 ? 1. : 2.); }
  for(int i=0;i<4;i++) ADD(limb(p,vec3(2.+float(i)*6.,-20.,0),vec3(-4.+float(i)*6.,-31.+float(i),0),2.6,.4),1.); }
#elif SHAPE == 11
  { ADD(ell(p-vec3(0,27.,0),vec3(36.,25.,24.)),0.); for(int k=0;k<4;k++) for(int i=-4;i<=4;i++){ float y = 40.-float(k)*9., x = (float(i)+mod(float(k),2.)*.5)*9.; float z2 = 1.-pow(x/36.,2.)-pow((y-27.)/25.,2.); if(z2 > .03){ vec3 c = vec3(x,y,sqrt(z2)*24.-1.6); ADD(ell(p-c,vec3(5.4,5.6,3.4)),mod(float(k),2.) < .5 ? 0. : 5.); } } for(int i=0;i<2;i++){ float s = float(i)*2.-1.; ADD(ell(p-vec3(s*25.,6.,10.),vec3(10.,7.,11.)),2.); } for(int i=0;i<5;i++){ float x = float(i)-2.; ADD(limb(p,vec3(x*9.,49.-abs(x)*2.,-2.),vec3(x*11.,60.-abs(x)*3.,-6.),5.4,1.),i%2 == 0 ? 1. : 2.); } }
#else
  { ADD(ball(p-vec3(0,12.,0),12.),0.); for(int i=0;i<7;i++){ float k = float(i)-3., a = k*.36; vec3 d = vec3(sin(a),cos(a),0); ADD(bent(p,vec3(0,14.,-k*k*.4),d*30.+vec3(0,14.,3.),d*(46.-abs(k)*2.)+vec3(k*2.,12.,-4.),8.,1.),abs(k) < .5 ? 17. : mod(abs(k),2.) < .5 ? 1. : 0.); } ADD(tor(p-vec3(0,21.,0),9.,3.),1.); }
#endif
  return r;
}
vec4 skin(float m, vec3 p, vec3 n){
  if(m < .5){
#if SHAPE == 0 || SHAPE == 1
    float y = p.y-(SHAPE == 0 ? 77. : 24.), a = atan(p.x,p.z), lit = pose > .5 ? 1. : 0.; vec3 c = C[0]; float rib = abs(fract(a/TAU*12.)-.5); c = mix(c, C[0]*.62, smoothstep(.42,.5,rib)); c = mix(c, vec3(1.,.93,.6), lit*exp(-dot(vec2(p.x*.9,y),vec2(p.x*.9,y))/130.)); return vec4(c, lit > .5 ? -.0 : .5);
#elif SHAPE == 2
    vec3 c = C[0]; float d = abs(p.x)+abs(p.y-30.); if(p.z > 0.){ c = mix(c, C[1], step(d,18.5)); c = mix(c, C[0]*.8, step(abs(d-16.),.7)); } return vec4(c,.45);
#elif SHAPE == 7
    vec3 c = C[0]; if(pose > .5) c = mix(c, vec3(1.,.9,.45), noise(p.xy*.25+p.z*.1)); return vec4(c, pose > .5 ? -1. : .8);
#elif SHAPE == 11
    return vec4(C[0]*(.9+.15*step(.5,fract(p.y*.056))),.55);
#elif SHAPE == 9
    return vec4(C[0],.8);
#else
    return vec4(C[0],.6);
#endif
  }
  if(m < 1.5) return vec4(C[1],.9);
#if SHAPE == 10
  if(m < 2.5) return vec4(1.,.44,.14,.6); if(m < 3.5) return vec4(.66,.11,.15,.5);
#endif
  if(m < 2.5) return vec4(C[2],.5); if(m < 3.5) return vec4(C[2]*.95,.4); if(m < 4.5) return vec4(.16,.08,.12,.3); if(m < 5.5) return vec4(mix(C[0],C[1],.55),.7); if(m < 6.5) return vec4(.93,.86,.7,.1); if(m < 7.5) return vec4(1.,.75,.3,-1.);
  if(m < 8.5){ vec3 c = vec3(.8,.53,.27); c = mix(c, vec3(.55,.3,.14), smoothstep(.7,.2,abs(p.x))*.9); c *= .92+.16*noise(vec2(p.x*1.4,p.y*.25)); return vec4(c,.4); }
  if(m < 9.5){ vec3 c = vec3(.52,.29,.16); c *= .85+.3*noise(vec2(p.x*1.6+9.,p.y*.18)); return vec4(c,.35); }
  if(m < 10.5) return vec4(.52,.58,.68,.9); if(m < 11.5) return vec4(.24,.28,.38,.6); if(m < 12.5) return vec4(.86,.91,.97,1.); if(m < 13.5) return vec4(.2,.04,.09,.2); if(m < 14.5) return vec4(1.,.42,.46,.5); if(m < 15.5) return vec4(1.,.97,.88,.7);
  if(m < 16.5){ vec2 v = (p.xy-vec2(4.4,13.4))/9.4; vec3 c = mix(vec3(1.,.98,.92), vec3(.88,.18,.13), smoothstep(.66,.6,length(v))); c = mix(c, vec3(.1,.03,.08), smoothstep(.44,.38,length(v))); c = mix(c, vec3(1.), smoothstep(.22,.17,length(v-vec2(-.2,.26)))); return vec4(c,.95); }
  return vec4(.07,.63,.53,.6);
}
