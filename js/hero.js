/* Hero: the gym's logo as a sculpted sign on a carved plaster wall.
   The carving is the wave shape of the gym's own ceiling lights. Light follows the pointer. */
import * as THREE from '../assets/vendor/three.module.min.js';
import { FIGURE, EDGE, PHYSIQUE } from './logo-paths.js';

const LOOK = {
  light: { hi: '#f6f2eb', lo: '#a9a196', sign: '#3b3e43', metal: .9, rough: .3, env: 1.25, key: 3 },
  dark: { hi: '#38393c', lo: '#0a0a0b', sign: '#d9d2c7', metal: .15, rough: .42, env: .5, key: 1.5 }
};

/* SVG path (absolute M / L / C / Z) to three.js shapes. Contours inside an odd number of others become holes. */
function toShapes(d) {
  const t = d.match(/[MLCZ]|-?\d+(?:\.\d+)?/g), subs = [];
  let i = 0, cmd = '', cur = null;
  const n = () => +t[i++], y = () => 1120 - +t[i++];
  while (i < t.length) {
    if (/[MLCZ]/.test(t[i])) cmd = t[i++];
    if (cmd === 'M') { cur = new THREE.Shape(); cur.moveTo(n(), y()); subs.push(cur); cmd = 'L'; }
    else if (cmd === 'L') cur.lineTo(n(), y());
    else if (cmd === 'C') cur.bezierCurveTo(n(), y(), n(), y(), n(), y());
  }
  const c = subs.map(p => { const pts = p.getPoints(8); return { p, pts, area: Math.abs(THREE.ShapeUtils.area(pts)) }; }).filter(o => o.area > 60).sort((a, b) => b.area - a.area);
  const inside = (q, poly) => { let r = false; for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) if ((poly[a].y > q.y) !== (poly[b].y > q.y) && q.x < (poly[b].x - poly[a].x) * (q.y - poly[a].y) / (poly[b].y - poly[a].y) + poly[a].x) r = !r; return r; };
  c.forEach((o, k) => { o.in = c.slice(0, k).filter(q => inside(o.pts[0], q.pts)); });
  c.filter(o => o.in.length % 2).forEach(o => o.in[o.in.length - 1].p.holes.push(new THREE.Path(o.pts)));
  return c.filter(o => o.in.length % 2 === 0).map(o => o.p);
}

