// 小小的 3D 引擎：一個上色、一張影子、天空、海、發光的牌子、煙和光暈
class Engine {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false }); if (!gl) throw new Error('no webgl2'); this.canvas = canvas;
    const FOG = `uniform vec3 uFog; uniform float uDen; vec3 fog(vec3 c,float d){ return mix(c,uFog,1.-exp(-pow(d*uDen,1.6))); }`;
    this.solid = this.program(`in vec3 p; in vec4 n; in vec4 c; uniform mat4 uVP,uM,uS; uniform vec3 uL; out vec3 vN,vW,vS; out vec4 vC;
      void main(){ vec4 w=uM*vec4(p,1.); vN=mat3(uM)*n.xyz; vW=w.xyz; vC=c; vec3 q=normalize(vN); vS=(uS*vec4(w.xyz+q*.07,1.)).xyz*.5+.5; gl_Position=uVP*w; }`,
      `in vec3 vN,vW,vS; in vec4 vC; uniform vec3 uL,uSun,uSky,uGnd,uEye; uniform float uNight,uShade; uniform highp sampler2DShadow uMap; ${FOG} out vec4 o;
      float shadow(){ if(uShade<.01||any(lessThan(vS,vec3(.01)))||any(greaterThan(vS,vec3(.99)))) return 1.; float s=0.,t=1./2048.; for(int i=0;i<4;i++){ vec2 k=vec2(i&1,i>>1)*2.-1.; s+=texture(uMap,vec3(vS.xy+k*t*.8,vS.z-.0011)); } vec2 e=abs(vS.xy-.5)*2.; return mix(1.,mix(s*.25,1.,smoothstep(.82,.98,max(e.x,e.y))),uShade); }
      void main(){ vec3 N=normalize(vN),E=uEye-vW; float D=length(E); if(dot(N,E)<0.) N=-N; float d=dot(N,uL),l=smoothstep(-.02,.55,d)*.72+smoothstep(.45,.95,d)*.28; l*=shadow();
      vec3 a=mix(uGnd,uSky,N.y*.5+.5); vec3 c=vC.rgb*(a+uSun*l); float g=1.-vC.a; vec3 em=vC.a>.02&&vC.a<.05?vec3(1.,.86,.56):vC.rgb*1.12; c=mix(c,em,g*uNight); o=vec4(fog(c,D),1.); }`);
    this.cast = this.program(`in vec3 p; uniform mat4 uVP,uM; void main(){ gl_Position=uVP*uM*vec4(p,1.); }`, `out vec4 o; void main(){ o=vec4(1.); }`);
    this.sky = this.program(`out vec2 q; void main(){ q=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.; gl_Position=vec4(q,.99999,1.); }`,
      `in vec2 q; uniform vec3 uX,uY,uZ,uTop,uHor,uDisc,uLow; uniform vec4 uAt; uniform float uStar; out vec4 o; float h(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      void main(){ vec3 d=normalize(uZ+uX*q.x+uY*q.y); float y=d.y; vec3 c=mix(uHor,uTop,smoothstep(-.01,.5,y)); c=mix(c,uLow,smoothstep(.0,-.06,y)); float s=dot(d,uAt.xyz); vec3 gl=uDisc*(pow(max(s,0.),70.)*.42+pow(max(s,0.),9.)*.2)*uAt.w; c=1.-(1.-c)*(1.-gl); c=mix(c,mix(uDisc,vec3(1.),.72),smoothstep(.9988,.99915,s)*step(-.004,y)*uAt.w);
      if(uStar>.01&&y>0.){ vec3 g=d*90.,f=floor(g); float r=h(f); if(r>.988){ float k=length(fract(g)-.5); c+=vec3(.9,.95,1.)*smoothstep(.3,.05,k)*uStar*smoothstep(.03,.25,y)*(.4+.6*fract(r*977.)); } } o=vec4(c,1.); }`);
    this.sea = this.program(`in vec3 p; uniform mat4 uVP; out vec3 vW; void main(){ vW=p; gl_Position=uVP*vec4(p.x,-.9,p.z,1.); }`,
      `in vec3 vW; uniform vec3 uEye,uDeep,uShal,uSunC,uFoam; uniform vec4 uAt; uniform float uT; ${FOG} out vec4 o;
      float h(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*37.); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec3 E=uEye-vec3(vW.x,-.9,vW.z); float D=length(E); vec3 V=E/D; float d=vW.y; vec3 c=mix(uShal,uDeep,smoothstep(0.,9.,d));
      float near=smoothstep(170.,30.,D); vec2 r=normalize(V.xz+1e-4),s=vec2(-r.y,r.x); vec2 w=vec2(dot(vW.xz,s)*.16,dot(vW.xz,r)*.95); float k=n(w+vec2(uT*.12,uT*.25))*.65+n(w*2.1-vec2(uT*.1,uT*.2))*.35; c=mix(c,uFoam,smoothstep(.70,.735,k)*.20*near*smoothstep(1.5,5.,d));
      float wob=n(vW.xz*.35)*.7; float a=.25+.35*sin(uT*.9+wob*3.); float f1=1.-smoothstep(a+.28,a+.4,d+wob*.4); float b=fract(uT*.085+wob*.25),q=lerp3(3.4,.6,b); float f2=(1.-smoothstep(.09,.2,abs(d-q)))*sin(b*3.1416)*.75; c=mix(c,uFoam,max(f1*.95,f2)*smoothstep(260.,120.,D));
      vec3 H=normalize(V+uAt.xyz); float g=pow(max(H.y,0.),160.); c+=uSunC*uAt.w*g*(.35+.65*step(.52,k))*.8; o=vec4(fog(c,D),1.); }`.replace('void main(){ vec3 E', 'float lerp3(float a,float b,float t){ return a+(b-a)*t; } void main(){ vec3 E'));
    this.flat = this.program(`in vec4 p; uniform mat4 uVP,uM; out vec2 q; out float vD; uniform vec3 uEye; void main(){ vec4 w=uM*vec4(p.xy,0.,1.); q=p.zw; vD=length(w.xyz-uEye); gl_Position=uVP*w; }`,
      `in vec2 q; in float vD; uniform sampler2D uTex; uniform float uGlow; uniform vec3 uLit; ${FOG} out vec4 o; void main(){ vec4 t=texture(uTex,q); if(t.a<.02) discard; o=vec4(fog(t.rgb/t.a*mix(uLit,vec3(1.06),uGlow),vD)*t.a,t.a); }`);
    this.puff = this.program(`layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec2 k; uniform mat4 uVP; uniform vec3 uX,uY,uEye; out vec2 q; out vec4 vC; out vec2 vK; out float vD;
      void main(){ q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.; vec3 w=a.xyz+(uX*q.x+uY*q.y)*a.w; vC=b; vK=k; vD=length(w-uEye); gl_Position=uVP*vec4(w,1.); }`,
      `in vec2 q; in vec4 vC; in vec2 vK; in float vD; out vec4 o; void main(){ float r=length(q); if(r>1.) discard; float s=vK.y>.5?pow(1.-r,2.2):smoothstep(1.,.55,r); float a=vC.a*s; o=vec4(vC.rgb*a,a*vK.x); }`, true);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    // 影子
    const S = 2048, t = this.map = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, S, S); for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.parts = []; this.signs = []; this.empty = gl.createVertexArray();
    const qb = gl.createBuffer(); this.quad = gl.createVertexArray(); gl.bindVertexArray(this.quad); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, 0, 0, 1, .5, 0, 1, 1, -.5, 1, 0, 0, .5, 1, 1, 0]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    this.pv = gl.createVertexArray(); this.pb = gl.createBuffer(); gl.bindVertexArray(this.pv); gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); this.pd = new Float32Array(10 * 400); gl.bufferData(gl.ARRAY_BUFFER, this.pd.byteLength, gl.DYNAMIC_DRAW); [[0, 4, 0], [1, 4, 16], [2, 2, 32]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(l, 1); }); this.pn = 0; gl.bindVertexArray(null);
  }
  program(v, f, own) {
    const gl = this.gl, p = gl.createProgram(), H = '#version 300 es\nprecision highp float;\n'; for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, H + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    if (!own) ['p', 'n', 'c'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i), l = gl.getUniformLocation(p, a.name); u[a.name] = x => { switch (a.type) { case gl.FLOAT: gl.uniform1f(l, x); break; case gl.FLOAT_VEC3: gl.uniform3fv(l, x); break; case gl.FLOAT_VEC4: gl.uniform4fv(l, x); break; case gl.FLOAT_MAT4: gl.uniformMatrix4fv(l, false, x); break; default: gl.uniform1i(l, x); } }; }
    return { p, u, use: o => { gl.useProgram(p); for (const k in o) u[k]?.(o[k]); return u; } };
  }
  /** 捏好的模型送進顯示卡 */
  add(mesh, { M: m = M.id(), cast = true } = {}) {
    const gl = this.gl, n = mesh.p.length / 3, b = new ArrayBuffer(n * 20), f = new Float32Array(b), i8 = new Int8Array(b), u8 = new Uint8Array(b); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { const v = f[i * 5 + k] = mesh.p[i * 3 + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; i8[i * 20 + 12 + k] = Math.round(mesh.n[i * 3 + k] * 127); } for (let k = 0; k < 4; k++) u8[i * 20 + 16 + k] = mesh.c[i * 4 + k]; }
    const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, b, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 20, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16); gl.bindVertexArray(null);
    const o = { vao, n, M: m, cast, on: true, c: V.mul(V.add(lo, hi), .5), r: V.len(V.sub(hi, lo)) / 2 }; this.parts.push(o); return o;
  }
  ocean(tris) { const gl = this.gl, vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tris), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); this.water = { vao, n: tris.length / 3 }; }
  /** 有圖案的牌子：畫在 2D 畫布上貼進場景 */
  sign(canvas, m, w, h, glow = 0) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); const o = { t, S: M.s(w, h, 1), M: m, glow, on: true, r: Math.max(w, h) }; this.signs.push(o); return o;
  }
  /** 一團煙（mix=1）或一圈光（mix=0） */
  dot(p, size, c, a, mix = 0, soft = 1) { if (this.pn >= 400 || a <= .003) return; const o = this.pn++ * 10, d = this.pd; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = size; d[o + 4] = c[0]; d[o + 5] = c[1]; d[o + 6] = c[2]; d[o + 7] = a; d[o + 8] = mix; d[o + 9] = soft; }
  frame({ eye, view, proj, sky: k, t, focus, reach, shade, fogDen, hold }) {
    const gl = this.gl, VP = M.mul(proj, view), W = this.canvas.width, H = this.canvas.height, pl = [0, 1, 2, 3].map(i => { const r = i >> 1, s = i & 1 ? -1 : 1, v = [VP[3] + s * VP[r], VP[7] + s * VP[4 + r], VP[11] + s * VP[8 + r], VP[15] + s * VP[12 + r]], l = Math.hypot(v[0], v[1], v[2]); return v.map(x => x / l); });
    const seen = (o, m) => { const c = M.pt(m, o.c), z = Math.hypot(m[0], m[1], m[2]); return pl.every(p => p[0] * c[0] + p[1] * c[1] + p[2] * c[2] + p[3] > -o.r * z); };
    // 影子：正交相機跟著看的地方走，對齊格子才不會閃
    const L = k.L, lv = M.look(L, [0, 0, 0], Math.abs(L[1]) > .98 ? [0, 0, 1] : [0, 1, 0]), q = 2 * reach / 2048, c = M.pt(lv, focus), sn = [Math.round(c[0] / q) * q, Math.round(c[1] / q) * q, c[2]]; let S = M.mul(M.ortho(reach, -140, 140), M.mul(M.t(-sn[0], -sn[1], -sn[2]), lv));
    if (hold && this.S) S = this.S; else if (shade > .01) { this.S = S;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3); const u = this.cast.use({ uVP: S });
      for (const o of this.parts) if (o.on && o.cast) { const e = M.pt(S, M.pt(o.M, o.c)), r = o.r / reach * Math.hypot(o.M[0], o.M[1], o.M[2]); if (Math.abs(e[0]) > 1 + r || Math.abs(e[1]) > 1 + r) continue; u.uM(o.M); gl.bindVertexArray(o.vao); gl.drawArrays(gl.TRIANGLES, 0, o.n); }
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.viewport(0, 0, W, H); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.map);
    const F = { uFog: k.fog, uDen: fogDen, uVP: VP, uEye: eye }, u = this.solid.use({ ...F, uS: S, uL: L, uSun: k.sun, uSky: k.amb, uGnd: k.gnd, uNight: k.night, uShade: shade, uMap: 0 });
    let drawn = 0; for (const o of this.parts) if (o.on && seen(o, o.M)) { u.uM(o.M); gl.bindVertexArray(o.vao); gl.drawArrays(gl.TRIANGLES, 0, o.n); drawn += o.n; } this.drawn = drawn;
    if (this.water) { this.sea.use({ ...F, uDeep: k.deep, uShal: k.shal, uFoam: k.foam, uSunC: k.disc, uAt: [...k.at, k.sunny], uT: t }); gl.bindVertexArray(this.water.vao); gl.drawArrays(gl.TRIANGLES, 0, this.water.n); }
    const ty = 1 / proj[5], tx = 1 / proj[0], X = [view[0], view[4], view[8]], Y = [view[1], view[5], view[9]], Z = [-view[2], -view[6], -view[10]];
    gl.depthFunc(gl.LEQUAL); this.sky.use({ uX: V.mul(X, tx), uY: V.mul(Y, ty), uZ: Z, uTop: k.top, uHor: k.hor, uLow: k.fog, uDisc: k.disc, uAt: [...k.at, k.sunny], uStar: k.star }); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 3); gl.depthFunc(gl.LESS);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const lit = V.add(k.amb, V.mul(k.sun, .75)).map(v => Math.min(v, 1.05)), f = this.flat.use({ ...F, uLit: lit, uTex: 0 }); gl.bindVertexArray(this.quad);
    for (const s of this.signs) { if (!s.on || V.len(V.sub([s.M[12], s.M[13], s.M[14]], eye)) > 170 * Math.max(1, s.r / 6)) continue; f.uM(M.mul(s.M, s.S)); f.uGlow(s.glow < 0 ? 1 : s.glow * k.night); gl.bindTexture(gl.TEXTURE_2D, s.t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (this.pn) { gl.depthMask(false); this.puff.use({ uVP: VP, uX: X, uY: Y, uEye: eye }); gl.bindVertexArray(this.pv); gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pd, 0, this.pn * 10); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.pn); gl.depthMask(true); this.pn = 0; }
    gl.disable(gl.BLEND); return VP;
  }
}
