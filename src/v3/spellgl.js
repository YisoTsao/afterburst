/* 劈哩啪年 V3: the pictures of the spells, computed by the graphics card. A program of its own beside the one in render/gl.js, built the
   first time a spell is seen, so the page opens no slower. One quad a piece; each stays sharp at any size:
     20 phoenix          21 bolt from the sky   22 the eight trigrams     23 water spout      24 burst of ice
     25 tree of sparks   26 meteor              27 ring of tide           28 circle of edict  29 whirlpool      30 pillar of light
   And the long dragon: a strip along any path, with scales, a back fin and a pale belly, and a head painted once on a canvas. */
(function () {
  'use strict';
  const PN = globalThis.PN, G = PN.GL.prototype, TAU = Math.PI * 2;
  const VS = `#version 300 es
in vec2 p; uniform vec4 cam, box; uniform float turn; out vec2 q; void main(){ q=p; float n=sin(turn),k=cos(turn); vec2 w=box.xy+vec2(p.x*box.z*k-p.y*box.w*n,p.x*box.z*n+p.y*box.w*k); gl_Position=vec4((w.x-cam.x)*cam.z,-(w.y-cam.y)*cam.w,0.,1.); }`;
  const HEAD = `#version 300 es
precision highp float; layout(location=0) out vec4 o; layout(location=1) out vec4 nrm;
float h(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return n(p)*.55+n(p*2.1+7.3)*.3+n(p*4.3+3.1)*.15; }
float ln(float x,float w){ return smoothstep(w,0.,abs(x)); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
`;
  const FS = HEAD + `in vec2 q; uniform int kind; uniform float T,u,seed,a; uniform vec3 c1,c2; uniform vec4 z4;
const vec3 INK=vec3(.13,.02,.1);
vec3 dyed(float v){ return v<.5?mix(c2*.75,c1,v*2.):mix(c1,vec3(1.,.98,.9),v*2.-1.); }
/* a bar of a trigram: whole, or broken in the middle */
float bar(vec2 p,float w,float t,float whole){ float v=smoothstep(.012,0.,abs(p.x)-w)*smoothstep(.012,0.,abs(p.y)-t); return v*(whole>.5?1.:smoothstep(.0,.012,abs(p.x)-.022)); }
/* a stroke of writing in a cell, different in each */
float glyph(vec2 p,float id){ float v=0.; for(float i=0.;i<4.;i++){ float a=floor(h(vec2(id,i*7.+1.))*4.)*.7854; vec2 c=(vec2(h(vec2(id,i+3.)),h(vec2(id+5.,i)))-.5)*.5; vec2 d=rot(a)*(p-c); v=max(v,smoothstep(.07,.02,abs(d.y))*smoothstep(.36,.3,abs(d.x))); } return v; }
void main(){ nrm=vec4(0.); o=vec4(0.); float r=length(q),t=atan(q.y,q.x); vec3 c=vec3(0.); float al=0.;
 if(kind==20){ /* flies along +x; z4.x: how the wings stand, -1 to 1 */
  float f=z4.x,s=abs(q.y)/(.97-.16*abs(f)); float lead=.34+.3*sin(s*2.5)-s*s*(.62+.12*f),ch=(.06+.64*pow(max(0.,1.-s),.48))*(s<1.?1.:0.);
  float fe=fract(s*11.),tip=(1.-abs(fe-.5)*2.); float back=lead-ch-.13*tip*smoothstep(.12,.4,s)-.05*fb(vec2(s*9.,T*6.)+seed*9.); float ny=fb(vec2(q.x*6.+T*9.,q.y*7.)+seed*17.);
  float w=0.,wing=smoothstep(0.,.025,lead-q.x)*smoothstep(-.02,.05,q.x-back-(ny-.5)*.2)*step(s,1.)*step(-.8,q.x); w=clamp((lead-q.x)/max(ch,.05),0.,1.);
  float rib=ln(fe-.5,.5)*.35+.65,bar1=.82+.18*smoothstep(.2,.5,abs(fract(w*4.-s*1.3)-.5)),hot=wing*(1.08-w*1.02+(ny-.5)*.6)*rib*bar1;
  float edge=wing*smoothstep(.035,.0,lead-q.x-.005);
  /* three plumes with an eye at the end of each */
  float pl=0.,eye=0.,ph=0.; for(float i=-1.;i<2.;i++){ float x=clamp((.16-q.x)/1.12,0.,1.),yy=i*(.05+.34*x*x)+sin(x*7.-T*7.+i*1.3)*.07*x,d=abs(q.y-yy),ww=max(.006,(i==0.?.07:.05)*(1.-x*.55)+.03*sin(x*24.-T*14.)*x); float end=step(q.x,.2)*smoothstep(-.96,-.9,q.x); float v=smoothstep(ww,ww*.3,d+(ny-.5)*.05)*end; pl=max(pl,v); ph=max(ph,v*(1.-x*.75)); vec2 e=vec2(-.86+.05*abs(i),i*(.05+.34*.87)+sin(6.1-T*7.+i*1.3)*.064); float l=length((q-e)*vec2(1.,1.15)); eye=max(eye,smoothstep(.1,.085,l)); ph=max(ph,smoothstep(.1,.07,l)*.55+smoothstep(.05,.03,l)*.5); }
  vec2 b=(q-vec2(.2,0.))/vec2(.34,.1); float body=smoothstep(1.,.75,length(b)); vec2 hp=q-vec2(.6,0.); float head=smoothstep(.085,.065,length(hp*vec2(.85,1.))); float neck=smoothstep(.06,.04,abs(q.y))*step(.35,q.x)*step(q.x,.62);
  float beak=smoothstep(.012,0.,abs(q.y)-(.77-q.x)*.35)*step(.65,q.x)*step(q.x,.78); float crest=0.; for(float i=-1.;i<2.;i++){ vec2 d=rot(-i*.5)*(q-vec2(.57,0.)); crest=max(crest,smoothstep(.022,.008,abs(d.y+sin(d.x*12.+T*9.)*.014))*step(d.x,0.)*step(-.24,d.x)); }
  float m=max(max(max(body,head),neck),max(beak,crest)); float all=max(max(wing,max(pl,eye)),m);
  float heat=max(hot,ph*.95); heat=max(heat,m*(.82+.25*(1.-abs(q.y)*9.))); c=dyed(clamp(heat,0.,1.)); c=mix(c,vec3(1.,.95,.72),edge*.8); c=mix(c,vec3(1.,.55,.08),beak); float eyes=smoothstep(.016,.009,length(vec2(hp.x-.02,abs(q.y)-.034))); c=mix(c,INK,eyes);
  al=all*smoothstep(.02,.05,1.-s*.98+m)*smoothstep(-.99,-.95,q.x); float soft=exp(-max(0.,abs(q.y)-.02)*4.)*exp(-pow(q.x*1.3,2.)*2.)*.3; o=vec4(c*al+c1*soft*(1.-al),al)*a; return; }
 if(kind==21){ /* from the top edge down to the middle of the lower part; the foot is at y=.7 */
  float fl=floor(u*9.),y=(q.y+1.)/1.7,k=1.-u; float x=0.,amp=.2,fr=3.; for(float i=0.;i<4.;i++){ float v=y*fr,i0=floor(v),f=fract(v); x+=(mix(h(vec2(i0,seed*90.+fl+i*9.)),h(vec2(i0+1.,seed*90.+fl+i*9.)),f)-.5)*amp; amp*=.55; fr*=2.2; } x*=sin(min(1.,max(0.,y))*3.1416)*1.5+.15*(1.-y); float w=(z4.x>0.?z4.x:1.)*(.4+.6*k);
  float d=abs(q.x-x),on=step(y,1.)*smoothstep(0.,.04,y),g=exp(-d*9./w)*.7+exp(-d*34./w)*1.1; c=(c2*exp(-d*5./w)*.55+c1*g)*on; c+=vec3(1.)*smoothstep(.034*w,.012*w,d)*on*1.6;
  for(float i=0.;i<4.;i++){ float y0=.14+.19*i+.06*h(vec2(i,seed*40.+fl)),sd=h(vec2(i*5.,seed*20.+fl))<.5?-1.:1.,v=(y-y0)/.24; if(v>0.&&v<1.){ float bx=x+sd*v*.34+(n(vec2(v*9.+i*7.,seed*50.+fl))-.5)*.16*v,bd=abs(q.x-bx); c+=(c1*exp(-bd*46.)*.9+vec3(1.)*smoothstep(.014,.004,bd))*(1.-v)*.9; } }
  vec2 e=(q-vec2(0.,.7))*vec2(1.,3.6); float er=length(e),et=atan(e.y,e.x); float ring=(u*.9+.12); c+=c1*ln(er-ring,.09)*k*.9+c1*exp(-er*er*9.)*k*1.5+vec3(1.)*exp(-er*er*50.)*k; c+=c1*pow(max(0.,n(vec2(et*5.,seed*30.+fl))-.35),2.)*6.*smoothstep(.75*ring+.15,0.,er)*k;
  float fade=pow(k,.7)*(.72+.28*step(.35,h(vec2(floor(T*30.),seed)))); o=vec4(c*fade*a*smoothstep(1.,.86,abs(q.x)),0.); return; }
 if(kind==22){ if(r>1.){ return; } float in0=smoothstep(0.,1.,min(1.,u*7.)),sp=T*.55; vec2 p=q/mix(.4,1.,in0); r=length(p); t=atan(p.y,p.x);
  float line=ln(r-.965,.018)+ln(r-.92,.01)*.8+ln(r-.6,.014)+ln(r-.34,.012); float v=line; vec2 k=rot(sp)*p; float ag=atan(k.y,k.x),sec=floor((ag/6.28318+.5)*8.),b=(sec+.5)/8.*6.28318-3.14159; vec2 d=rot(-b+1.5708)*k; d.y=-d.y; d=vec2(dot(k,vec2(-sin(b),cos(b))),dot(k,vec2(cos(b),sin(b)))); float tri=0.; for(float i=0.;i<3.;i++){ tri+=bar(d-vec2(0.,.68+i*.07),.13,.021,mod(floor(sec/pow(2.,i)),2.)); }
  vec2 y=rot(-sp*1.7)*p/.31; float yr=length(y),up=step(0.,y.x); float l1=length(y-vec2(0.,.5)),l2=length(y+vec2(0.,.5)); float yang=l1<.5?1.:l2<.5?0.:up; yang=l1<.15?0.:l2<.15?1.:yang; float disc=smoothstep(1.,.96,yr);
  float ra=(ag/6.28318+.5)*40.; vec2 gp=vec2(fract(ra)-.5,(r-.53)*16.); float gl=r>.49&&r<.57?glyph(gp*vec2(.9,1.),floor(ra)+seed*9.):0.;
  float pulse=.75+.25*sin(T*9.-r*9.); float fillv=(.2+.14*fb(k*5.+T))*smoothstep(1.,.8,r); float sweepv=pow(max(0.,cos(t-T*2.6)),18.)*.5*smoothstep(1.,.3,r);
  c=c2*fillv*1.2+c1*(line*.95+tri*1.15+gl*.8)*pulse+c2*sweepv*1.4; c=mix(c,mix(c2*.28,vec3(1.,.97,.86),yang),disc*.92); c+=c1*ln(yr-1.,.07)*.8; al=clamp(fillv*.9+disc*.85+tri*.5,0.,.9); float fade=min(1.,(1.-u)*7.)*in0; o=vec4(c,al)*a*fade; return; }
 if(kind==23){ float y=(1.-q.y)*.5,up=1.-pow(1.-min(1.,u*5.),2.),sw=sin(y*4.2-T*5.+seed*9.)*.13*y; float w=(.24+.6*pow(y,1.25))*(1.+.07*sin(y*16.-T*13.)); float x=(q.x-sw)/w; if(abs(x)<1.25){ float g=asin(clamp(x,-1.,1.)),sh=sqrt(max(0.,1.-x*x)); float b=g*1.9+y*21.-T*15.,f=fb(vec2(g*2.+y*4.-T*6.,y*7.-T*3.)+seed*23.); float st=smoothstep(.25,.95,.5+.5*sin(b+f*2.6)); float foam=smoothstep(.62,.95,.5+.5*sin(b+f*3.4))*smoothstep(.3,.6,f);
   float edge=smoothstep(1.1,.9,abs(x)+(f-.5)*.22),body=edge*step(y,up)*smoothstep(0.,.03,y); c=mix(c2*.55,c1,st*.75+sh*.12); c=mix(c,vec3(.95,1.,1.),clamp(foam*.9+smoothstep(.72,1.,abs(x))*.55,0.,1.)); al=body*(.62+.3*st+.2*foam); al*=1.-smoothstep(up-.12,up+.01,y)*.6; }
  vec2 e=(q-vec2(0.,.82))*vec2(1.05,4.6); float er=length(e),et=atan(e.y,e.x),sp=smoothstep(.75,.35,er+.22*fb(vec2(et*3.-T*6.,er*6.)+seed*4.)); float top=smoothstep(.16,0.,abs(y-up*.97)+(fb(vec2(q.x*7.-T*5.,T*3.))-.5)*.16)*smoothstep(1.15,.75,abs(q.x-sw)/w+(fb(vec2(q.x*9.,T*4.))-.5)*.5)*smoothstep(-1.,-.9,q.y); c=mix(c,vec3(.9,1.,1.),sp*.6*(1.-al)); al=max(al,sp*.65); c=mix(c,vec3(.95,1.,1.),top*.75); al=max(al,top*.7); al=min(al,1.)*min(1.,(1.-u)*6.); o=vec4(c*al,al)*a; return; }
 if(kind==24){ float e=1.-pow(1.-min(1.,u*2.6),3.),out1=1.-smoothstep(.62,1.,u); float best=0.; vec3 cc=vec3(0.); for(float l=0.;l<2.;l++){ float m=l<.5?22.:15.,w=(t/6.28318+.5)*m+l*.37+seed*3.,i0=floor(w); for(float j=-1.;j<2.;j++){ float i=mod(i0+j,m),h1=h(vec2(i+l*40.,seed*60.)),h2=h(vec2(i*3.+1.,l+seed*20.)),len=(l<.5?.7+.28*h1:.4+.25*h1)*e,cent=(i0+j+.5+(h2-.5)*.5-w)/m*6.28318,wd=(l<.5?.085:.12)*(.7+.6*h2),y=sin(cent)*r,x=cos(cent)*r; float s=x/max(len,.01); if(s<.0||s>1.) continue; float half_=wd*(s<.72?.35+.9*s:(1.-s)/.28*1.); float v=smoothstep(half_+.008,half_-.006,abs(y)); if(v>.01){ float face=y>0.?1.:0.; float sh=mix(.45,1.,face)*(.75+.35*s)+.25*h(vec2(i,floor(s*5.)+seed)); vec3 k=mix(c2*.9,c1,clamp(sh,0.,1.)); k=mix(k,vec3(1.),smoothstep(.014,.0,abs(y))*.75+smoothstep(half_-.018,half_,abs(y))*.55+smoothstep(.84,1.,s)*.6); cc=mix(cc,k,v); best=max(best,v); } } }
  float fr=smoothstep(e,e*.3,r)*(.34+.4*pow(fb(q*7.+seed*9.),2.)*2.); float six=pow(abs(cos(t*3.)),40.)*smoothstep(e*.95,.1,r)+ln(fract(r*7.)-.5,.06)*pow(abs(cos(t*3.)),9.)*.5*smoothstep(e,.2,r); float ring=ln(r-min(.97,e*1.02),.05)*(1.-min(1.,u*1.9)); c=cc*best+(mix(c2,c1,.7)*fr+vec3(1.)*six*.6)*(1.-best)*.8+vec3(.9,1.,1.)*ring*1.4; al=max(best*.96,fr*.55*(1.-best)); o=vec4(c*max(out1,0.),al*out1)*a*smoothstep(1.,.97,r); return; }
 if(kind==25){ /* the trunk stands at y=1, the crown opens at y=-.28 */
  float gr=min(1.,u*5.),e=1.-pow(1.-clamp((u-.1)*1.35,0.,1.),3.),k=1.-u; float y=(1.-q.y)/1.28; float tr=fb(vec2(q.x*7.,y*5.-T*7.)+seed*9.); float trunk=smoothstep(.1-.05*y,.0,abs(q.x+(tr-.5)*.1*y))*smoothstep(gr,gr-.15,y)*step(0.,y)*smoothstep(.55,.25,u); c+=mix(c2,c1,tr*1.3)*trunk*1.1+vec3(1.,.95,.8)*pow(trunk,3.)*.4;
  vec2 p0=q-vec2(0.,-.28); for(float l=0.;l<2.;l++){ float R0=(l<.5?.95:.6)*e; float rr=length(p0); vec2 p=p0; p.y-=min(rr*rr,1.)*(.15+.5*u)*(l<.5?.8:.5); float pr=length(p),pt=atan(p.y,p.x),m=l<.5?34.:22.,w=(pt/6.28318+.5)*m+seed*5.+l*.5,i=mod(floor(w),m),h1=h(vec2(i+l*30.,seed*70.)),h2=h(vec2(i*2.+3.,l+seed*12.)),R=R0*(.72+.28*h1); float an=abs(fract(w)-.5+(h2-.5)*.5)/m*6.28318*pr; float tail=R*clamp(u*1.25-.2,0.,.9); float on=smoothstep(tail-.04,tail+.12,pr)*smoothstep(R+.01,R-.01,pr)*smoothstep(1.15,.95,rr),v=clamp((pr-tail)/max(.02,R-tail),0.,1.); float tw=mix(1.,step(.4,h(vec2(floor(pr*38.),i+floor(T*15.)))),smoothstep(.3,.6,u)); vec3 kc=l<.5?c1:mix(c1,c2,.6); c+=kc*exp(-an*an*9000.)*on*(.3+1.5*v*v)*tw; float d2=an*an+(pr-R)*(pr-R); c+=vec3(1.,.97,.86)*exp(-d2*3600.)*1.5*tw*step(.08,e); }
  c+=c1*exp(-dot(p0,p0)*16.)*pow(max(0.,1.-abs(u-.14)*6.),2.)*1.8; o=vec4(c*a*smoothstep(0.,.25,k)*smoothstep(1.,.9,abs(q.x)),0.); return; }
 if(kind==26){ /* flies along +x, the stone at x=.6 */
  vec2 p=q-vec2(.6,0.); float s=clamp((.72-q.x)/1.72,0.,1.); float f=fb(vec2(q.x*4.+T*12.,q.y*5.)+seed*19.),f2=n(vec2(q.x*9.+T*20.,q.y*9.)+seed*7.); float w=.62*pow(max(0.,1.-s),.9)*(.35+.65*smoothstep(0.,.14,s)); float d=w*(.5+.85*f)-abs(q.y)*(1.+s*.4)-s*s*.35; al=smoothstep(0.,.14,d)*smoothstep(.99,.86,q.x); float hot=clamp(d*1.7+(f2-.5)*.6+.22-s*.5,0.,1.); c=dyed(hot);
  float hd=length(p*vec2(1.,1.)); float rim=smoothstep(.34,.2,hd); c=mix(c,vec3(1.,.9,.6),rim*.8); al=max(al,rim); float st=smoothstep(.2,.17,hd+(n(p*14.+seed*9.)-.5)*.06); vec3 rock=mix(vec3(.24,.05,.07),vec3(1.,.42,.1),smoothstep(.45,.75,n(p*16.+seed*30.+T))); c=mix(c,rock,st*.85); o=vec4(c*al,al)*a; return; }
 if(kind==27){ float R=(1.-pow(1.-u,2.4))*.9,k=1.-u; vec2 dir=vec2(cos(t),sin(t)); float f=fb(dir*5.+vec2(r*7.-T*2.)+seed*13.),wv=.035*sin(t*13.+T*3.)+.02*sin(t*29.-T*5.); float d=R+wv-r,w=.3*k+.12; float v=d/w; if(v>-.25&&v<1.){ float cr=smoothstep(.2,0.,abs(v-.04)+(f-.5)*.25),inb=smoothstep(-.08,.04,v)*smoothstep(1.,.25,v+(f-.5)*.7); float rip=smoothstep(.72,1.,sin(r*46.-T*12.+f*7.)*.5+.5); c=mix(c2*.6,c1,f*.9+.15*rip); c=mix(c,vec3(.94,1.,1.),clamp(cr+rip*.35*inb,0.,1.)); al=clamp(inb*.78+cr,0.,1.); }
  float inner=smoothstep(R,R*.2,r)*.22*k; c=mix(c1*.8,c,step(.001,al)); al=max(al,inner); al*=smoothstep(0.,.28,k)*smoothstep(1.,.96,r); o=vec4(c*al,al)*a; return; }
 if(kind==28){ if(r>1.) return; float e=smoothstep(0.,1.,min(1.,u*4.)); vec2 p=q/mix(1.25,1.,e); r=length(p); if(r>1.) return; t=atan(p.y,p.x); float v=ln(r-.97,.012)+ln(r-.84,.008)+ln(r-.8,.006)+ln(r-.52,.01)+ln(r-.49,.006); float ra=(t/6.28318+.5)*36.+T*.9; vec2 g1=vec2(fract(ra)-.5,(r-.905)*9.); if(r>.85&&r<.96) v+=glyph(g1,floor(mod(ra,36.))+seed*7.)*.9; ra=(t/6.28318+.5)*22.-T*.7; if(r>.53&&r<.62){ v+=glyph(vec2(fract(ra)-.5,(r-.575)*11.),floor(mod(ra,22.))+seed*3.+40.)*.7; }
  vec2 b=rot(T*.22)*p; float s1=max(abs(b.x),abs(b.y)); b=rot(.7854)*b; float s2=max(abs(b.x),abs(b.y)); v+=(ln(s1-.56,.012)+ln(s2-.56,.012))*step(r,.8); float ray=pow(max(0.,cos(t*8.-T*.44)),60.)*step(.52,r)*step(r,.8); v+=ray*.5; float dr=step(r,e); c=mix(c1,c2,smoothstep(.3,1.,r)*.45)*v*1.15+c2*(.24+.16*fb(p*6.-T))*smoothstep(1.,.2,r); al=.3*smoothstep(1.,.5,r); float fade=min(1.,(1.-u)*5.); o=vec4(c,al)*a*fade*e; return; }
 if(kind==29){ if(r>1.) return; float lr=log(max(r,.03)),b=t+lr*2.4+T*4.2; vec2 k=vec2(cos(b),sin(b)); float f=fb(k*2.4+vec2(lr*3.+T*1.2)+seed*13.); float arm=.5+.5*cos(b*4.+f*2.4); float foam=smoothstep(.72,1.,arm)*smoothstep(.35,.6,f); c=mix(c2*.5,c1,arm*.6+f*.25); c=mix(c,vec3(.95,1.,1.),foam); c=mix(c,c2*.16,smoothstep(.3,.02,r)); al=smoothstep(1.,.82,r+(f-.5)*.24)*(.72+.28*arm); float fade=min(1.,u*6.)*min(1.,(1.-u)*3.5); o=vec4(c*al,al)*a*fade; return; }
 if(kind==30){ float y=(1.-q.y)*.5,f=fb(vec2(q.x*6.,y*3.-T*5.)+seed*9.),w=.34*(1.-u*.65)*(1.+.25*smoothstep(.15,0.,y)),x=abs(q.x+(f-.5)*.1); float v=exp(-pow(x/w,2.)*2.4)*.75+smoothstep(w*.34,w*.1,x)*.9; v*=smoothstep(1.,.45,y)*smoothstep(0.,.04,y); c=mix(c2,c1,clamp(v,0.,1.))*v*1.2+vec3(1.)*pow(min(v,1.3),4.)*.35; o=vec4(c*a*min(1.,u*9.)*min(1.,(1.-u)*2.5),0.); return; }
}`;
  /* ---- the dragon's body ---- s: how far from the head in widths, v: across, -1 to 1 (the back is at -1) */
  const LV = `#version 300 es
in vec4 p; uniform vec4 cam; out vec3 k; void main(){ k=vec3(p.zw,0.); gl_Position=vec4((p.x-cam.x)*cam.z,-(p.y-cam.y)*cam.w,0.,1.); }`;
  const LF = HEAD + `in vec3 k; uniform float T,a,long_; uniform vec3 c1,c2,c3; uniform float flip;
void main(){ nrm=vec4(0.); float s=k.x,v=-k.y*flip,e=s/long_; float thin=mix(1.,.16,smoothstep(.35,1.,e))*smoothstep(-.02,.06,e+.03); float y=v/(.62*thin); float fin=0.; vec3 c=vec3(0.); float al=0.;
 float fr=fract(s*1.7),saw=(.34+.28*(1.-fr)*(.6+.4*sin(s*2.-T*5.)))*thin; if(v<0.&&-v>.5*thin&&-v<.6*thin+saw*.95*(1.-fr*.55)){ float f=(-v-.58*thin)/max(saw,.01); c=mix(c3*.85,vec3(1.,.95,.7),clamp(f*.9,0.,1.)); c*=.75+.25*smoothstep(.0,.3,fr); al=.96; }
 if(abs(y)<1.){ float ang=asin(clamp(y,-1.,1.)),sc=ang*1.9; vec2 g=vec2(s*4.2,sc*1.7); float row=floor(g.x); g.y+=mod(row,2.)*.5; vec2 f=vec2(fract(g.x),fract(g.y)-.5); float d=length(vec2((1.-f.x)*1.05,f.y*1.5)); float scale=smoothstep(1.12,.95,d),rim=smoothstep(.72,1.,d)*scale; float lit=sqrt(max(0.,1.-y*y)); vec3 b=mix(c2*.55,c1,lit*.85+.12*sin(s*.8-T*4.)); b=mix(b,c2*.35,(1.-scale)*.75); b=mix(b,mix(c3,vec3(1.),.35),rim*.62); b+=c1*pow(max(0.,1.-abs(y+.35)*3.2),2.)*.28;
  float be=smoothstep(.34,.46,y); vec3 bl=mix(vec3(1.,.93,.7),c3,.2+.45*smoothstep(.55,1.,y)); bl*=.78+.3*smoothstep(.08,.3,abs(fract(s*2.6)-.5)); b=mix(b,bl,be); float edge=smoothstep(.86,1.,abs(y)); b=mix(b,c2*.22,edge*.8); c=b; al=1.; }
 float fade=smoothstep(1.,.93,e); o=vec4(c*al,al)*a*fade; }`;
  const KINDS = PN.SPELLART = { PHOENIX: 20, BOLT: 21, BAGUA: 22, SPOUT: 23, ICE: 24, TREE: 25, METEOR: 26, TIDE: 27, EDICT: 28, POOL: 29, BEAM: 30 };

  /* w, h: half sizes, as in art(). z: [., ., ., ., turn] */
  G.spell = function (kind, x, y, w, h, T, u, seed, c1, c2, a, z) {
    const g = this.g; this.flush(); const P = this.spellP || (this.spellP = this.prog(VS, FS, ['p'])), U = P.u; g.useProgram(P.p); g.bindVertexArray(this.avao); g.uniform4fv(U.cam, this.cam); g.uniform4f(U.box, x, y, w, h); g.uniform1i(U.kind, kind); g.uniform1f(U.T, T % 600); g.uniform1f(U.u, u); g.uniform1f(U.seed, seed); g.uniform1f(U.a, a); g.uniform3fv(U.c1, c1); g.uniform3fv(U.c2, c2); g.uniform4f(U.z4, z ? z[0] : 0, 0, 0, 0); g.uniform1f(U.turn, (z && z[4]) || 0);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); this.calls++;
  };
  /* P: points from the neck to the tail, [x, y] in turn. wide: of the body at its thickest */
  const MAX = 64;
  G.loong = function (P, n, wide, T, c, a, flip) {
    if (n < 3) return; const g = this.g; this.flush();
    if (!this.loongP) { this.loongP = this.prog(LV, LF, ['p']); this.lvao = g.createVertexArray(); g.bindVertexArray(this.lvao); this.lvbo = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.lvbo); this.lbuf = new Float32Array(MAX * 8); g.bufferData(g.ARRAY_BUFFER, this.lbuf.byteLength, g.DYNAMIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); }
    const B = this.lbuf; n = Math.min(n, MAX); let s = 0; for (let i = 0; i < n; i++) { const p = Math.max(0, i - 1) * 2, q = Math.min(n - 1, i + 1) * 2, x = P[i * 2], y = P[i * 2 + 1]; let dx = P[q] - P[p], dy = P[q + 1] - P[p + 1]; const l = Math.hypot(dx, dy) || 1; dx *= wide / l; dy *= wide / l; if (i) s += Math.hypot(x - P[i * 2 - 2], y - P[i * 2 - 1]) / wide; const o = i * 8; B[o] = x + dy; B[o + 1] = y - dx; B[o + 2] = s; B[o + 3] = -1; B[o + 4] = x - dy; B[o + 5] = y + dx; B[o + 6] = s; B[o + 7] = 1; }
    const U = this.loongP.u; g.useProgram(this.loongP.p); g.bindVertexArray(this.lvao); g.bindBuffer(g.ARRAY_BUFFER, this.lvbo); g.bufferSubData(g.ARRAY_BUFFER, 0, B, 0, n * 8); g.uniform4fv(U.cam, this.cam); g.uniform1f(U.T, T % 600); g.uniform1f(U.a, a); g.uniform1f(U.long_, s); g.uniform1f(U.flip, flip ? -1 : 1); g.uniform3fv(U.c1, c[0]); g.uniform3fv(U.c2, c[1]); g.uniform3fv(U.c3, c[2]); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.drawArrays(g.TRIANGLE_STRIP, 0, n * 2); this.calls++;
  };

  /* ---- its head ---- painted once, looking along +x; neck at (0, 0). C: [light, deep, trim] as css colours */
  const HB = [-70, -74, 200, 148], ink = '#06282f';
  const shape = (c, pts, f, w) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) c.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); c.closePath(); c.fillStyle = f; c.fill(); if (w) { c.lineWidth = w; c.strokeStyle = ink; c.stroke(); } };
  const stroke = (c, pts, w, f) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) c.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); c.lineWidth = w; c.strokeStyle = f; c.stroke(); };
  function paintHead(c, [light, mid, deep, trim]) {
    c.lineJoin = c.lineCap = 'round';
    // The mane, blown back in locks
    for (let i = 0; i < 9; i++) { const a = -1.15 + i * 0.29, x = -12, y = a * 24, l = 52 - Math.abs(i - 4) * 4; shape(c, [x + 12, y - 9, x - l * 0.5, y * 1.5 - 12, x - l, y * 1.9 + (i % 2 ? 5 : -5), x - l * 0.45, y * 1.4 + 9, x + 12, y + 9], i % 2 ? trim : '#fff3b4', 2.4); }
    // Lower jaw, tongue, mouth
    shape(c, [6, 12, 34, 44, 84, 34, 92, 30, 86, 22, 54, 20, 20, 8], mid, 3.4); shape(c, [30, 12, 60, 30, 92, 20, 96, 12, 84, 10, 50, 8, 30, 6], '#7a0f22', 2); stroke(c, [44, 16, 70, 24, 100, 16], 6, '#ff5a6a'); for (const x of [56, 68, 80]) shape(c, [x - 4, 25, x - 1, 16, x + 1, 13, x + 3, 18, x + 5, 25], '#fff', 1.2);
    // Skull and snout
    shape(c, [-26, -22, -8, -46, 24, -38, 50, -34, 62, -22, 84, -28, 104, -18, 116, -6, 106, 8, 84, 12, 60, 8, 34, 14, 4, 30, -26, 22, -40, 0, -26, -22], mid, 3.6); shape(c, [-18, -20, 0, -40, 24, -32, 46, -28, 58, -17, 82, -22, 98, -14, 80, -10, 56, -6, 20, -8, -18, -20], light); shape(c, [60, 8, 84, 12, 104, 5, 84, 6, 60, 3], '#fff0c0');
    for (const x of [64, 76, 88, 99]) shape(c, [x - 4.4, 6, x - 1, 14, x, 19, x + 2, 13, x + 4.4, 5], '#fff', 1.2);
    // Beard, cheek fins, nostril
    for (let i = 0; i < 4; i++) shape(c, [22 - i * 9, 22, 14 - i * 12, 44, -4 - i * 16, 54 - i * 5, 2 - i * 11, 38, 10 - i * 9, 22], i % 2 ? '#fff3b4' : trim, 2); shape(c, [-4, 2, -22, 14, -40, 8, -30, 20, -14, 26, 2, 24, 8, 10], light, 2.6); for (const y of [10, 17]) stroke(c, [-26, y, -12, y + 2, 0, y - 2], 2, deep); c.beginPath(); c.ellipse(103, -12, 4.6, 3, -0.3, 0, TAU); c.fillStyle = ink; c.fill(); stroke(c, [94, -18, 104, -24, 112, -14], 3, light);
    // Horns like a stag's
    for (const [x, y, k] of [[-2, -32, 1], [16, -36, 0.86]]) { for (const [w, f] of [[11, ink], [7, trim], [2.6, '#fff6cf']]) { stroke(c, [x, y, x - 18 * k, y - 26 * k, x - 48 * k, y - 32 * k], w * k, f); stroke(c, [x - 17 * k, y - 18 * k, x - 20 * k, y - 32 * k, x - 12 * k, y - 38 * k], w * 0.8 * k, f); } }
    // Eye under a flaming brow
    c.beginPath(); c.ellipse(38, -17, 11, 8.6, 0.12, 0, TAU); c.fillStyle = '#fff6c8'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = ink; c.stroke(); c.beginPath(); c.arc(41, -16, 5.6, 0, TAU); c.fillStyle = '#ff7a12'; c.fill(); c.beginPath(); c.ellipse(42, -16, 2, 5, 0, 0, TAU); c.fillStyle = ink; c.fill(); c.beginPath(); c.arc(38, -19, 1.9, 0, TAU); c.fillStyle = '#fff'; c.fill(); shape(c, [18, -22, 32, -40, 58, -25, 44, -32, 30, -30, 20, -44, 6, -46, 12, -32, 18, -22], trim, 2.4);
    // Whiskers, and the pearl it carries
    for (const [w, f] of [[5.4, ink], [3, trim]]) { stroke(c, [104, -2, 126, -10, 120, -34, 112, -46, 126, -56], w, f); stroke(c, [98, 8, 124, 16, 120, 38, 112, 50, 122, 60], w, f); }
  }
  const COLOURS = { jade: [[0.2, 0.93, 0.76], [0.02, 0.42, 0.52], [1, 0.8, 0.28]], gold: [[1, 0.78, 0.24], [0.76, 0.2, 0.05], [1, 0.34, 0.16]] }, CSS = { jade: ['#8dffe2', '#1fb79c', '#0b5a66', '#ffc845'], gold: ['#ffe58a', '#f09a1e', '#8a2a10', '#ff5a2c'] };
  /* The picture of a head as one sprite on a sheet of its own */
  G.loongHead = function (which) {
    const H = this.heads || (this.heads = {}); if (H[which]) return H[which]; const k = 2, c = document.createElement('canvas'); c.width = HB[2] * k; c.height = HB[3] * k; const x = c.getContext('2d'); x.scale(k, k); x.translate(-HB[0], -HB[1]); paintHead(x, CSS[which]); this.flush(); const t = this.texture(c, true); this.tex = null; return (H[which] = { tex: t, w: HB[2], h: HB[3], ax: -HB[0] / HB[2], ay: -HB[1] / HB[3], p0: 0, p1: 0xffffffff });
  };
  /* A whole dragon. P as above; the head looks the way the first two points do. */
  G.dragon3 = function (P, n, wide, T, which, a, back) {
    const c = COLOURS[which], dx = P[0] - P[4], dy = P[1] - P[5], g = Math.atan2(dy, dx), flip = Math.cos(g) < 0; this.loong(P, n, wide, T, c, a, flip); const s = this.loongHead(which), z = wide / 40, was = back; this.bind(s.tex); this.quad(s, P[0], P[1], s.w * z, s.h * z * (flip ? -1 : 1), g, PN.rgba(1, 1, 1, a), 0); this.flush(); this.bind(was);
  };
  PN.paintLoongHead = (c, which) => paintHead(c, CSS[which || 'jade']);
  void KINDS;
})();
