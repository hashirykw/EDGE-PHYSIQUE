/* A real room you can walk into. One photo of the main floor, its depth, and the order its ceiling lights come on.
   lights(canvas).draw(on 0..1, walk 0..1, x, y) renders one frame; nothing runs when nothing moves. */
window.roomLights = function (canvas, base, tall, force) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !force }); if (!gl) return null;
  const vs = `#version 300 es
in vec2 p; out vec2 q; void main(){ q = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const fs = `#version 300 es
precision highp float; in vec2 q; out vec4 o;
uniform sampler2D photo, data; uniform vec2 res; uniform float on, walk, tm, tall; uniform vec2 look;
const vec2 S = vec2(864., 1520.); const vec2 vp = vec2(.5, .47);
void main(){
  float zoom = mix(1.03, 1.13, walk); vec2 v = vec2(S.x / zoom); v.y = v.x * res.y / res.x; if (v.y > S.y / zoom) { v.y = S.y / zoom; v.x = v.y * res.x / res.y; }
  vec2 c = vec2(.5, mix(mix(.29, .50, walk), .5, tall)) * S; c = clamp(c, v * .5, S - v * .5);
  vec2 Q = c + (vec2(q.x, 1. - q.y) - .5) * v, V = vp * S, P = Q; float dolly = mix(0., .30, walk);
  for (int i = 0; i < 9; i++) { float d = texture(data, P / S).r; P = V + (Q - V) * (1. - dolly * d) - look * S.x * (d - .25); }
  P = clamp(P, vec2(1.), S - 2.); vec2 uv = P / S; vec4 D = texture(data, uv);
  float x = on * 1.3 - D.g, a = smoothstep(-.02, .2, x);
  float flick = 1. - .6 * step(.2, sin(D.g * 61. + tm * 40.)) * step(0., x) * step(x, .07); float e = smoothstep(0., .015, x) * flick; a = mix(a, e, D.b);
  vec3 C = texture(photo, uv).rgb; float g = dot(C, vec3(.3, .59, .11)); vec3 K = min(vec3(g) * vec3(.055, .08, .11) + vec3(.004, .006, .011), .22);
  vec3 bl = vec3(0.); for (int k = 0; k < 3; k++) { float l = 3.6 + float(k) * 1.15; vec3 t = textureLod(photo, uv, l).rgb; float m = textureLod(data, uv, l - 1.4).b; bl += t * m * (.34 - float(k) * .05); }
  vec3 col = mix(K, C, a) + bl * smoothstep(-.03, .1, x);
  vec2 w = q - .5; col *= 1. - dot(w, w) * .55; o = vec4(col, 1.);
}`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(gl.getAttribLocation(pr, 'p'));
  const U = n => gl.getUniformLocation(pr, n), u = { res: U('res'), on: U('on'), walk: U('walk'), tm: U('tm'), tall: U('tall'), look: U('look') }; gl.uniform1i(U('photo'), 0); gl.uniform1i(U('data'), 1);
  const tex = (unit, src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); ok(); }; i.onerror = no; i.src = base + src; });
  const size = () => { const r = Math.min(devicePixelRatio || 1, tall ? 1.6 : 1.5), w = Math.round(canvas.clientWidth * r), h = Math.round(canvas.clientHeight * r); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } };
  const ready = Promise.all([tex(0, tall ? 'assets/room/waves-m.webp' : 'assets/room/waves-l.webp'), tex(1, 'assets/room/waves-data.webp')]);
  return { ready, draw(on, walk, x = 0, y = 0) { size(); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(u.res, canvas.width, canvas.height); gl.uniform1f(u.on, on); gl.uniform1f(u.walk, walk); gl.uniform1f(u.tm, performance.now() / 1000 % 100); gl.uniform1f(u.tall, canvas.width < canvas.height ? 1 : 0); gl.uniform2f(u.look, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
};
