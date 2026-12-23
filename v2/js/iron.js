/* Hero barbell. Hold to lift, let go to drop. Transparent canvas: the headline sits behind it in the page. */
import * as THREE from '../assets/vendor/three.module.min.js';

const R = 1, HALF = 2.1;
function plateGeo() { // bumper plate profile, turned on a lathe
  const h = .16, p = [[.1, -h * .8], [.235, -h * .8], [.24, -h * .72], [.3, -h * .5], [.34, -h * .44], [.72, -h * .44], [.765, -h * .56], [.79, -h * .9], [.82, -h], [.955, -h], [.988, -h * .86], [R, -h * .6]];
  const pts = [...p, ...p.slice().reverse().map(([x, y]) => [x, -y])].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, 96); g.rotateZ(-Math.PI / 2); return g;
}
function faceTexture(room) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.translate(512, 512); x.fillStyle = room.mark; x.textAlign = 'center'; x.textBaseline = 'middle';
  const arc = (txt, r, mid, size, up, track) => { x.font = `900 ${size}px Anybody, sans-serif`; try { x.fontStretch = 'expanded'; x.letterSpacing = '0px'; } catch {} const w = [...txt].map(ch => x.measureText(ch).width + track), tot = w.reduce((a, b) => a + b, 0); let a = mid - (up ? 1 : -1) * tot / 2 / r; [...txt].forEach((ch, i) => { const d = w[i] / 2 / r; a += (up ? 1 : -1) * d; x.save(); x.rotate(a); x.translate(0, up ? -r : r); x.fillText(ch, 0, 0); x.restore(); a += (up ? 1 : -1) * d; }); };
  arc('EDGE PHYSIQUE', 348, 0, 92, true, 10); arc(room.kg + ' KG', 348, 0, 118, false, 12);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function startIron(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.still });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, opts.maxDpr || 2)); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(27, 1, .1, 60);

  const env = new THREE.Scene(); env.background = new THREE.Color('#5c5c5e'); // white studio with black flags, so chrome has something to show
  for (const [x, y, z, w, h, c] of [[-4, 6, 3, 7, 3, 9], [6, 3, 4, 1.6, 6, 7], [-7, 1.5, 4, 1.2, 5, 4], [0, -4, 2, 14, 4, .35], [2, 1, 9, 6, 1.2, 1.6], [-2, 3, -7, 9, 2, 3], [3.2, 2, 8, .5, 7, .02], [-3, 1, 8, .8, 7, .02]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .1), new THREE.MeshBasicMaterial({ color: new THREE.Color(c, c, c) })); b.position.set(x, y, z); b.lookAt(0, 0, 0); env.add(b); }
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(env, .02).texture;

  const rubber = new THREE.MeshPhysicalMaterial({ color: '#f0281e', roughness: .42, metalness: 0, clearcoat: .35, clearcoatRoughness: .4, envMapIntensity: .55 });
  const steel = new THREE.MeshStandardMaterial({ color: '#d9dbde', metalness: 1, roughness: .16, envMapIntensity: 1.1 }), dark = new THREE.MeshStandardMaterial({ color: '#141416', metalness: .6, roughness: .38, envMapIntensity: .8 });
  const face = new THREE.MeshStandardMaterial({ transparent: true, roughness: .5, envMapIntensity: .5, polygonOffset: true, polygonOffsetFactor: -2 });
  let yaw = .84; const bar = new THREE.Group(), g = plateGeo(), plates = [];
  const cyl = (r, len, mat, x, seg = 40) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat); m.rotation.z = Math.PI / 2; m.position.x = x; m.castShadow = true; return m; };
  const shaft = cyl(.052, HALF * 2 - .4, steel, 0); shaft.geometry = new THREE.CylinderGeometry(.052, .052, HALF * 2 - .4, 24, 40); bar.add(shaft);
  const bend = { value: 0 }; shaft.material = steel.clone(); shaft.material.onBeforeCompile = s => { s.uniforms.bend = bend; s.vertexShader = 'uniform float bend;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n float q=position.y/${HALF.toFixed(2)}; transformed.x -= bend*(1.-q*q);`); };
  for (const s of [-1, 1]) {
    const p = new THREE.Group(); const m = new THREE.Mesh(g, rubber); m.castShadow = m.receiveShadow = true; p.add(m);
    for (const f of [-1, 1]) { const d = new THREE.Mesh(new THREE.RingGeometry(.3, .76, 96), face); d.rotation.y = f * Math.PI / 2; d.position.x = f * .078; p.add(d); const hub = cyl(.232, .012, steel, f * .134, 64); hub.castShadow = false; p.add(hub); }
    p.position.x = s * HALF; plates.push(p); bar.add(p);
    bar.add(cyl(.1, .62, steel, s * (HALF + .34)), cyl(.17, .1, steel, s * (HALF - .21), 48), cyl(.165, .16, dark, s * (HALF + .26), 48), cyl(.072, .02, dark, s * (HALF + .655)));
  }
  if (opts.solo) { bar.children.forEach(m => { m.visible = m === plates[1]; }); plates[1].position.x = 0; yaw = .95; }
  const rig = new THREE.Group(); rig.add(bar); scene.add(rig);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .3 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; if (!opts.solo) scene.add(floor);
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sx = sc.getContext('2d'), gr = sx.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.5, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
  const contact = [-1, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .85), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .004; if (!opts.solo) scene.add(m); return m; });
  const key = new THREE.DirectionalLight('#fff', 2.3); key.position.set(-3.2, 7, 4.5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 9; key.shadow.blurSamples = 16; Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); key.shadow.bias = -.0006; key.shadow.normalBias = .02; scene.add(key);

  /* chalk */
  const N = 150, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), dg = new THREE.BufferGeometry(); pos.fill(-9); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const cc = document.createElement('canvas'); cc.width = cc.height = 64; const cx = cc.getContext('2d'), cg = cx.createRadialGradient(32, 32, 0, 32, 32, 31); cg.addColorStop(0, 'rgba(255,255,255,.95)'); cg.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = cg; cx.fillRect(0, 0, 64, 64);
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(cc), size: .13, transparent: true, depthWrite: false, opacity: 0 })); dust.frustumCulled = false; scene.add(dust);

  let wide = true, W = 0, H = 0, room = null; const st = { y: opts.start ?? 0, v: 0, hold: false, bend: 0, bv: 0, shake: 0, spin: 0, sv: 0, age: 9 }; const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  function setRoom(r, hit) { room = r; const c = new THREE.Color(r.color); rubber.color.copy(c); face.map?.dispose(); face.map = faceTexture(r); face.needsUpdate = true; if (hit) st.sv = 5.5; }
  function resize() { const b = canvas.getBoundingClientRect(); if (!b.width) return; W = b.width; H = b.height; const a = W / H; wide = a > 1; renderer.setSize(W, H, false); camera.aspect = a; camera.fov = wide ? 27 : 34; camera.updateProjectionMatrix(); }
  function puff(k) { const a = dg.attributes.position; for (let i = 0; i < N; i++) { const s = i % 2 ? 1 : -1, an = Math.random() * 6.28, sp = (.5 + Math.random() * 2.2) * k; const q = contact[i % 2].position; pos[i * 3] = q.x + Math.cos(an) * .3; pos[i * 3 + 1] = .03; pos[i * 3 + 2] = q.z + Math.sin(an) * .2; vel[i * 3] = Math.cos(an) * sp; vel[i * 3 + 1] = Math.random() * 1.7 * k; vel[i * 3 + 2] = Math.sin(an) * sp; } a.needsUpdate = true; st.age = 0; }
  function step(dt) {
    if (st.hold) { const goal = 1.15, k = Math.max(.18, 1 - st.y / goal); st.v += ((goal - st.y) * 5.2 - st.v * 3.4) * dt * (.55 + k); st.bv += (.09 - st.bend) * 90 * dt; }
    else st.v -= 23 * dt;
    st.y += st.v * dt;
    if (st.y < 0) { st.y = 0; const im = -st.v; if (im > .7) { const p = Math.min(1, im / 8.5); st.v = im * .27; st.bv -= p * 5.2; st.shake = Math.max(st.shake, p); puff(.35 + p * .9); opts.onHit?.(p); } else st.v = 0; }
    st.bv += (-st.bend * 420 - st.bv * 7) * dt; st.bend += st.bv * dt; st.shake *= Math.exp(-dt * 6.5); st.spin += st.sv * dt; st.sv *= Math.exp(-dt * 2.1); st.age += dt;
    if (st.age < 1.6) { const a = dg.attributes.position; for (let i = 0; i < N * 3; i += 3) { pos[i] += vel[i] * dt; pos[i + 1] = Math.max(.02, pos[i + 1] + vel[i + 1] * dt); pos[i + 2] += vel[i + 2] * dt; const d = Math.exp(-dt * 3.4); vel[i] *= d; vel[i + 1] = vel[i + 1] * d - .5 * dt; vel[i + 2] *= d; } a.needsUpdate = true; dust.material.opacity = Math.max(0, .75 * (1 - st.age / 1.6)); }
  }
  function draw(time) {
    ptr.x += (ptr.tx - ptr.x) * .06; ptr.y += (ptr.ty - ptr.y) * .06;
    const y2 = yaw + ptr.x * .1 + (opts.calm ? 0 : Math.sin(time * .35) * .025); rig.rotation.y = -y2; const s = opts.solo ? 1 : opts.scale ?? (wide ? Math.min(1, .5 + W / H * .3) : .66); rig.scale.setScalar(s);
    const ar = W / H; rig.position.set(opts.solo ? 0 : wide ? .52 + Math.min(0, ar - 1.6) * .5 : .2, R * s + st.y, wide ? -.5 : -.4); bend.value = st.bend; bar.rotation.x = st.spin * .25 + .16; bar.rotation.z = Math.sin(time * 1.7) * .006 * (st.y > .05 ? 1 : 0);
    [-1, 1].forEach((k, i) => { const c = contact[i], q = Math.max(0, 1 - st.y * .8); c.position.x = rig.position.x + Math.cos(y2) * HALF * k * s; c.position.z = rig.position.z + Math.sin(y2) * HALF * k * s; c.rotation.z = -y2 + Math.PI / 2; c.material.opacity = .85 * q; c.scale.setScalar(s * (1 + st.y * .5)); });
    const sh = opts.calm ? 0 : st.shake; camera.position.set(Math.sin(time * 71) * .07 * sh, (wide ? 1.55 : 2.0) + Math.sin(time * 93) * .1 * sh - ptr.y * .12, wide ? 9.4 : 9.6); camera.lookAt(0, opts.solo ? 1 : wide ? 1.86 : 1.62, 0);
    if (opts.solo) { rig.position.set(0, 1, 0); camera.position.set(0, 1.1, 4.1); camera.lookAt(0, 1, 0); }
    renderer.render(scene, camera);
  }
  resize(); if (opts.room) setRoom(opts.room);
  if (opts.still) { st.y = opts.still.y ?? 0; draw(0); return { draw, st, setRoom, resize }; }

  let raf = 0, last = 0, time = 0, vis = true, acc = 0, slow = 0;
  function frame(n) { raf = requestAnimationFrame(frame); let dt = Math.min(.05, (n - (last || n)) / 1000); last = n; time += dt; acc += dt; while (acc > 1 / 180) { step(1 / 180); acc -= 1 / 180; } if (dt > .034 && time > 3 && ++slow === 40) { renderer.setPixelRatio(1); renderer.shadowMap.autoUpdate = false; resize(); } opts.onFrame?.(st.y / 1.15, st); draw(time); }
  const run = () => { const on = vis && !document.hidden; if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); } if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (!vis) st.hold = false; run(); }).observe(canvas); document.addEventListener('visibilitychange', run); new ResizeObserver(resize).observe(canvas);
  if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; });
  run();
  return { setRoom, lift() { st.hold = true; }, drop() { st.hold = false; }, fall(h = 5) { st.y = h; st.v = 0; }, kick(p = .5) { st.shake = Math.max(st.shake, p); st.sv += 3; }, get y() { return st.y / 1.15; } };
}
