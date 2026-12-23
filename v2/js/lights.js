/* The gym's rooms with their real depth. Each panel is one whole photo; its ceiling lights come on in order, front to back.
   const L = roomLights(canvas, base, ['floor','waves']); L.draw([{ on: 0..1, walk: 1..0 }, ...], x, y) renders one frame. Nothing runs when nothing moves. */
window.roomLights = function (canvas, base, names, force) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !force }); if (!gl) return null;
  const INFO = { floor: [834, 1520, .41, .45], waves: [864, 1520, .5, .47], cardio: [864, 1520, .55, .5], turf: [864, 1520, .4, .5] };
  const vs = `#version 300 es
in vec2 p; out vec2 q; void main(){ q = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const fs = `#version 300 es
precision highp float; in vec2 q; out vec4 o;
uniform sampler2D photo, data; uniform vec2 res, S, vp, look; uniform float on, walk, tm;
void main(){
  vec2 v = vec2(S.x, S.x * res.y / res.x); if (v.y > S.y) v = vec2(S.y * res.x / res.y, S.y); v /= mix(1.0, 1.16, walk);
  vec2 Q = S * .5 + (vec2(q.x, 1. - q.y) - .5) * v, V = vp * S, P = Q; float dolly = .24 * walk;
  for (int i = 0; i < 8; i++) { float d = texture(data, P / S).r; P = V + (Q - V) * (1. - dolly * d) - look * S.x * (d - .25); }
  P = clamp(P, vec2(1.), S - 2.); vec2 uv = P / S; vec4 D = texture(data, uv);
  float x = on * 1.3 - D.g, a = smoothstep(-.02, .2, x);
  float flick = 1. - .6 * step(.2, sin(D.g * 61. + tm * 40.)) * step(0., x) * step(x, .07); float e = smoothstep(0., .015, x) * flick; a = mix(a, e, D.b);
  vec3 C = texture(photo, uv).rgb; float g = dot(C, vec3(.3, .59, .11)); vec3 K = min(vec3(g) * vec3(.075, .105, .14) + vec3(.004, .006, .011), .24);
  vec3 bl = vec3(0.); for (int k = 0; k < 3; k++) { float l = 3.4 + float(k) * 1.15; bl += textureLod(photo, uv, l).rgb * textureLod(data, uv, l - 1.4).b * (.26 - float(k) * .045); }
  o = vec4(mix(K, C, a) + bl * smoothstep(-.03, .1, x), 1.);
}`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, 'p'); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(at);
  const u = Object.fromEntries(['photo', 'data', 'res', 'S', 'vp', 'look', 'on', 'walk', 'tm'].map(n => [n, gl.getUniformLocation(pr, n)])); gl.uniform1i(u.photo, 0); gl.uniform1i(u.data, 1);
  const tex = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); ok(t); }; i.onerror = no; i.src = base + 'assets/room/' + src; });
  const set = names.map(n => ({ n, i: INFO[n] })), ready = Promise.all(set.map(async s => { [s.p, s.d] = await Promise.all([tex(s.n + '-m.webp'), tex(s.n + '-data.webp')]); }));
  return { ready, draw(st, x = 0, y = 0) {
    const r = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(canvas.clientWidth * r), H = Math.round(canvas.clientHeight * r); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    gl.uniform1f(u.tm, performance.now() / 1000 % 100); gl.uniform2f(u.look, x, y);
    set.forEach((s, k) => { const a = Math.round(W * k / set.length), b = Math.round(W * (k + 1) / set.length); gl.viewport(a, 0, b - a, H); gl.scissor(a, 0, b - a, H); gl.enable(gl.SCISSOR_TEST); gl.uniform2f(u.res, b - a, H); gl.uniform2f(u.S, s.i[0], s.i[1]); gl.uniform2f(u.vp, s.i[2], s.i[3]); gl.uniform1f(u.on, st[k].on); gl.uniform1f(u.walk, st[k].walk); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.p); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, s.d); gl.drawArrays(gl.TRIANGLES, 0, 3); });
  } };
};