/* the sign's silhouette at three softnesses, packed in R, G and B, used as its shadow on the wall */
const SW = 640, SH = 520, SK = .3, SX = 95, SY = 92;
function shadowMap() {
  const layer = blur => { const c = document.createElement('canvas'); c.width = SW; c.height = SH; const x = c.getContext('2d', { willReadFrequently: true }); x.shadowColor = '#fff'; x.shadowBlur = blur; x.shadowOffsetX = SW * 2; x.translate(SX - SW * 2, SY); x.scale(SK, SK); x.fillStyle = '#fff'; for (const d of [FIGURE, EDGE, PHYSIQUE]) x.fill(new Path2D(d), 'evenodd'); return x.getImageData(0, 0, SW, SH).data; };
  const a = layer(7), b = layer(26), c = layer(70), out = new Uint8Array(SW * SH * 4);
  for (let i = 0; i < SW * SH; i++) { out[i * 4] = a[i * 4 + 3]; out[i * 4 + 1] = b[i * 4 + 3]; out[i * 4 + 2] = c[i * 4 + 3]; out[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(out, SW, SH); t.flipY = false; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

export function startHero(canvas, opts = {}) {
  const root = document.documentElement, mode = () => opts.theme || (root.dataset.theme === 'dark' ? 'dark' : 'light');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.still });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, opts.maxDpr || 2));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 40);

  const look = LOOK[mode()], now = { hi: new THREE.Color(look.hi), lo: new THREE.Color(look.lo), sign: new THREE.Color(look.sign), metal: look.metal, rough: look.rough, env: look.env, key: look.key };

  /* carved wall: normals come from the wave function, so it stays sharp at any size */
  const U = { t: { value: 0 }, L: { value: new THREE.Vector3(-.6, .5, .6) }, hi: { value: now.hi }, lo: { value: now.lo }, sh: { value: shadowMap() }, sg: { value: new THREE.Vector4() }, fd: { value: new THREE.Vector4() }, amt: { value: 1 } };
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `
      uniform float t, amt; uniform vec3 L, hi, lo; uniform sampler2D sh; uniform vec4 sg, fd; varying vec3 p;
      float hash(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
      float sm(vec2 off, int ch){ vec2 q=(p.xy-sg.xy-off)/sg.z; vec2 u=vec2((q.x+745.)*${SK.toFixed(3)}+${SX.toFixed(1)}, (560.-q.y)*${SK.toFixed(3)}+${SY.toFixed(1)})/vec2(${SW.toFixed(1)},${SH.toFixed(1)});
        if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) return 0.; vec3 c=texture2D(sh,u).rgb; return ch==0?c.r:ch==1?c.g:c.b; }
      void main(){
        float k=4.6;
        float w=.95*sin(p.x*.62+.5+t*.05)+.46*sin(p.x*1.27-1.1-t*.037)+.2*sin(p.x*2.3+t*.03);
        float dw=.589*cos(p.x*.62+.5+t*.05)+.584*cos(p.x*1.27-1.1-t*.037)+.46*cos(p.x*2.3+t*.03);
        float a=p.y*k+w*1.5;
        float s=fract(a/3.14159)*2.-1.;                       // -1..1 across one flute
        float ridge=smoothstep(1.,.86,abs(s));                // soft arris between flutes
        float m=smoothstep(fd.x, fd.y, dot(p.xy, fd.zw))*amt; // carving fades to flat plaster behind the words
        float dh=2.*s*ridge*.2*m;
        vec3 n=normalize(vec3(-dh*dw*1.5*2./3.14159*1., -dh*k*2./3.14159, 1.));
        float g=noise(p.xy*38.)*.6+noise(p.xy*120.)*.4;
        n=normalize(n+vec3((g-.5)*.03,(noise(p.yx*44.)-.5)*.03,0.));
        float d=max(dot(n,normalize(L)),0.)/max(normalize(L).z,.2);
        float ao=1.-.2*m*(1.-s*s)*.9;
        float v=clamp((d*.62+.2)*ao,0.,1.12);
        v*=1.-.16*smoothstep(1.,8.5,length(p.xy-vec2(-L.x*-3.,L.y*3.)));
        vec2 o=-normalize(L).xy/max(normalize(L).z,.25);
        float sd=max(max(sm(o*.24,0)*.62, sm(o*.42,1)*.62), sm(o*.7,2)*.5);
        v*=1.-sd*.72*sg.w;
        gl_FragColor=vec4(mix(lo,hi,smoothstep(.12,.98,v))+(g-.5)*.012,1.);
        #include <colorspace_fragment>
      }` }));
  scene.add(wall);

  /* soft studio for reflections */
  const env = new THREE.Scene(); env.background = new THREE.Color('#8d8a86');
  for (const [x, y, z, w, h, c] of [[-5, 4, 5, 6, 3, 5], [5, 2, 6, 2, 6, 1.6], [0, -5, 4, 12, 1, .5], [-2, 7, 1, 9, 4, 3], [-4, 3.2, 9, 5, 2.2, 3.4], [3, -2.5, 9, 6, 2, .25]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .1), new THREE.MeshBasicMaterial({ color: new THREE.Color(c, c * .985, c * .96) })); b.position.set(x, y, z); b.lookAt(0, 0, 0); env.add(b); }
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(env, .03).texture;

  const S = 3 / 1120, sign = new THREE.Group(), mat = new THREE.MeshPhysicalMaterial({ color: now.sign, metalness: now.metal, roughness: now.rough, clearcoat: .25, clearcoatRoughness: .35 });
  for (const [d, depth, z] of [[FIGURE, .13, 0], [EDGE, .13, 0], [PHYSIQUE, .13, 0]]) {
    const g = new THREE.ExtrudeGeometry(toShapes(d), { depth: depth / S, bevelEnabled: true, bevelThickness: 7, bevelSize: 3, bevelSegments: 5, curveSegments: 12 });
    g.translate(-745, -560, -depth / S / 2); g.scale(S, S, S); const m = new THREE.Mesh(g, mat); m.position.z = z; sign.add(m);
  }
  scene.add(sign);
  const key = new THREE.DirectionalLight('#fff6ea', now.key); scene.add(key, key.target);

  let wide = true, bx = 0, by = 0, ss = 1, scroll = 0; const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  function resize() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return; const a = r.width / r.height; wide = a > 1.05;
    renderer.setSize(r.width, r.height, false); camera.aspect = a; camera.fov = wide ? 30 : THREE.MathUtils.clamp(50 - a * 14, 38, 46); camera.updateProjectionMatrix();
    const vh = 2 * Math.tan(camera.fov * Math.PI / 360) * 9, vw = vh * a;
    if (opts.center) { bx = 0; by = 0; ss = .98; U.fd.value.set(-30, -29, 1, 0); }
    else if (wide) { ss = THREE.MathUtils.clamp(vw * .44 / 4, .6, 1.0); bx = vw * .5 - 2.05 * ss - vw * .06; by = -.02; U.fd.value.set(-vw * .2, vw * .16, 1, .12); }
    else { const short = a > .5 && a < .62; ss = Math.min(vw * .78 / 4, vh * (short ? .27 : .3) / 3); bx = 0; by = vh * (short ? .195 : a > .62 ? .17 : .16); U.fd.value.set(-vh * .1, vh * .12, .06, 1); }
  }
  const T = new THREE.Color(), L = new THREE.Vector3();
  function pose(time, intro, still) {
    const g = LOOK[mode()], f = still ? 1 : .07;
    now.hi.lerp(T.set(g.hi), f); now.lo.lerp(T.set(g.lo), f); now.sign.lerp(T.set(g.sign), f);
    for (const k of ['metal', 'rough', 'env', 'key']) now[k] += (g[k] - now[k]) * f;
    const rise = Math.min(1, Math.max(0, intro * 1.25 - .18)); // the sign lifts out of the plaster as the light arrives
    mat.color.copy(now.hi).lerp(now.sign, rise); mat.metalness = now.metal * rise; mat.roughness = now.rough + (1 - rise) * .5; mat.envMapIntensity = now.env;
    ptr.x += (ptr.tx - ptr.x) * .045; ptr.y += (ptr.ty - ptr.y) * .045;
    U.t.value = time; U.amt.value = .35 + .65 * intro;
    L.set(-.62 + ptr.x * .62 - (1 - intro) * .7 + scroll * .5 + Math.sin(time * .16) * .07, .62 - ptr.y * .4 - scroll * .5, .5 + .22 * intro).normalize();
    U.L.value.copy(L); key.position.copy(L).multiplyScalar(8).add(sign.position); key.target.position.copy(sign.position); key.intensity = now.key * (.5 + .5 * intro);
    sign.position.set(bx, by + Math.sin(time * .4) * .012, -.12 + .42 * rise); sign.scale.setScalar(ss); sign.rotation.set(ptr.y * .07 * rise, (-.2 + ptr.x * .2 + Math.sin(time * .27) * .035) * rise, 0);
    U.sg.value.set(bx, by, S * ss, rise);
    camera.position.set(-.35 + ptr.x * .45, .12 - ptr.y * .25, 9 - scroll * 1.1); camera.lookAt(0, -scroll * .4, 0);
    renderer.render(scene, camera);
  }
  resize();
  if (opts.still) { if (opts.wall) sign.visible = false; pose(opts.wall ? 0 : 2, opts.wall ? 0 : 1, true); return { pose, resize }; }

  let raf = 0, t0 = performance.now(), last = 0, time = 0, visible = true, slow = 0;
  const ease = x => 1 - Math.pow(1 - x, 3);
  function frame(n) {
    raf = requestAnimationFrame(frame); const dt = Math.min(.05, (n - (last || n)) / 1000); last = n; time += dt;
    if (dt > .034 && time > 3 && ++slow === 40 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); resize(); }
    pose(time, ease(Math.min(1, (n - t0) / 2600)));
  }
  const run = () => { const on = visible && !document.hidden; if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); } if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };
  new IntersectionObserver(e => { visible = e[0].isIntersecting; run(); }).observe(canvas);
  document.addEventListener('visibilitychange', run); new ResizeObserver(resize).observe(canvas);
  if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  const onScroll = () => { scroll = THREE.MathUtils.clamp(scrollY / Math.max(1, canvas.clientHeight), 0, 1); }; addEventListener('scroll', onScroll, { passive: true }); onScroll();
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; canvas.classList.remove('is-on'); });
  run();
}
