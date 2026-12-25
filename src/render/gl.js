/* A small WebGL2 sprite batcher plus the buffers used for lighting, glow and bloom */
(function () {
  'use strict';
  const PN = globalThis.PN, MAX = 12000;
  const VS = `#version 300 es
in vec2 p; in vec2 t; in vec4 c; in vec4 f; uniform vec4 cam; out vec2 uv; out vec4 col; out vec4 fl;
void main(){ uv=t; col=c; fl=f; gl_Position=vec4((p.x-cam.x)*cam.z,-(p.y-cam.y)*cam.w,0.,1.); }`;
  const FS = `#version 300 es
precision mediump float; in vec2 uv; in vec4 col; in vec4 fl; uniform sampler2D tex; uniform float gain; out vec4 o;
void main(){ vec4 s=texture(tex,uv)*col; s.rgb=mix(s.rgb,fl.rgb*s.a,fl.a); o=vec4(s.rgb*gain,s.a); }`;
  const QV = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
  const BLUR = `#version 300 es
precision mediump float; in vec2 uv; uniform sampler2D tex; uniform vec2 d; out vec4 o;
void main(){ vec3 s=texture(tex,uv).rgb*.227; s+=(texture(tex,uv+d*1.385).rgb+texture(tex,uv-d*1.385).rgb)*.316; s+=(texture(tex,uv+d*3.231).rgb+texture(tex,uv-d*3.231).rgb)*.07; o=vec4(s,1.); }`;
  /* The last step. Shock rings push the picture outward and split its colours; a whirl twists it. */
  const MIX = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D scene, light, glow, b1, b2; uniform float bloom, dim, red, asp; uniform vec4 wave[6]; uniform vec4 hole; uniform int waves; out vec4 o;
void main(){ vec2 off=vec2(0.); float dark=1.;
 for(int i=0;i<6;i++){ if(i>=waves) break; vec4 w=wave[i]; vec2 d=(uv-w.xy)*vec2(asp,1.); float l=length(d),k=1.-smoothstep(0.,.05+w.z*.12,abs(l-w.z)); off-=d/max(l,.001)*k*k*w.w; }
 vec2 at=uv;
 if(hole.w>0.){ vec2 d=(uv-hole.xy)*vec2(asp,1.); float l=length(d)/hole.z; if(l<1.){ float q=(1.-l)*(1.-l),a=q*3.2*hole.w,c=cos(a),n=sin(a); d=mat2(c,n,-n,c)*d*(1.+q*.5*hole.w); at=hole.xy+d/vec2(asp,1.); dark=1.-hole.w*.85*smoothstep(.34,.05,l); } }
 vec2 v0=off/vec2(asp,1.), p=at+v0; float split=length(off);
 vec3 l=texture(light,p).rgb; vec3 s=texture(scene,p).rgb, g=texture(glow,p).rgb;
 if(split>.0015){ vec2 q=v0*.55; s.r=texture(scene,p+q).r; s.b=texture(scene,p-q).b; g.r=texture(glow,p+q).r; g.b=texture(glow,p-q).b; }
 vec3 c=s*min(l,vec3(1.75))*dark; vec3 h=g+(texture(b1,p).rgb*.6+texture(b2,p).rgb*.7)*bloom;
 // Fire hides what is under it, so gold stays gold on teal stone
 c=c*(1.-dim*.55)*(1.-min(.72,max(h.r,h.g)*.6))+h; c+=vec3(1.,.9,.75)*split*2.2;
 vec2 v=uv-.5; c*=1.-dot(v,v)*.62; c+=vec3(.5,.02,.06)*red*dot(v,v)*2.6;
 float m=max(c.r,max(c.g,c.b)); if(m>1.) c=mix(c/m,vec3(1.),clamp((m-1.)*.2,0.,.85)); o=vec4(c,1.); }`;
  /* Living energy, computed rather than drawn: noise wrapped around a circle and eaten away over time.
     kind 0 whirl, 1 fire burst, 2 fire tree, 3 spell circle, 4 pillar of light, 5 ring of flame */
  const AV = `#version 300 es
in vec2 p; uniform vec4 cam, box; out vec2 q; void main(){ q=p; vec2 w=box.xy+p*box.zw; gl_Position=vec4((w.x-cam.x)*cam.z,-(w.y-cam.y)*cam.w,0.,1.); }`;
  const ART = `#version 300 es
precision highp float; in vec2 q; uniform int kind; uniform float T,u,seed,a; uniform vec3 c1,c2; out vec4 o;
float h(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return n(p)*.55+n(p*2.1+7.3)*.3+n(p*4.3+3.1)*.15; }
float ln(float x,float w){ return smoothstep(w,0.,abs(x)); }
float sq(vec2 p,float t,float r){ float c=cos(t),s=sin(t); p=abs(mat2(c,s,-s,c)*p); return max(p.x,p.y)-r; }
void main(){ float r=length(q),t=atan(q.y,q.x); vec3 c=vec3(0.); vec2 z=vec2(seed*17.,seed*31.);
 if(kind==0){ float b=t+2.6/(r+.22)-T*5.5; vec2 k=vec2(cos(b),sin(b)); float f=fb(k*2.4+vec2(r*5.+T*1.6)+z),arm=.5+.5*cos(b*3.); float v=smoothstep(.38,.95,f*.75+arm*.45)*smoothstep(1.,.5,r)*smoothstep(.1,.26,r);
  c=mix(c2,c1,arm*f*1.6)*v*1.5+vec3(1.)*exp(-pow((r-.2)*22.,2.))*.9+c1*exp(-pow((r-.2)*7.,2.))*.7; }
 else if(kind==1){ float R=(1.-pow(1.-u,3.))*.86,w=.08+.3*(1.-u),d=(r-R)/w; vec2 k=vec2(cos(t),sin(t)); float f=fb(k*4.+vec2(r*6.-T*2.)+z),v=(1.-smoothstep(0.,1.,abs(d)))*1.5+f*1.1-.75-u*1.05; v=smoothstep(0.,.8,v)*smoothstep(1.,.9,r);
  vec3 k1=mix(c2,c1,v*v*.8); c=k1*k1*v*1.2+k1*pow(v,4.)*.5+vec3(1.,.95,.8)*pow(v,8.)*.6*(1.-u); }
 else if(kind==2){ float y=(1.-q.y)*.5,f=fb(vec2(q.x*4.,y*4.-T*3.4)+z),x=q.x+(f-.5)*.9*y,w=mix(.5,.16,y)*(1.+.2*sin(y*9.-T*9.)); float v=(1.-smoothstep(0.,w,abs(x)))*1.25+f*.8-.35-y*1.05; v=smoothstep(0.,.75,v)*smoothstep(0.,.05,y);
  c=mix(c2,c1,v)*v*1.35+vec3(1.,.9,.6)*pow(v,3.)*.6; }
 else if(kind==3){ float v=ln(r-.95,.018)+ln(r-.78,.012)+ln(r-.4,.014); v+=ln(sq(q,T*.7,.47),.018)*step(r,.79)+ln(sq(q,.785+T*.7,.47),.018)*step(r,.79); float b=(t-T*.5)*24./6.28318,g=step(.35,h(vec2(floor(b),floor((r-.8)*32.)+seed*9.)))*step(.2,fract(b)); v+=g*step(.81,r)*step(r,.92)*.8;
  c=mix(c1,c2,r)*v*1.2+c2*.16*smoothstep(1.,.2,r); }
 else if(kind==4){ float y=(1.-q.y)*.5,f=n(vec2(q.x*9.,y*5.+T*14.)+z),x=abs(q.x+(f-.5)*.12); c=(vec3(1.)*exp(-x*26.)*1.5+c1*exp(-x*9.)+c2*exp(-x*4.)*.5)*smoothstep(0.,.03,y)*(1.-smoothstep(.55,1.,y)); }
 else { float b=t+T*3.4; vec2 k=vec2(cos(b),sin(b)); float d=r-.66,f=fb(k*3.2+vec2(r*5.-T*3.)+z),v=(d>0.?1.-smoothstep(0.,.32,d):1.-smoothstep(0.,.07,-d))*1.1+f*1.5-1.2; v=smoothstep(0.,.7,v)*smoothstep(1.,.88,r); float m=.5+.5*sin(b*3.);
  vec3 k1=mix(c1,c2,smoothstep(.6,.95,m)); c=k1*k1*v*.9+k1*pow(v,2.)*.55+vec3(1.,.8,.45)*pow(v,6.)*.35; }
 o=vec4(c*a,0.); }`;

  PN.GL = class {
    constructor(canvas) {
      const g = this.g = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
      if (!g) throw new Error('nogl');
      this.half = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'));
      this.sprite = this.prog(VS, FS, ['p', 't', 'c', 'f']); this.blurP = this.prog(QV, BLUR, ['p']); this.mixP = this.prog(QV, MIX, ['p']); this.artP = this.prog(AV, ART, ['p']);
      this.data = new ArrayBuffer(MAX * 4 * 24); this.f = new Float32Array(this.data); this.u = new Uint32Array(this.data); this.n = 0; this.quads = 0;
      this.vao = g.createVertexArray(); g.bindVertexArray(this.vao);
      this.vbo = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.vbo); g.bufferData(g.ARRAY_BUFFER, this.data.byteLength, g.DYNAMIC_DRAW);
      const ix = new Uint16Array(MAX * 6); for (let i = 0, v = 0; i < ix.length; i += 6, v += 4) ix.set([v, v + 1, v + 2, v, v + 2, v + 3], i);
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW);
      g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 24, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 2, g.FLOAT, false, 24, 8);
      g.enableVertexAttribArray(2); g.vertexAttribPointer(2, 4, g.UNSIGNED_BYTE, true, 24, 16); g.enableVertexAttribArray(3); g.vertexAttribPointer(3, 4, g.UNSIGNED_BYTE, true, 24, 20);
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
      mk('scene', w, h); mk('glow', w, h, true); mk('light', w / 6, h / 6, true);
      mk('a1', w / 4, h / 4, true); mk('b1', w / 4, h / 4, true); mk('a2', w / 12, h / 12, true); mk('b2', w / 12, h / 12, true);
    }
    target(n, clear) { const g = this.g; this.flush(); const b = n ? this.buf[n] : { f: null, w: this.w, h: this.h }; g.bindFramebuffer(g.FRAMEBUFFER, b.f); g.viewport(0, 0, b.w, b.h); if (clear) { g.clearColor(clear[0], clear[1], clear[2], 1); g.clear(g.COLOR_BUFFER_BIT); } }
    camera(x, y, sx, sy) { this.flush(); this.cam = [x, y, sx, sy]; }
    mode(add) { if (add === this.add) return; this.flush(); this.add = add; }
    bind(tex) { if (tex === this.tex) return; this.flush(); this.tex = tex; }
    /* One quad: anchored sprite s, scaled, turned, tinted; fl packs a flash colour */
    quad(s, x, y, w, h, rot, col, fl) {
      if (this.n >= MAX) this.flush();
      const f = this.f, u = this.u, x0 = -s.ax * w, y0 = -s.ay * h, x1 = x0 + w, y1 = y0 + h; let i = this.n++ * 24;
      const c = rot ? Math.cos(rot) : 1, n = rot ? Math.sin(rot) : 0;
      f[i] = x + x0 * c - y0 * n; f[i + 1] = y + x0 * n + y0 * c; f[i + 2] = s.u0; f[i + 3] = s.v0; u[i + 4] = col; u[i + 5] = fl; i += 6;
      f[i] = x + x1 * c - y0 * n; f[i + 1] = y + x1 * n + y0 * c; f[i + 2] = s.u1; f[i + 3] = s.v0; u[i + 4] = col; u[i + 5] = fl; i += 6;
      f[i] = x + x1 * c - y1 * n; f[i + 1] = y + x1 * n + y1 * c; f[i + 2] = s.u1; f[i + 3] = s.v1; u[i + 4] = col; u[i + 5] = fl; i += 6;
      f[i] = x + x0 * c - y1 * n; f[i + 1] = y + x0 * n + y1 * c; f[i + 2] = s.u0; f[i + 3] = s.v1; u[i + 4] = col; u[i + 5] = fl;
    }
    flush() {
      if (!this.n) return; const g = this.g, P = this.sprite;
      g.useProgram(P.p); g.bindVertexArray(this.vao); g.bindBuffer(g.ARRAY_BUFFER, this.vbo); g.bufferSubData(g.ARRAY_BUFFER, 0, this.f, 0, this.n * 24);
      g.uniform4fv(P.u.cam, this.cam); g.uniform1f(P.u.gain, this.gain || 1); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tex); g.uniform1i(P.u.tex, 0);
      g.blendFunc(g.ONE, this.add ? g.ONE : g.ONE_MINUS_SRC_ALPHA); g.drawElements(g.TRIANGLES, this.n * 6, g.UNSIGNED_SHORT, 0); this.quads += this.n; this.n = 0;
    }
    /* Adds one piece of computed energy, w and h being half sizes */
    art(kind, x, y, w, h, T, u, seed, c1, c2, a) {
      this.flush(); const g = this.g, U = this.artP.u; g.useProgram(this.artP.p); g.bindVertexArray(this.avao); g.uniform4fv(U.cam, this.cam); g.uniform4f(U.box, x, y, w, h); g.uniform1i(U.kind, kind);
      g.uniform1f(U.T, T); g.uniform1f(U.u, u); g.uniform1f(U.seed, seed); g.uniform1f(U.a, a); g.uniform3fv(U.c1, c1); g.uniform3fv(U.c2, c2); g.blendFunc(g.ONE, g.ONE); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    }
    blur(from, to, dx, dy) { const g = this.g, s = this.buf[from], b = this.buf[to]; g.bindFramebuffer(g.FRAMEBUFFER, b.f); g.viewport(0, 0, b.w, b.h); g.useProgram(this.blurP.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, s.t); g.uniform1i(this.blurP.u.tex, 0); g.uniform2f(this.blurP.u.d, dx / b.w, dy / b.h); g.drawArrays(g.TRIANGLES, 0, 3); }
    compose(o) {
      this.flush(); const g = this.g; g.disable(g.BLEND); g.bindVertexArray(this.qvao);
      if (o.bloom > 0) { this.blur('glow', 'a1', 1, 0); this.blur('a1', 'b1', 0, 1); this.blur('b1', 'a2', 1.2, 0); this.blur('a2', 'b2', 0, 1.2); this.blur('b2', 'a2', 2.2, 0); this.blur('a2', 'b2', 0, 2.2); }
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, this.w, this.h); g.useProgram(this.mixP.p);
      ['scene', 'light', 'glow', 'b1', 'b2'].forEach((n, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, this.buf[n].t); g.uniform1i(this.mixP.u[n], i); });
      g.uniform1f(this.mixP.u.bloom, o.bloom); g.uniform1f(this.mixP.u.dim, o.dim || 0); g.uniform1f(this.mixP.u.red, o.red || 0); g.uniform1f(this.mixP.u.asp, this.w / this.h);
      const W = o.waves || [], F = this.wf || (this.wf = new Float32Array(24)); F.fill(0); W.forEach((w, i) => F.set(w, i * 4)); g.uniform1i(this.mixP.u.waves, W.length); g.uniform4fv(this.mixP.u['wave[0]'], F); g.uniform4fv(this.mixP.u.hole, o.hole || [0, 0, 1, 0]);
      g.drawArrays(g.TRIANGLES, 0, 3); g.enable(g.BLEND);
    }
  };
  /* Packs a premultiplied colour. rgb may exceed 1 only through gain. */
  PN.rgba = (r, g, b, a) => ((Math.min(255, a * 255) << 24) | (Math.min(255, b * a * 255) << 16) | (Math.min(255, g * a * 255) << 8) | Math.min(255, r * a * 255)) >>> 0;
})();
