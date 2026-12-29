/* A small WebGL2 sprite batcher plus the buffers used for lighting, glow and bloom.
   Every sprite is one instance (44 bytes); the corners, turning and scaling are left to the GPU. */
(function () {
  'use strict';
  const PN = globalThis.PN, MAX = 4096, WORDS = 11, BUFS = 10, RIB = 6144, DYES = 128, FLAT = new Float32Array([0.502, 0.502, 0, 1]);
  const VS = `#version 300 es
in vec2 q; in vec4 a; in vec3 b; in vec4 r; in vec4 c; in vec4 f; uniform vec4 cam; out vec2 uv; out vec4 col; out vec4 fl; out vec2 at; flat out vec4 tn;
void main(){ uv=mix(r.xy,r.zw,q); col=c; fl=f; vec2 d=(q-b.yz)*a.zw; float n=sin(b.x),k=cos(b.x); vec2 g=sign(a.zw); tn=vec4(g.x*k,g.y*n,-g.x*n,g.y*k); at=a.xy+vec2(d.x*k-d.y*n,d.x*n+d.y*k); gl_Position=vec4((at.x-cam.x)*cam.z,-(at.y-cam.y)*cam.w,0.,1.); }`;
  /* hero: her spot, the radius kept clear around it, and how much of an effect is taken away there */
  /* ramp: the sprite holds no colour but heat, light and cover (see tools/forge); fl.r says which palette to dye it with and
     fl.g how much to cool it. relief: the sprite has normals, turned here the way the sprite is turned. */
  const FS = `#version 300 es
precision highp float; in vec2 uv; in vec4 col; in vec4 fl; in vec2 at; flat in vec4 tn; uniform sampler2D tex, bump, dye; uniform float ramp, relief; uniform vec4 hero; layout(location=0) out vec4 o; layout(location=1) out vec4 nrm;
void main(){ vec4 s=texture(tex,uv); vec2 n=vec2(0.);
 if(ramp>.5){ float a=s.b,k=max(a,.004),h=clamp(s.r/k-fl.g,0.,1.),y=(floor(fl.r*255.+.5)*2.+.5)/${DYES}.; vec3 fire=texture(dye,vec2(h*.984+.008,y)).rgb,ash=texture(dye,vec2(clamp(s.g/k,0.,1.)*.984+.008,y+1./${DYES}.)).rgb; s=vec4(mix(ash,fire,smoothstep(.05,.15,h))*a,a)*col; }
 else { s*=col; s.rgb=mix(s.rgb,fl.rgb*s.a,fl.a); if(relief>.5){ s.rgb=min(s.rgb*1.26,s.aaa); vec2 b=(texture(bump,uv).rg-.502)*2.; n=vec2(dot(b,tn.xy),dot(b,tn.zw)); } }
 if(hero.w>0.) s*=1.-hero.w*(1.-smoothstep(hero.z*.35,hero.z,distance(at,hero.xy))); o=s; nrm=vec4(n*.5+.5,0.,1.)*s.a; }`;
  /* Ribbons: triangle strips with a soft edge, for trails that taper */
  const RV = `#version 300 es
in vec2 p; in float e; in vec4 c; uniform vec4 cam; out float s; out vec4 col; out vec2 at; void main(){ s=e; col=c; at=p; gl_Position=vec4((p.x-cam.x)*cam.z,-(p.y-cam.y)*cam.w,0.,1.); }`;
  const RF = `#version 300 es
precision highp float; in float s; in vec4 col; in vec2 at; uniform vec4 hero; layout(location=0) out vec4 o; layout(location=1) out vec4 nrm; void main(){ float k=1.-s*s; o=col*k*(1.-hero.w*(1.-smoothstep(hero.z*.35,hero.z,distance(at,hero.xy)))); nrm=vec4(0.); }`;
  const QV = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
  const BLUR = `#version 300 es
precision mediump float; in vec2 uv; uniform sampler2D tex; uniform vec2 d; out vec4 o;
void main(){ vec3 s=texture(tex,uv).rgb*.227; s+=(texture(tex,uv+d*1.385).rgb+texture(tex,uv-d*1.385).rgb)*.316; s+=(texture(tex,uv+d*3.231).rgb+texture(tex,uv-d*3.231).rgb)*.07; o=vec4(s,1.); }`;
  /* The last step. Shock rings push the picture outward and split its colours; a whirl twists it; hot air
     (kept in the light buffer's alpha) makes it swim. The scene's alpha says how much a spot obeys the light:
     1 for things that stand in the yard, 0 for fire that shines by itself. */
  const MIX = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D scene, light, glow, b1, b2, norm; uniform float relief, bloom, dim, red, asp, T; uniform vec4 wave[6]; uniform vec4 hole, hero; uniform int waves; out vec4 o;
void main(){ vec2 off=vec2(0.); float dark=1.;
 for(int i=0;i<6;i++){ if(i>=waves) break; vec4 w=wave[i]; vec2 d=(uv-w.xy)*vec2(asp,1.); float l=length(d),k=1.-smoothstep(0.,.05+w.z*.12,abs(l-w.z)); off-=d/max(l,.001)*k*k*w.w; }
 vec2 at=uv;
 if(hole.w>0.){ vec2 d=(uv-hole.xy)*vec2(asp,1.); float l=length(d)/hole.z; if(l<1.){ float q=(1.-l)*(1.-l),a=q*3.2*hole.w,c=cos(a),n=sin(a); d=mat2(c,n,-n,c)*d*(1.+q*.5*hole.w); at=hole.xy+d/vec2(asp,1.); dark=1.-hole.w*.85*smoothstep(.34,.05,l); } }
 float hot=min(1.,texture(light,uv).a); if(hot>.02) off+=vec2(sin(uv.y*95.-T*9.+sin(uv.x*41.)*2.),cos(uv.x*83.+T*6.))*hot*.0032;
 vec2 v0=off/vec2(asp,1.), p=at+v0; float split=length(off);
 vec3 l=texture(light,p).rgb; vec4 s0=texture(scene,p); vec3 s=s0.rgb, g=texture(glow,p).rgb;
 if(split>.004){ vec2 q=v0*.45; s.r=texture(scene,p+q).r; s.b=texture(scene,p-q).b; }
 /* Relief: a shape turned toward the brighter side of the yard is lit there, and its far side falls into shade */
 vec3 edge=vec3(0.); if(relief>0.){ vec2 n=texture(norm,p).xy*2.-1.; n-=.004; if(dot(n,n)>.004){ vec2 e=2.2/vec2(textureSize(light,0)); vec3 w=vec3(.35,.45,.2); vec2 g=vec2(dot(texture(light,p+vec2(e.x,0.)).rgb-texture(light,p-vec2(e.x,0.)).rgb,w),dot(texture(light,p+vec2(0.,e.y)).rgb-texture(light,p-vec2(0.,e.y)).rgb,w)); float k=dot(n,g)*4.2*relief; edge=l*s*pow(clamp(k,0.,1.),1.5)*.9; l*=1.+clamp(k,-.5,.5); } }
 // Coloured light keeps the beasts' own colours readable: part of it is turned to plain brightness
 l=min(l,vec3(1.5)); l=mix(l,vec3(dot(l,vec3(.35,.45,.2))),.42);
 vec3 c=s*mix(vec3(1.06),l,s0.a)*dark, h=g+(texture(b1,p).rgb*.5+texture(b2,p).rgb*.55)*bloom;
 // Piled-up light bends toward a ceiling and keeps its hue, so a dozen blasts in one spot never go white
 float m=max(h.r,max(h.g,h.b)),e=.9*(1.-exp(-m*1.15)); if(hero.z>0.) e*=1.-hero.w*(1.-smoothstep(hero.z*.4,hero.z,length((uv-hero.xy)*vec2(asp,1.)))); h*=e/max(m,.001);
 c=(c+edge)*(1.-dim*.55)*(1.-e*.7)+h; c+=vec3(1.,.85,.6)*min(split,.02)*1.6;
 vec2 v=uv-.5; c*=1.-dot(v,v)*.5; c+=vec3(.5,.02,.06)*red*dot(v,v)*2.6;
 m=max(c.r,max(c.g,c.b)); if(m>1.) c/=m; o=vec4(c,1.); }`;
  /* Living energy, computed rather than drawn: noise wrapped around a circle and eaten away over time.
     kind 0 whirl, 1 fire burst, 2 fire tree, 3 spell circle, 4 pillar of light, 5 ring of flame.
     Two are painted, not added, so they hide what is behind them: 6 a swing (z: width of its arc, how far along the blade is,
     which way it goes, 1 if it is only air), 7 a shock ring for sizes no picture is large enough for */
  const AV = `#version 300 es
in vec2 p; uniform vec4 cam, box; uniform float turn; out vec2 q; void main(){ q=p; float n=sin(turn),k=cos(turn); vec2 w=box.xy+vec2(p.x*k-p.y*n,p.x*n+p.y*k)*box.zw; gl_Position=vec4((w.x-cam.x)*cam.z,-(w.y-cam.y)*cam.w,0.,1.); }`;
  const ART = `#version 300 es
precision highp float; in vec2 q; uniform int kind; uniform float T,u,seed,a; uniform vec3 c1,c2; uniform vec4 z4; layout(location=0) out vec4 o; layout(location=1) out vec4 nrm;
float h(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return n(p)*.55+n(p*2.1+7.3)*.3+n(p*4.3+3.1)*.15; }
float ln(float x,float w){ return smoothstep(w,0.,abs(x)); }
float sq(vec2 p,float t,float r){ float c=cos(t),s=sin(t); p=abs(mat2(c,s,-s,c)*p); return max(p.x,p.y)-r; }
vec3 dyed(float h){ return h<.5 ? mix(c2*.75,c1,h*2.) : mix(c1,vec3(1.,.98,.9),h*2.-1.); }
void main(){ nrm=vec4(0.); float r=length(q),t=atan(q.y,q.x); vec3 c=vec3(0.);
 if(kind==6){ float g=t*z4.z/z4.x+.5,al=0.,hot=0.; if(g>0.&&g<z4.y){ float v=g/z4.y,b=pow(v,.55)*pow(max(0.,1.-v),.36)*1.3,f=fb(vec2(r*(z4.w>.5?26.:17.),t*1.3-T*3.*z4.z)+seed*31.),w=(z4.w>.5?.2:.36)*b*(1.-u*.45),k=(.985-r)/max(w,.004); float s=1.-k+(f-.5)*(z4.w>.5?1.9:1.)*min(k,1.); al=k<0.?0.:smoothstep(0.,.14,s)*smoothstep(0.,.012,.985-r); hot=clamp(1.2-k*1.15+(f-.5)*.55-u*.3,0.,1.); if(z4.w>.5) al*=.86;
   float ink=smoothstep(-.09,.0,s)*step(-.012/max(w,.004),k)*(1.-al); o=vec4(dyed(hot)*al+vec3(.13,.02,.1)*ink*.55,al+ink*.55)*a; } else o=vec4(0.); return; }
 if(kind==7){ vec2 k=vec2(cos(t),sin(t)); float f=fb(k*5.+vec2(r*8.-u*4.)+seed*17.),g=n(k*13.+r*4.+seed*7.),e=.965-.05*g,w=mix(.3,.07,u),d=(e-r)/w; float s=(d<0.?1.+d*5.:1.-d)*1.2+f*1.1-.95-u*.35,al=smoothstep(0.,.1,s); o=vec4(dyed(clamp(s*1.05-u*.25,0.,1.))*al,al)*a; return; }
 /* the grand pieces, see src/v3/grand.js. 8 a chrysanthemum shell, three rings of falling stars */
 if(kind==8){ float fine=max(1.,z4.x*z4.x); vec2 p=q-vec2(0.,.14*u*u); r=length(p); t=atan(p.y,p.x); float e=1.-pow(1.-u,3.2); if(r>.96*e+.05){ o=vec4(0.); return; } for(float l=0.;l<3.;l++){ if(r>(l<.5?.94:l<1.5?.66:.38)*e+.05) continue; float m=l<.5?44.:l<1.5?30.:18.,w=(t/6.28318+.5)*m+seed*9.+l*.4,i0=floor(w); vec3 k=l<.5?c1:l<1.5?mix(c1,c2,.55):c2;
   { float i=mod(i0,m),h1=h(vec2(i+l*50.,seed*77.)),h2=h(vec2(i*3.+7.,l+seed*31.)),R=(l<.5?.94:l<1.5?.66:.38)*(.8+.2*h1)*e,ang=abs(i0+.5+(h2-.5)*.6-w)/m*6.28318*r,b=R*clamp(u*1.5-.35,0.,.94); float on=smoothstep(b-.02,b+.1,r)*smoothstep(R+.004,R-.004,r),v=clamp((r-b)/max(R-b,.01),0.,1.); float tw=mix(1.,step(.45,h(vec2(floor(r*46.*sqrt(fine)),i+floor(T*14.)))),smoothstep(.35,.7,u));
     c+=k*exp(-ang*ang*26000.*fine)*on*(.25+1.5*v*v)*tw; float d=length(vec2(ang,r-R)); c+=(k*exp(-d*d*2600.*fine)*1.3+vec3(1.,.97,.88)*exp(-d*d*14000.*fine)*1.6)*(.4+.6*tw); } }
  c*=smoothstep(.22,.7,e); c+=c1*exp(-r*r*40.)*pow(max(0.,1.-u*3.),2.)*1.2; o=vec4(c*a*smoothstep(1.,.8,u)*smoothstep(1.,.96,length(q)),0.); return; }
 /* 9 a whirl of fire standing on the ground */
 if(kind==9){ float y=(1.-q.y)*.5,up=1.-pow(1.-min(1.,u*3.2),2.),sw=sin(y*5.-T*7.+seed*9.)*.12*y,w=mix(.3,.74,pow(y,.75))*(1.+.12*sin(y*11.-T*12.)),x=(q.x-sw)/w; float g=asin(clamp(x,-1.,1.)),f=fb(vec2(g*1.5+y*5.-T*5.,y*5.5-T*6.)+seed*23.),f2=n(vec2(g*3.+y*11.-T*9.,y*2.)+seed*11.);
  float s=(1.-abs(x))*1.7+f*1.25-.62-smoothstep(up*.55,up,y)*1.5-u*u*1.25-(1.-smoothstep(0.,.05,y))*.4,al=smoothstep(0.,.12,s)*step(y,up),hot=clamp(s*.85+(f2-.5)*.75+(f-.5)*.9-.02-y*.38-u*.3,0.,1.); o=vec4(dyed(hot)*al,al)*a; return; }
 /* 10 a dragon's breath along x; z4.x: how many times longer than wide */
 if(kind==10){ float s=(q.x+1.)*.5,hd=1.-pow(1.-min(1.,u*3.6),2.),tl=smoothstep(.3,1.,u)*1.1,L=z4.x; float f=fb(vec2(s*L*2.3-T*8.,q.y*2.2)+seed*19.),w=.8*pow(max(s,0.),.42)*smoothstep(1.03,.84,s/max(hd,.01)); float d=w*(.42+.95*f)-abs(q.y)*(1.+u*.5)-smoothstep(tl+.12,tl-.12,s)*1.3*step(.001,tl),al=smoothstep(0.,.1,d);
  float br=0.; for(float i=0.;i<2.;i++) br+=ln(q.y-w*.42*sin(s*L*2.6-T*15.+i*3.14159),.1); float hot=clamp(d*1.1+(f-.5)*1.5+.14+br*.45-u*.4,0.,1.); o=vec4(dyed(hot)*al,al*.97)*a; return; }
 /* 11 a galaxy that falls into its middle */
 if(kind==11){ if(r>1.||r<.1){ o=vec4(0.); return; } float lr=log(max(r,.02)),b=t+lr*2.7+T*3.6; vec2 k=vec2(cos(b),sin(b)); float f=fb(k*2.6+vec2(lr*3.+T*1.4)+seed*13.),arm=pow(.5+.5*cos(b*3.),1.6); float v=smoothstep(.3,1.05,f*.8+arm*.62)*smoothstep(1.,.45,r)*smoothstep(.1,.3,r); vec2 gr=vec2((t+T*1.3+lr*1.2)*11.14,lr*9.+T*5.),gi=floor(gr); gi.x=mod(gi.x,70.); float st=step(.86,h(gi+seed*7.))*smoothstep(.32,0.,length(fract(gr)-.5));
  c=mix(c2,c1,clamp(arm*f*1.9,0.,1.))*v*1.25+vec3(1.,.95,1.)*pow(v,4.)*.5+mix(c1,vec3(1.),.6)*st*1.5*smoothstep(1.,.75,r)*smoothstep(.14,.24,r); o=vec4(c*a,v*.4*a); return; }
 /* 12 shafts of light turning against each other */
 if(kind==12){ if(r>1.){ o=vec4(0.); return; } vec2 k1=vec2(cos(t+T*.35),sin(t+T*.35)),k2=vec2(cos(t-T*.24),sin(t-T*.24)); float v=pow(n(k1*5.+seed*9.)*n(k2*8.+seed*5.+20.)*2.3,1.7)+pow(max(0.,cos(t*8.+T*.5)),14.)*.5; float e=min(1.,u*5.); v*=smoothstep(e,e*.15,r)*smoothstep(.04,.16,r); o=vec4(mix(c1,c2,r)*v*a,0.); return; }
 vec2 z=vec2(seed*17.,seed*31.);
 if(kind==0){ float b=t+2.6/(r+.22)-T*5.5; vec2 k=vec2(cos(b),sin(b)); float f=fb(k*2.4+vec2(r*5.+T*1.6)+z),arm=.5+.5*cos(b*3.); float v=smoothstep(.38,.95,f*.75+arm*.45)*smoothstep(1.,.5,r)*smoothstep(.1,.26,r);
  c=mix(c2,c1,arm*f*1.6)*v*1.5+c1*exp(-pow((r-.2)*22.,2.))*.7+c1*exp(-pow((r-.2)*7.,2.))*.7; }
 else if(kind==1){ float R=(1.-pow(1.-u,3.))*.86,w=.08+.3*(1.-u),d=(r-R)/w; vec2 k=vec2(cos(t),sin(t)); float f=fb(k*4.+vec2(r*6.-T*2.)+z),v=(1.-smoothstep(0.,1.,abs(d)))*1.5+f*1.1-.75-u*1.05; v=smoothstep(0.,.8,v)*smoothstep(1.,.9,r);
  vec3 k1=mix(c2,c1,v*v*.8); c=k1*k1*v*1.2+k1*pow(v,4.)*.5; }
 else if(kind==2){ float y=(1.-q.y)*.5,f=fb(vec2(q.x*4.,y*4.-T*3.4)+z),x=q.x+(f-.5)*.9*y,w=mix(.5,.16,y)*(1.+.2*sin(y*9.-T*9.)); float v=(1.-smoothstep(0.,w,abs(x)))*1.25+f*.8-.35-y*1.05; v=smoothstep(0.,.75,v)*smoothstep(0.,.05,y);
  c=mix(c2,c1,v)*v*1.15+c1*pow(v,3.)*.35; }
 else if(kind==3){ float v=ln(r-.95,.018)+ln(r-.78,.012)+ln(r-.4,.014); v+=ln(sq(q,T*.7,.47),.018)*step(r,.79)+ln(sq(q,.785+T*.7,.47),.018)*step(r,.79); float b=(t-T*.5)*24./6.28318,g=step(.35,h(vec2(floor(b),floor((r-.8)*32.)+seed*9.)))*step(.2,fract(b)); v+=g*step(.81,r)*step(r,.92)*.8;
  c=mix(c1,c2,r)*v*1.2+c2*.16*smoothstep(1.,.2,r); }
 else if(kind==4){ float y=(1.-q.y)*.5,f=n(vec2(q.x*9.,y*5.+T*14.)+z),x=abs(q.x+(f-.5)*.12); c=(c1*exp(-x*26.)*1.2+c1*exp(-x*9.)+c2*exp(-x*4.)*.5)*smoothstep(0.,.03,y)*(1.-smoothstep(.55,1.,y)); }
 else { float b=t+T*3.4; vec2 k=vec2(cos(b),sin(b)); float d=r-.66,f=fb(k*3.2+vec2(r*5.-T*3.)+z),v=(d>0.?1.-smoothstep(0.,.32,d):1.-smoothstep(0.,.07,-d))*1.1+f*1.5-1.2; v=smoothstep(0.,.7,v)*smoothstep(1.,.88,r); float m=.5+.5*sin(b*3.);
  vec3 k1=mix(c1,c2,smoothstep(.6,.95,m)); c=k1*k1*v*.9+k1*pow(v,2.)*.4; }
 o=vec4(c*a,0.); }`;

  PN.GL = class {
    constructor(canvas) {
      const g = this.g = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
      if (!g) throw new Error('nogl');
      this.half = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'));
      this.sprite = this.prog(VS, FS, ['q', 'a', 'b', 'r', 'c', 'f']); this.ribP = this.prog(RV, RF, ['p', 'e', 'c']); this.blurP = this.prog(QV, BLUR, ['p']); this.mixP = this.prog(QV, MIX, ['p']); this.artP = this.prog(AV, ART, ['p']);
      this.bumps = new Map(); this.white = 0; this.dyes = new Map(); this.data = new ArrayBuffer(MAX * WORDS * 4); this.f = new Float32Array(this.data); this.u = new Uint32Array(this.data); this.n = 0; this.quads = this.calls = 0; this.hero = new Float32Array(4); this.off = new Float32Array(4); this.shy = false; this.glowScale = 1;
      // A ring of buffers, so a batch never waits for the GPU to finish reading the one before
      const corner = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, corner); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); this.ring = []; this.at = 0;
      for (let i = 0; i < BUFS; i++) {
        const vao = g.createVertexArray(), vbo = g.createBuffer(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, corner); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
        g.bindBuffer(g.ARRAY_BUFFER, vbo); g.bufferData(g.ARRAY_BUFFER, this.data.byteLength, g.DYNAMIC_DRAW);
        [[4, g.FLOAT, false, 0], [3, g.FLOAT, false, 16], [4, g.UNSIGNED_SHORT, true, 28], [4, g.UNSIGNED_BYTE, true, 36], [4, g.UNSIGNED_BYTE, true, 40]].forEach(([n, ty, norm, o], k) => { g.enableVertexAttribArray(k + 1); g.vertexAttribPointer(k + 1, n, ty, norm, WORDS * 4, o); g.vertexAttribDivisor(k + 1, 1); });
        this.ring.push({ vao, vbo });
      }
      this.rd = new ArrayBuffer(RIB * 16); this.rf = new Float32Array(this.rd); this.ru = new Uint32Array(this.rd); this.rn = 0; this.rvao = g.createVertexArray(); g.bindVertexArray(this.rvao); this.rvbo = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.rvbo); g.bufferData(g.ARRAY_BUFFER, this.rd.byteLength, g.DYNAMIC_DRAW);
      g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 16, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 1, g.FLOAT, false, 16, 8); g.enableVertexAttribArray(2); g.vertexAttribPointer(2, 4, g.UNSIGNED_BYTE, true, 16, 12);
      this.qvao = g.createVertexArray(); g.bindVertexArray(this.qvao); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      this.avao = g.createVertexArray(); g.bindVertexArray(this.avao); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      g.enable(g.BLEND); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      this.buf = {};
    }
    prog(v, f, attr) {
      const g = this.g, p = g.createProgram();
      for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h)); g.attachShader(p, h); }
      attr.forEach((a, i) => g.bindAttribLocation(p, i, a)); g.linkProgram(p);
      const u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i).name; u[a] = g.getUniformLocation(p, a); }
      return { p, u };
    }
    texture(src, mip, lod) {
      const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
      if (mip) g.generateMipmap(g.TEXTURE_2D);
      if (lod) g.texParameterf(g.TEXTURE_2D, g.TEXTURE_MAX_LOD, lod);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      return t;
    }
    size(w, h) {
      const g = this.g; this.w = w; this.h = h;
      const mk = (n, a, b, hdr) => {
        const o = this.buf[n] || (this.buf[n] = { t: g.createTexture(), f: g.createFramebuffer() }); o.w = Math.max(4, a | 0); o.h = Math.max(4, b | 0);
        g.bindTexture(g.TEXTURE_2D, o.t); const hf = hdr && this.half; g.texImage2D(g.TEXTURE_2D, 0, hf ? g.RGBA16F : g.RGBA8, o.w, o.h, 0, g.RGBA, hf ? g.HALF_FLOAT : g.UNSIGNED_BYTE, null);
        for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
        g.bindFramebuffer(g.FRAMEBUFFER, o.f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, o.t, 0);
      };
      const q = this.glowScale; mk('scene', w, h);
      // Beside the scene, which way every dot of it faces. Not on weak machines.
      if (this.carved) { mk('norm', w, h); const f = this.buf.scene.f; g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT1, g.TEXTURE_2D, this.buf.norm.t, 0); g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1]); }
      else if (this.buf.norm) { g.bindFramebuffer(g.FRAMEBUFFER, this.buf.scene.f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT1, g.TEXTURE_2D, null, 0); g.drawBuffers([g.COLOR_ATTACHMENT0]); }
      mk('glow', w * q, h * q, true); mk('light', w / 6, h / 6, true);
      mk('a1', w / 4, h / 4, true); mk('b1', w / 4, h / 4, true); mk('a2', w / 12, h / 12, true); mk('b2', w / 12, h / 12, true);
    }
    /* The marks a night leaves on the ground live in one picture, however many there are */
    scars(n) { const g = this.g, o = this.buf.scar || (this.buf.scar = { t: g.createTexture(), f: g.createFramebuffer() }); o.w = o.h = n; g.bindTexture(g.TEXTURE_2D, o.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, n, n, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.bindFramebuffer(g.FRAMEBUFFER, o.f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, o.t, 0); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); this.tex = null; }
    /* Weathers the bound target: everything on it keeps the share k */
    weather(k) { this.flush(); const g = this.g; g.useProgram(this.blurP.p); g.bindVertexArray(this.qvao); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.buf.b2.t); g.blendColor(0, 0, 0, k); g.blendFunc(g.ZERO, g.CONSTANT_ALPHA); g.drawArrays(g.TRIANGLES, 0, 3); this.calls++; }
    target(n, clear) { const g = this.g; this.flush(); const b = n ? this.buf[n] : { f: null, w: this.w, h: this.h }; g.bindFramebuffer(g.FRAMEBUFFER, b.f); g.viewport(0, 0, b.w, b.h); if (clear) { g.clearColor(clear[0], clear[1], clear[2], clear[3] === undefined ? 1 : clear[3]); g.clear(g.COLOR_BUFFER_BIT); if (n === 'scene' && this.carved) g.clearBufferfv(g.COLOR, 1, FLAT); } }
    camera(x, y, sx, sy) { this.flush(); this.cam = [x, y, sx, sy]; }
    /* 0 paint, lit like the yard; 1 light; 2 paint that shines by itself; 3 heat, into the light buffer's alpha only; 4 film that shines by itself, 5 film lit like the yard, 6 film as light (see dye) */
    mode(m) { m = +m; if (m === this.add) return; this.flush(); this.add = m; }
    /* Effects drawn while shy thin out around her */
    keepClear(on) { if (on === this.shy) return; this.flush(); this.shy = on; }
    bind(tex) { if (tex === this.tex) return; this.flush(); this.tex = tex; }
    /* One quad: anchored sprite s, scaled, turned, tinted; fl packs a flash colour */
    quad(s, x, y, w, h, rot, col, fl) {
      if (this.n >= MAX) this.flush();
      const f = this.f, u = this.u, i = this.n++ * WORDS;
      f[i] = x; f[i + 1] = y; f[i + 2] = w; f[i + 3] = h; f[i + 4] = rot; f[i + 5] = s.ax; f[i + 6] = s.ay; u[i + 7] = s.p0; u[i + 8] = s.p1; u[i + 9] = col; u[i + 10] = fl;
    }
    /* A palette for film. c: a tint as in blasts.js, or one colour to make a tint of. Gives the word to hand to quad as fl. */
    dye(c, cool) {
      let i = this.dyes.get(c); if (i === undefined) {
        const key = Array.isArray(c) ? 'c' + c.map((v) => v * 255 | 0) : c, known = this.dyes.get(key); i = known === undefined ? this.dyed = ((this.dyed === undefined ? -1 : this.dyed) + 1) % (DYES / 2) : known; this.dyes.set(key, i); if (this.dyes.size < 4000) this.dyes.set(c, i);
        if (known === undefined) {
          const up = (q, k, w) => q.map((v) => Math.min(1, v * k + w)), q = Array.isArray(c) ? { deep: up(c, 0.5, 0), mid: c, hot: up(c, 0.6, 0.4), cream: up(c, 0.2, 0.8), smoke: [up(c, 0.4, 0.4), up(c, 0.35, 0.12)] } : c, d = new Uint8Array(64 * 4 * 2);
          const lay = (row, S) => { for (let x = 0; x < 64; x++) { const u = x / 63; let k = 0; while (k < S.length - 2 && u > S[k + 1][0]) k++; const [a, p] = S[k], [b, r] = S[k + 1], w = PN.clamp((u - a) / (b - a), 0, 1), o = (row * 64 + x) * 4; for (let j = 0; j < 3; j++) d[o + j] = (p[j] + (r[j] - p[j]) * w) * 255; d[o + 3] = 255; } }, [s0, s1] = q.smoke || [up(q.mid, 0.4, 0.4), up(q.mid, 0.35, 0.12)];
          lay(0, [[0, up(q.deep, 0.5, 0)], [0.2, q.deep], [0.44, q.mid], [0.7, q.hot], [0.92, q.cream], [1, up(q.cream, 1, 0.03)]]); lay(1, [[0, up(s1, 0.5, 0)], [0.32, s1], [0.68, s0], [1, up(s0, 1.1, 0.12)]]);
          const g = this.g; this.flush(); g.bindTexture(g.TEXTURE_2D, this.dyeT || (this.dyeT = this.blank())); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texSubImage2D(g.TEXTURE_2D, 0, 0, i * 2, 64, 2, g.RGBA, g.UNSIGNED_BYTE, d); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        }
      }
      return ((255 << 24) | (Math.min(255, (cool || 0) * 255) << 8) | i) >>> 0;
    }
    blank() { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, 64, DYES, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t; }
    blend() { const g = this.g, m = this.add; if (m === 2 || m === 4) g.blendFuncSeparate(g.ONE, g.ONE_MINUS_SRC_ALPHA, g.ZERO, g.ONE_MINUS_SRC_ALPHA); else if (m && m !== 5) g.blendFunc(g.ONE, g.ONE); else g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); }
    flush() {
      if (!this.n) return; const g = this.g, P = this.sprite, b = this.ring[this.at = (this.at + 1) % BUFS];
      g.useProgram(P.p); g.bindVertexArray(b.vao); g.bindBuffer(g.ARRAY_BUFFER, b.vbo); g.bufferSubData(g.ARRAY_BUFFER, 0, this.f, 0, this.n * WORDS);
      g.uniform4fv(P.u.cam, this.cam); g.uniform4fv(P.u.hero, this.shy ? this.hero : this.off); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tex); g.uniform1i(P.u.tex, 0); const film = this.add > 3, bump = this.carved && this.bumps.get(this.tex); g.uniform1f(P.u.ramp, film ? 1 : 0); g.uniform1f(P.u.relief, bump ? 1 : 0); g.uniform1i(P.u.bump, 1); g.uniform1i(P.u.dye, 2); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, bump || null); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, film ? this.dyeT : null); g.activeTexture(g.TEXTURE0); this.blend();
      if (this.lightPass) g.colorMask(this.add !== 3, this.add !== 3, this.add !== 3, this.add === 3);
      g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, this.n); if (this.lightPass) g.colorMask(true, true, true, true); this.quads += this.n; this.calls++; this.n = 0;
    }
    /* A ribbon through n points of P (x, y pairs), w wide at the head and thinning to nothing. All ribbons go out in one call. */
    ribbon(P, n, w, r, gr, b, a, both) {
      if (n < 2 || this.rn + n * 2 + 2 > RIB) return; const f = this.rf, u = this.ru; let i = this.rn * 4; const join = this.rn > 0;
      for (let k = 0; k < n; k++) {
        const p = Math.max(0, k - 1) * 2, q = Math.min(n - 1, k + 1) * 2; let dx = P[q] - P[p], dy = P[q + 1] - P[p + 1]; const l = Math.sqrt(dx * dx + dy * dy) || 1, t = k / (n - 1), s = 1 - t, z = w * 0.5 * (both ? Math.sin(Math.PI * Math.min(1, t * 1.02 + 0.08)) : s) / l, c = PN.rgba(r, gr, b, a * (both ? 1 : s)); dx *= z; dy *= z;
        for (let e = -1; e < 2; e += 2) { const x = P[k * 2] - dy * e, y = P[k * 2 + 1] + dx * e; if (join && k === 0 && e < 0) { f[i] = f[i - 4]; f[i + 1] = f[i - 3]; f[i + 2] = 1; u[i + 3] = 0; i += 4; f[i] = x; f[i + 1] = y; f[i + 2] = 1; u[i + 3] = 0; i += 4; } f[i] = x; f[i + 1] = y; f[i + 2] = e; u[i + 3] = c; i += 4; }
      }
      this.rn = i / 4;
    }
    ribbons() { if (!this.rn) return; this.flush(); const g = this.g, P = this.ribP; g.useProgram(P.p); g.bindVertexArray(this.rvao); g.bindBuffer(g.ARRAY_BUFFER, this.rvbo); g.bufferSubData(g.ARRAY_BUFFER, 0, this.rf, 0, this.rn * 4); g.uniform4fv(P.u.cam, this.cam); g.uniform4fv(P.u.hero, this.shy ? this.hero : this.off); this.blend(); g.drawArrays(g.TRIANGLE_STRIP, 0, this.rn); this.calls++; this.rn = 0; }
    /* Adds one piece of computed energy, w and h being half sizes */
    art(kind, x, y, w, h, T, u, seed, c1, c2, a, z) {
      this.flush(); const g = this.g, U = this.artP.u; g.useProgram(this.artP.p); g.bindVertexArray(this.avao); g.uniform4fv(U.cam, this.cam); g.uniform4f(U.box, x, y, w, h); g.uniform1i(U.kind, kind);
      g.uniform1f(U.T, T); g.uniform1f(U.u, u); g.uniform1f(U.seed, seed); g.uniform1f(U.a, a); g.uniform3fv(U.c1, c1); g.uniform3fv(U.c2, c2); if (z) g.uniform4f(U.z4, z[0], z[1], z[2], z[3]); else g.uniform4fv(U.z4, this.off); g.uniform1f(U.turn, (z && z[4]) || 0); g.blendFunc(g.ONE, kind > 5 ? g.ONE_MINUS_SRC_ALPHA : g.ONE); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); this.calls++;
    }
    blur(from, to, dx, dy) { const g = this.g, s = this.buf[from], b = this.buf[to]; g.bindFramebuffer(g.FRAMEBUFFER, b.f); g.viewport(0, 0, b.w, b.h); g.useProgram(this.blurP.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, s.t); g.uniform1i(this.blurP.u.tex, 0); g.uniform2f(this.blurP.u.d, dx / b.w, dy / b.h); g.drawArrays(g.TRIANGLES, 0, 3); this.calls++; }
    compose(o) {
      this.flush(); const g = this.g; g.disable(g.BLEND); g.bindVertexArray(this.qvao);
      if (o.bloom > 0) { this.blur('glow', 'a1', 1, 0); this.blur('a1', 'b1', 0, 1); this.blur('b1', 'a2', 1.2, 0); this.blur('a2', 'b2', 0, 1.2); this.blur('b2', 'a2', 2.2, 0); this.blur('a2', 'b2', 0, 2.2); }
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, this.w, this.h); g.useProgram(this.mixP.p);
      ['scene', 'light', 'glow', 'b1', 'b2', 'norm'].forEach((n, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, this.carved || n !== 'norm' ? this.buf[n].t : null); g.uniform1i(this.mixP.u[n], i); });
      g.uniform1f(this.mixP.u.relief, this.carved ? 1 : 0); g.uniform1f(this.mixP.u.bloom, o.bloom); g.uniform1f(this.mixP.u.dim, o.dim || 0); g.uniform1f(this.mixP.u.red, o.red || 0); g.uniform1f(this.mixP.u.asp, this.w / this.h); g.uniform1f(this.mixP.u.T, (o.T || 0) % 1000); g.uniform4fv(this.mixP.u.hero, o.hero || this.off);
      const F = o.waves || (this.wf || (this.wf = new Float32Array(24))); g.uniform1i(this.mixP.u.waves, o.waveN || 0); g.uniform4fv(this.mixP.u['wave[0]'], F); g.uniform4fv(this.mixP.u.hole, o.hole || [0, 0, 1, 0]);
      g.drawArrays(g.TRIANGLES, 0, 3); this.calls++; g.enable(g.BLEND);
    }
  };
  /* A place in a texture, packed the way the batcher wants it */
  PN.spot = (u0, v0, u1, v1, w, h, ax, ay) => { const q = (v) => Math.round(PN.clamp(v, 0, 1) * 65535); return { w, h, ax, ay, u0, v0, u1, v1, p0: ((q(v0) << 16) | q(u0)) >>> 0, p1: ((q(v1) << 16) | q(u1)) >>> 0 }; };
  /* Packs a premultiplied colour */
  PN.rgba = (r, g, b, a) => ((Math.min(255, a * 255) << 24) | (Math.min(255, b * a * 255) << 16) | (Math.min(255, g * a * 255) << 8) | Math.min(255, r * a * 255)) >>> 0;
})();
