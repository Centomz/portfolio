// The X-ray body explorer. Needs three.js r128 + UnrealBloomPass, js/ppg-data.js and js/site.js.
{
const $ = id => document.getElementById(id);
const SIG = [
  { id: 'ppg', name: 'PPG', where: 'Fingertip', color: '#ff4d5e', live: true, groups: ['hand_arteries', 'arteries'], dist: .55, side: -.28 },
  { id: 'emg', name: 'EMG', where: 'Forearm', color: '#ffb020', groups: ['forearm_muscles'], dist: .75, side: -.28, spin: .25,
    title: 'Muscle signals that move a gripper', text: 'Surface electrodes over the forearm flexors pick up the electrical activity of the muscles that close the hand.', next: 'An EMG front end I build and understand end to end, driving a servo gripper.' },
  { id: 'ecg', name: 'ECG', where: 'Heart', color: '#22d3ee', groups: ['heart'], dist: .7, side: 0,
    title: "The heart's electrical beat", text: 'The ECG records the electrical wave that triggers each contraction, the same beat my PPG sees a fraction of a second later at the fingertip.', next: 'A chest ECG recorded with my PPG, to time the pulse wave and validate heart rate against a real reference.' },
  { id: 'eeg', name: 'EEG / BCI', where: 'Brain', color: '#a78bfa', groups: ['brain'], dist: .65, side: 0,
    title: 'Toward a brain-computer interface', text: 'EEG listens to the summed activity of millions of cortical neurons through the scalp. It is the step from peripheral signals to the nervous system.', next: 'EEG acquisition and decoding, the path toward BCIs and neurosurgery.' },
];

// ---- panel and signal list (these work with or without 3D) ----
document.documentElement.style.setProperty('--beat', (60 / PPG.bpm).toFixed(3) + 's');
$('stats').innerHTML = PPG.stats.map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
$('steps').innerHTML = PPG.steps.map(([b, s]) => `<li><b>${esc(b)}.</b> ${esc(s)}</li>`).join('');
$('issue').textContent = PPG.issue;
$('path').innerHTML = SIG.map((s, i) => `${i ? '<em aria-hidden="true">→</em>' : ''}<button data-i="${i}" aria-pressed="false" style="--c:${s.color}">${esc(s.name)} · ${s.live ? esc(s.where.toLowerCase()) : 'next'}</button>`).join('');
let focus = null, opener = null;
function pick(s, fromHash) {
  focus = s; document.body.classList.add('focus');
  document.documentElement.style.setProperty('--c', s.color);
  const p = $('panel'); p.classList.add('open'); p.classList.toggle('locked', !s.live); p.setAttribute('aria-hidden', 'false');
  if (!s.live) { $('lTag').textContent = `${s.name} · ${s.where} · next`; $('lTitle').textContent = s.title; $('lText').textContent = s.text; $('lNext').textContent = s.next; }
  document.querySelectorAll('.path button').forEach(b => b.setAttribute('aria-pressed', SIG[+b.dataset.i] === s));
  if (!fromHash && location.hash !== '#' + s.id) history.replaceState(null, '', '#' + s.id);
  opener = document.activeElement; $('close').focus({ preventScroll: true });
}
function unpick() {
  focus = null; document.body.classList.remove('focus'); $('panel').classList.remove('open'); $('panel').setAttribute('aria-hidden', 'true');
  document.querySelectorAll('.path button').forEach(b => b.setAttribute('aria-pressed', 'false'));
  if (location.hash) history.replaceState(null, '', location.pathname);
  if (opener && opener.focus) opener.focus({ preventScroll: true });
}
$('close').addEventListener('click', unpick);
addEventListener('keydown', e => { if (e.key === 'Escape' && focus) unpick(); });
document.querySelectorAll('.path button').forEach(b => b.addEventListener('click', () => pick(SIG[+b.dataset.i])));
const fromHash = () => { const s = SIG.find(x => '#' + x.id === location.hash); if (s) pick(s, true); };
addEventListener('hashchange', fromHash);
waveMonitor($('wave'), '#ff4d5e');

// ---- 3D ----
function webgl() { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && c.getContext('webgl')); } catch (e) { return false; } }
if (!webgl() || !window.THREE || !THREE.EffectComposer || !('DecompressionStream' in window)) {
  document.body.classList.add('no3d'); fromHash();
} else start();

