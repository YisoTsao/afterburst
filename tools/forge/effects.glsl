#version 300 es
/* The effects, filmed frame by frame. No colour is kept, only how hot each dot is (red), how much light falls on its smoke
   (green) and how solid it is (alpha). The game lays a palette over that, so one film serves fire, gold, jade or thunder.
   KIND: 0 fireball, 1 smoke, 2 tongue of flame, 3 flash, 4 lightning burst, 5 firework, 6 ring of fire, 7 ring of wind, 8 circle of beads, 9 sweeping cut (to the right), 10 a flame that burns on and on.
   ph: 0..1 through its life. pose: which take. */
precision highp float; precision highp int;
in vec2 q; layout(location=0) out vec4 o; uniform vec4 box; uniform vec2 px; uniform float ph, pose;
const float TAU = 6.2831853, FRAMES = 7./8.;
float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }
float h3(vec3 p){ p = fract(p*vec3(.1031,.1137,.0973)); p += dot(p,p.yzx+19.19); return fract((p.x+p.y)*p.z*7.31); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ return n3(p)*.52+n3(p*2.07+5.1)*.27+n3(p*4.3+1.7)*.14+n3(p*8.7)*.07; }
/* Billows: round lumps with sharp creases between them, the way hot smoke folds */
float bil(vec3 p){ float a = 1.-abs(n3(p)*2.-1.), b = 1.-abs(n3(p*2.1+3.3)*2.-1.), c = 1.-abs(n3(p*4.4+7.7)*2.-1.); return a*.55+b*.3+c*.15; }
/* A heap of round billows that swells, then each billow shrinks away in its own time */
float dens(vec3 p){
  float u = ph, sw = 1.-pow(1.-u,3.), d = -1e3, K = 30.; float sum = 0.; vec3 w = p+.07*(vec3(n3(p*5.+pose*9.),n3(p*5.+31.),n3(p*5.+57.))-.5)*2.;
  for(float i=0.;i<11.;i++){ float s = i+pose*20., y = 1.-2.*(i+.5)/11., a = i*2.39996+pose*2., q1 = sqrt(1.-y*y); float gone = clamp((u-.32-.3*h1(s+3.))/.62,0.,1.); vec3 c = vec3(cos(a)*q1,y*.86,sin(a)*q1)*(KIND == 0 ? .26+.34*sw : .36+.24*sw)*(.8+.35*h1(s)); c.y += u*u*.12; float r = (KIND == 0 ? .27+.12*sw : .29+.08*sw)*(.75+.5*h1(s+1.))*(1.-gone*gone); sum += exp(K*(r-length(w-c)))*step(.02,r); }
  sum += exp(K*((KIND == 0 ? .4+.12*sw : .36)*(1.-smoothstep(.4,1.,u))-length(w))); d = log(max(sum,1e-6))/K; return d+(bil(p*4.6+vec3(pose*5.,-u*1.5,0.))-.5)*.07;
}
vec4 cloud(vec2 v){
  float a = 0., heat = 0., sh = 0.; vec3 L = normalize(vec3(-.5,.75,.55)); float N = 44.;
  for(float i=0.;i<N;i++){ vec3 p = vec3(v,1.-2.*i/N); float d = dens(p); if(d <= 0.) continue; float k = (1.-a)*clamp(d*(KIND == 0 ? 9. : 6.),0.,1.)*.5; float l = clamp(.42+(d-dens(p+L*.12))*4.2,0.,1.); vec3 z = p*4.+vec3(pose*3.,-ph*2.4,ph);
    float t = KIND == 0 ? clamp(1.25-ph*1.75+(n3(z)-.5)*.9+(.35-length(v))*.5-d*.35*ph,0.,1.) : 0.; heat += k*t; sh += k*l; a += k; if(a > .97) break; }
  if(a > .001){ heat /= a; sh /= a; } a = smoothstep(.12,.55,a); return vec4(heat, sh, 0., a);
}
vec4 flame(vec2 v){ // its foot is at the bottom of the frame; the tip comes loose and is gone
  float u = ph, y = v.y*.5+.5, sway = (n3(vec3(y*1.6-u*3.,pose*9.,u*2.))-.5)*.8*y; float x = v.x+sway+(n3(vec3(v.x*2.6,y*3.4-u*5.2,pose*5.))-.5)*.62*(.25+y);
  float grow = min(1.,.55+u*2.2), w = .8*sqrt(max(0.,y+.02))*pow(max(0.,1.-y/(1.02*grow)),.8)*1.7; float d = w-abs(x); float n = fb(vec3(v.x*2.2,y*2.6-u*4.6,pose*3.+u)); d -= max(0.,u-.25)*(.55*n+.32*y)*1.15; d -= (1.-smoothstep(0.,.1,y))*.12;
  float a = smoothstep(0.,.05,d), t = clamp(d*1.7+.16+(n-.5)*.75-u*.16+(1.-y)*.3*(1.-u*.45),0.,1.); return vec4(max(.17,t), .6, 0., a);
}
vec4 flash(vec2 v){
  float u = ph, r = length(v), a = atan(v.y,v.x), n = 13.+pose*2., best = 0., hot = 0.;
  for(float k=0.;k<2.;k++){ float m = k < .5 ? n : n*1.7, c = (a/TAU+.5)*m+k*.37; float id = floor(c); for(float j=-1.;j<2.;j++){ float i2 = mod(id+j,m), q1 = h1(i2*7.3+pose*31.+k*11.), len = (k < .5 ? .62+.36*q1 : .34+.32*q1)*(1.-.12*u), at = (id+j+.5+(h1(i2*3.1+pose)-.5)*.55)-c; float ang = abs(at)/m*TAU, w = (k < .5 ? .2 : .12)*(.7+.6*h1(i2+5.))*(1.-u*.72); float side = ang*r, lim = w*pow(max(0.,1.-r/len),1.15)*min(1.,r*6.+.35); float d = lim-side; float z = smoothstep(0.,.018,d); if(z > best) best = z; hot = max(hot, z*clamp(d*7.+.62-r*.75-u*.45,0.,1.)); } }
  float core = smoothstep(.36,.1,r/(1.-u*.35)); best = max(best, smoothstep(.27,.24,r)*step(u,.55)); hot = max(hot, core*(1.1-u)); float hole = u < .3 ? 1. : smoothstep(.0,.05,r-.62*max(0.,u-.35)*1.3); return vec4(clamp(hot+.1,0.,1.), .7, 0., best*hole);
}
/* One crooked arm: how far a dot is from it. Crooks at three sizes, each from its own row of chance */
float crook(float r, float s){ float a = 0., z = 5.; float amp = .11; for(int i=0;i<4;i++){ float c = r*z, f = floor(c), g = fract(c); a += mix(h1(f+s*17.),h1(f+1.+s*17.),g)*amp*2.-amp; z *= 2.1; amp *= .52; } return a; }
vec4 volt(vec2 v){
  float u = ph, take = pose*50.+floor(ph*5.+.5)*7., glow = 0., core = 0.; for(float i=0.;i<8.;i++){ float s = take+i*3.7, a = (i+.7*h1(s))/8.*TAU, len = .55+.42*h1(s+1.); vec2 d = vec2(cos(a),sin(a)); float r = dot(v,d), o2 = dot(v,vec2(-d.y,d.x)); if(r < 0. || r > len) continue; float x = abs(o2-crook(r,s)*smoothstep(0.,.16,r)); float w = .034*(1.-r/len*.85)*(1.-u*.6); core = max(core, smoothstep(w,w*.35,x)); glow = max(glow, exp(-x*19.)*(1.-r/len));
    for(float b=0.;b<2.;b++){ float r0 = len*(.25+.34*b+.15*h1(s+b+4.)), bl = (len-r0)*.72, sg = h1(s+b+9.) < .5 ? -1. : 1.; vec2 at = d*r0+vec2(-d.y,d.x)*crook(r0,s); float a2 = a+sg*(.55+.4*h1(s+b)); vec2 e = vec2(cos(a2),sin(a2)); vec2 z = v-at; float q2 = dot(z,e); if(q2 < 0. || q2 > bl) continue; float y = abs(dot(z,vec2(-e.y,e.x))-crook(q2,s+b+21.)*.7*smoothstep(0.,.1,q2)); float w2 = .02*(1.-q2/bl)*(1.-u*.6)+.003; core = max(core, smoothstep(w2,w2*.3,y)); glow = max(glow, exp(-y*28.)*.7*(1.-q2/bl)); } }
  float r = length(v); core = max(core, smoothstep(.2,.1,r)*(1.-u)); glow = max(glow, exp(-r*5.)*(1.-u)); float a = max(core, glow*.62*(1.-u*.5)); return vec4(mix(.3+glow*.3, 1., core), .7, 0., clamp(a,0.,1.));
}
vec4 bloom(vec2 v){
  float u = ph, e = 1.-pow(1.-u,2.6), hot = 0., al = 0.; for(float k=0.;k<3.;k++){ float n = k < .5 ? 22. : k < 1.5 ? 16. : 9., R = (k < .5 ? .93 : k < 1.5 ? .66 : .38)*e; for(float i=0.;i<n;i++){ float s = i+k*40.+pose*90., a = (i+.35*h1(s))/n*TAU, L = R*(.88+.12*h1(s+2.)); vec2 d = vec2(cos(a),sin(a)), hd = d*L-vec2(0.,.16*u*u); float tail = L*(.62-.35*u); vec2 z = v-hd; vec2 dir = normalize(d*L-vec2(0.,.3*u*u)+1e-4); float b = clamp(-dot(z,dir),0.,tail), q1 = b/max(tail,.001); float x = length(z+dir*b), w = mix(.03,.004,q1)*(1.-u*.35); float c = smoothstep(w,w*.3,x)*(1.-q1*.7); if(h1(s+floor(u*9.)) < u*.45) c *= .35; al = max(al,c); hot = max(hot,c*(1.05-q1-.3*u)); } }
  float r = length(v); float c = smoothstep(.22*(1.-u)+.002,0.,r); al = max(al,c); hot = max(hot,c); al *= 1.-.8*smoothstep(.75,1.,u); return vec4(clamp(hot+.16,0.,1.),.7,0.,al);
}
vec4 ring(vec2 v){
  float u = ph, r = length(v), a = atan(v.y,v.x); vec2 k = vec2(cos(a),sin(a)); 
  if(KIND == 6){ float f = fb(vec3(k*3.4,r*4.2-u*3.+pose)), g = fb(vec3(k*8.,r*3.-u*2.)); float edge = .93-.09*g; float th = mix(.42,.14,u); float d = r > edge ? (edge-r)*14.+.2 : 1.-(edge-r)/th; float s = clamp(d,0.,1.)*1.25+f*1.15-1.02-u*.42; float al = smoothstep(0.,.09,s)*smoothstep(1.,.97,r); return vec4(clamp(s*.95+.08-u*.3+smoothstep(.1,0.,abs(r-edge+.06))*.45*(1.-u*.6)-smoothstep(edge-.02,edge+.03,r)*.6,0.12,1.), .6, 0., al); }
  // wind: many thin strands wound round the rim, each beginning and ending in a point
  float al = 0., hot = 0.; for(float i=0.;i<15.;i++){ float s = i*5.3+pose*71., R = .5+.45*h1(s), a0 = h1(s+1.)*TAU+u*TAU*.5*(1.+h1(s+4.)), span = 1.2+2.*h1(s+2.), t = mod(a-a0,TAU); if(t > span) continue; float g = t/span, w = (.012+.03*h1(s+3.))*sin(g*3.1416)*(1.-u*.35), x = abs(r-R-.05*sin(g*3.+s)); float c = smoothstep(w,w*.35,x); al = max(al,c*(.55+.45*R)); hot = max(hot,c*g*R); } return vec4(clamp(.3+hot,0.,1.),.7,0.,al);
}
vec4 beads(vec2 v){ float r = length(v), a = atan(v.y,v.x), n = 24., id = floor(a/TAU*n+.5), at = id/n*TAU, al = 0., hot = 0.; vec2 c = vec2(cos(at),sin(at)); bool big = mod(id+48.,2.) < .5; vec2 z = v-c*.86; float x = dot(z,c), y = dot(z,vec2(-c.y,c.x)); float d = big ? 1.-length(vec2(x/.05,y/.1)) : 1.-length(z)/.036; al = smoothstep(0.,.12,d); hot = clamp(d*1.6+.2,0.,1.); float l1 = smoothstep(.012,.004,abs(r-.955)), l2 = smoothstep(.009,.003,abs(r-.77)); al = max(al,max(l1,l2*.8)); hot = max(hot,max(l1*.65,l2*.5)); float g = exp(-abs(r-.86)*16.)*.3; hot = max(hot,.3); return vec4(hot,.7,0.,max(al,g)); }
vec4 slash(vec2 v){ // a crescent that thins from the inside, its edge white hot, with strands torn off behind
  float u = ph, r = length(v), a = atan(v.y,v.x), g = a/1.22, al = 0., hot = 0.; if(abs(g) < 1.){ float th = .5*(1.-g*g)*(1.-u*.72), d = min((.96-r)/.03,1.), k = (.96-r)/max(th,.01); float n = fb(vec3(r*13.,a*1.6+u,3.)); float s = 1.-k+(n-.5)*.75*k; al = smoothstep(0.,.16,s)*smoothstep(0.,1.,d)*step(0.,k); hot = clamp(1.12-k*1.05+(n-.5)*.5-u*.35,0.,1.); }
  return vec4(max(hot,.12),.7,0.,al*(1.-smoothstep(.86,1.,u)*.6)); }
vec4 torch(vec2 v){ // its noise goes round a circle, so the last frame runs into the first
  float y = v.y*.5+.5; vec2 k = vec2(cos(ph*TAU*FRAMES),sin(ph*TAU*FRAMES)); float up = ph*FRAMES; float n = mix(fb(vec3(v.x*2.3,y*2.4-up*2.4,1.)),fb(vec3(v.x*2.3,y*2.4-(up-1.)*2.4,1.)),up), g = mix(n3(vec3(v.x*4.6,y*4.4-up*4.,7.)),n3(vec3(v.x*4.6,y*4.4-(up-1.)*4.,7.)),up);
  float x = v.x+(n-.5)*1.1*y*y+.1*sin(ph*TAU*FRAMES+y*4.)*y, r = length(vec2(x*1.08,(y-.3)*2.)); float ball2 = .56-r, tip = .56*pow(max(0.,1.-(y-.24)/.74),.95)-abs(x); float d = max(ball2, y > .3 ? tip : -1.)+(g-.5)*.34*smoothstep(.2,.8,y); return vec4(clamp(d*2.4+.1+(.42-y)*.35,.13,1.),.6,0.,smoothstep(0.,.045,d)); }
void main(){
  vec4 s = vec4(0.); for(int j=0;j<2;j++) for(int i=0;i<2;i++){ vec2 w = box.xy+(gl_FragCoord.xy+(vec2(i,j)+.5)/2.-.5)*px; vec2 v = w;
    vec4 c = KIND < 2 ? cloud(v) : KIND == 2 ? flame(v) : KIND == 3 ? flash(v) : KIND == 4 ? volt(v) : KIND == 5 ? bloom(v) : KIND < 8 ? ring(v) : KIND == 8 ? beads(v) : KIND == 9 ? slash(v) : torch(v); float e = max(abs(v.x),abs(v.y)); c.a *= smoothstep(1.,.96,e); s += vec4(c.rgb*c.a,c.a); }
  o = s/4.; if(o.a > 0.) o.rgb /= o.a;
}