function start() {
  const stage = $('stage');
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio)); stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#05070a');
  const camera = new THREE.PerspectiveCamera(30, 1, .05, 50);
  const root = new THREE.Group(); scene.add(root);
  const composer = new THREE.EffectComposer(renderer);
  composer.addPass(new THREE.RenderPass(scene, camera));
  const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(1, 1), .7, .5, .16); composer.addPass(bloom);

  const U = { t: { value: 0 }, period: { value: 60 / PPG.bpm }, heart: { value: new THREE.Vector3(.02, 1.31, .03) }, scanY: { value: -1 } };
  const VS = 'varying vec3 n;varying vec3 v;varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;vec4 p=viewMatrix*w;n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}';
  const skinU = { ...U, a: { value: 1 }, col: { value: new THREE.Color('#8fb8ff') } };
  const skinMat = new THREE.ShaderMaterial({ uniforms: skinU, vertexShader: VS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    fragmentShader: 'uniform vec3 col;uniform float a;uniform float scanY;varying vec3 n;varying vec3 v;varying vec3 wp;void main(){float f=pow(1.-abs(dot(n,v)),2.2);float s=exp(-pow((wp.y-scanY)/.012,2.));float g=f*.6+.02+s*(.08+f*.6);gl_FragColor=vec4(col*g*a,1.);}' });
  // mode 0 plain, 1 arterial pulse wave, 2 heartbeat, 3 muscle flicker, 4 cortical waves
  const innerMat = (color, mode, base) => new THREE.ShaderMaterial({
    uniforms: { ...U, col: { value: new THREE.Color(color) }, base: { value: base }, glow: { value: 0 }, mode: { value: mode } },
    vertexShader: VS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    fragmentShader: `uniform vec3 col;uniform float base;uniform float glow;uniform float mode;uniform float t;uniform float period;uniform vec3 heart;varying vec3 n;varying vec3 v;varying vec3 wp;
    void main(){float d=abs(dot(n,v));float f=pow(1.-d,1.6);float lit=.35+.65*d;float k=0.;
    if(mode==1.){float ph=fract(t/period)*1.5;k=exp(-pow((distance(wp,heart)-ph)/.045,2.));}
    if(mode==2.){k=pow(max(0.,sin(t*3.14159/period)),14.);}
    if(mode==3.){k=.5+.5*sin(wp.y*90.+t*13.)*sin(t*5.3+wp.x*40.);k*=k;}
    if(mode==4.){k=.5+.5*sin(length(wp.xz)*120.-t*5.+wp.y*60.);k=pow(k,3.);}
    float g=base*(f*.9+.12*lit)*(1.+k*.6)+glow*((.08+.85*f)*lit+k*.6);gl_FragColor=vec4(col*g,1.);}` });
  const BASE = { skeleton: .12, arteries: .2, hand_arteries: .2, forearm_muscles: .1, heart: .2, brain: .07 };
  const GMAX = { hand_arteries: 1.3, arteries: .12, forearm_muscles: .5, heart: .7, brain: .07, skeleton: 0 };
  const M = {
    skeleton: innerMat('#9fb0c8', 0, BASE.skeleton), arteries: innerMat('#ff4d5e', 1, BASE.arteries), hand_arteries: innerMat('#ff4d5e', 1, BASE.hand_arteries),
    forearm_muscles: innerMat('#ffb020', 3, BASE.forearm_muscles), heart: innerMat('#22d3ee', 2, BASE.heart), brain: innerMat('#a78bfa', 4, BASE.brain),
  };
  const ORDER = ['skeleton', 'brain', 'heart', 'forearm_muscles', 'arteries', 'hand_arteries', 'skin'];

  // anatomy.bin.gz = gzip([u32 manifest length][manifest JSON][mesh data])
  async function load() {
    const r = await fetch('assets/anatomy.bin.gz');
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const total = +r.headers.get('content-length') || 1864794;
    let got = 0;
    const counted = r.body.pipeThrough(new TransformStream({ transform(chunk, ctl) { got += chunk.length; const p = Math.min(99, Math.round(got / total * 100)); $('pct').textContent = p; $('bar').style.width = p + '%'; ctl.enqueue(chunk); } }));
    const buf = await new Response(counted.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const len = new DataView(buf).getUint32(0, true);
    const man = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len)));
    return { man, data: buf.slice(4 + len) };
  }
  const BOX = {};
  function mesh({ man, data }, g, mat) {
    const m = man.groups[g], lo = man.lo, hi = man.hi;
    const q = new Uint16Array(data, m.pos, m.v * 3), pos = new Float32Array(m.v * 3);
    for (let i = 0; i < pos.length; i++) { const a = i % 3; pos[i] = lo[a] + q[i] / 65535 * (hi[a] - lo[a]); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(new THREE.BufferAttribute(m.u32 ? new Uint32Array(data, m.idx, m.i) : new Uint16Array(data, m.idx, m.i), 1));
    geo.computeVertexNormals(); geo.computeBoundingBox(); BOX[g] = geo.boundingBox;
    const me = new THREE.Mesh(geo, mat); me.renderOrder = ORDER.indexOf(g); root.add(me); return geo;
  }

  // hotspot buttons that follow 3D anchor points
  function hotspots() {
    const layer = $('hs');
    const els = SIG.map(s => {
      const b = document.createElement('button');
      b.className = 'hs' + (s.live ? ' live' : ' locked'); b.style.setProperty('--c', s.color);
      b.setAttribute('aria-label', s.name + ', ' + s.where + (s.live ? '' : ', coming next'));
      b.innerHTML = '<i></i><span><b>' + esc(s.name) + '</b> ' + esc(s.where) + (s.live ? '' : ' · next') + '</span>';
      b.addEventListener('click', () => pick(s)); layer.appendChild(b); return b;
    });
    const v = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
    return () => {
      const W = layer.clientWidth, H = layer.clientHeight;
      SIG.forEach((s, i) => {
        v.copy(s.anchor); root.localToWorld(v);
        n.set(s.anchor.x, 0, s.anchor.z).applyQuaternion(root.quaternion).normalize();
        c.copy(camera.position).sub(v).setY(0).normalize();
        const front = s.id === 'eeg' ? 1 : n.dot(c);
        v.project(camera);
        els[i].style.transform = `translate(${(v.x * .5 + .5) * W}px,${(-v.y * .5 + .5) * H}px)`;
        els[i].style.opacity = front < -.15 ? .25 : 1;
      });
    };
  }

  let place = () => {}, ready = false, drag = null, spin = .3;
  const home = { pos: new THREE.Vector3(0, .95, 4.2), look: new THREE.Vector3(0, .88, 0) };
  camera.position.copy(home.pos); const look = home.look.clone();

  load().then(d => {
    ORDER.forEach(g => mesh(d, g, g === 'skin' ? skinMat : M[g]));
    const hp = root.children[ORDER.indexOf('hand_arteries')].geometry.attributes.position;
    let tip = 0; for (let i = 0; i < hp.count; i++) if (hp.getY(i) < hp.getY(tip)) tip = i;
    const C = g => BOX[g].getCenter(new THREE.Vector3());
    SIG[0].anchor = new THREE.Vector3(hp.getX(tip), hp.getY(tip) + .01, hp.getZ(tip) + .02);
    SIG[0].target = SIG[0].anchor.clone().setY(SIG[0].anchor.y + .09);
    const fm = C('forearm_muscles'); SIG[1].anchor = new THREE.Vector3(fm.x - .01, fm.y + .02, BOX.forearm_muscles.max.z); SIG[1].target = SIG[1].anchor;
    const hc = C('heart'); SIG[2].anchor = new THREE.Vector3(hc.x, hc.y, BOX.heart.max.z + .02); SIG[2].target = SIG[2].anchor; U.heart.value.copy(hc);
    const bc = C('brain'); SIG[3].anchor = new THREE.Vector3(bc.x, BOX.brain.max.y - .02, bc.z + .06); SIG[3].target = SIG[3].anchor.clone().setY(SIG[3].anchor.y - .05);
    place = hotspots(); ready = true;
    $('load').style.opacity = 0; $('hs').classList.add('on'); fromHash();
  }).catch(e => { console.error(e); document.body.classList.add('no3d'); fromHash(); });

  renderer.domElement.addEventListener('pointerdown', e => { drag = { x: e.clientX, r: spin }; });
  addEventListener('pointermove', e => { if (drag) spin = drag.r + (e.clientX - drag.x) * .008; });
  addEventListener('pointerup', () => drag = null);
  function size() {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h); composer.setSize(w, h); bloom.setSize(w, h);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const narrow = w / h < .8; home.pos.z = narrow ? 5.6 : 4.2; home.look.y = narrow ? .78 : .88;
  }
  addEventListener('resize', size); size();

  const tp = new THREE.Vector3(), tl = new THREE.Vector3(), t0 = performance.now();
  const ease = (u, to, k) => u.value += (to - u.value) * k;
  let visible = true; document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) requestAnimationFrame(tick); });
  function tick(now) {
    if (!visible) return;
    const t = (now - t0) / 1000, still = reduce.matches, k = still ? 1 : .05;
    U.t.value = still ? .2 : t;
    if (focus) spin += ((focus.spin || 0) - spin) * .05; else if (!drag && !still) spin += .0018;
    root.rotation.y = spin;
    U.scanY.value = still || focus ? -1 : 1.72 * (((t * .14) % 1.4) - .2);
    if (focus && ready) {
      const f = focus.target.clone(); root.localToWorld(f);
      const wide = innerWidth > 720, d = focus.dist;
      tp.set(f.x + focus.side * d, f.y + .08 + (wide ? 0 : -.18), f.z + d);
      tl.set(f.x + (wide ? d * .32 : 0), f.y + (wide ? 0 : -.2), f.z);
    } else { tp.copy(home.pos); tl.copy(home.look); }
    camera.position.lerp(tp, k); look.lerp(tl, k); camera.lookAt(look);
    ease(skinU.a, focus ? .3 : 1, k);
    for (const g in M) {
      const on = focus && focus.groups.includes(g);
      ease(M[g].uniforms.glow, on ? GMAX[g] : 0, k);
      ease(M[g].uniforms.base, BASE[g] * (focus && !on ? .35 : 1), k);
    }
    composer.render(); place();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
}
