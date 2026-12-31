import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { create } from 'zustand';
import C from './config';
import { SPOTS, BLOCKS, WHEEL, wheelAngle, M, Island, Room, Yacht, Cart, Moon } from './world';
import './game.css';

const use = create(() => ({ mode: 'intro', near: null, step: 0, top: false, vol: .5, play: true }));
const set = use.setState, pos = new THREE.Vector3(0, 0, 32), keys = {}, joy = { x: 0, y: 0 }, cam = { yaw: 0, pitch: .38 };
let ac, gain, song, timer, rideStart = null;
const STEPS = ['hug', 'cinema', 'swing', 'gallery', 'ferris', 'dance', 'ride'];
function beep(f, d = .25, v = .2, type = 'sine') { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); o.connect(g).connect(gain); o.start(); o.stop(ac.currentTime + d) }
function audio() {
  if (ac) return; ac = new (window.AudioContext || window.webkitAudioContext)(); gain = ac.createGain(); gain.gain.value = .5; gain.connect(ac.destination);
  if (C.music) { song = new Audio(C.music); song.loop = true; song.volume = .5; song.play() } else { let i = 0; const n = [262, 330, 392, 494, 440, 392, 330, 294]; timer = setInterval(() => { const { mode, play } = use.getState(); if (!play) return; const q = [523, 659, 784, 659, 880, 784, 659, 587]; mode === 'cinema' ? beep(q[i++ % 8], .5, .16, 'triangle') : beep(n[i++ % 8], .9, .08); if (mode === 'end' && i % 2) beep(70 + Math.random() * 120, .6, .3, 'triangle') }, 480) }
}
const act = id => { beep(660); beep(990, .4); if (id === 'gallery') { cam.yaw = 0 } if (id === 'ride') rideStart = null; set({ mode: id, near: null }) };
const leave = () => {
  const m = use.getState().mode; if (m === 'walk') return; if (STEPS[use.getState().step] === m) set(s => ({ step: s.step + 1 })); if (m === 'letter') return set({ mode: 'yacht' });
  if (['yacht', 'launch', 'end'].includes(m)) pos.set(0, 0, -13); set({ mode: 'walk' })
};
const launch = () => { set({ mode: 'launch' });[0, 300, 700, 1100, 1600].forEach(t => setTimeout(() => beep(90 + Math.random() * 80, .8, .4, 'triangle'), t)); setTimeout(() => use.getState().mode === 'launch' && set({ mode: 'end' }), 3000) };

const Person = React.forwardRef(({ girl }, ref) => <group ref={ref}>
  {[-.18, .18].map(x => <group key={x} name="leg" position={[x, .7, 0]}><M p={[0, -.35, 0]} s={[.24, .7, .26]} c={girl ? '#f2c3ae' : '#1c1a2a'} /><M p={[0, -.65, .08]} s={[.3, .16, .42]} c="#fff" /></group>)}
  {girl ? <M geo="cone" p={[0, 1.1, 0]} s={[1, 1.1, .8]} c="#f7e8f4" /> : <M geo="cyl" p={[0, 1.1, 0]} s={[.75, .9, .55]} c="#c9b4d6" />}
  {[-.45, .45].map(x => <M key={x} p={[x, 1.15, 0]} r={[0, 0, x * .5]} s={[.18, .7, .2]} c={girl ? '#f2c3ae' : '#c9b4d6'} />)}
  <M geo="s" p={[0, 1.95, 0]} s={[.85, .85, .82]} c="#f2c3ae" /><M geo="s" p={[0, 2.12, -.09]} s={[.98, .75, .95]} c="#24161c" />
  {girl && <><M p={[0, 1.6, -.3]} s={[.75, 1.1, .25]} c="#24161c" /><M geo="ball" p={[.3, 2.45, 0]} s={[.3, .2, .2]} c="#ff8fbc" /></>}
  {[-.17, .17].map(x => <M key={x} geo="s" p={[x, 1.96, .4]} s={[.09, .12, .06]} c="#140d12" />)}</group>);

function place(g, x, y, z, ry, swing = 0, sit = false) { g.position.set(x, y, z); g.rotation.set(0, ry, 0); g.children.forEach(c => { if (c.name === 'leg') c.rotation.x = sit ? -1.45 : c.position.x > 0 ? swing : -swing }) }
function free(x, z) { const onIsland = Math.hypot(x, z) < 22, onBridge = Math.abs(x) < 1.3 && z >= 20 && z < 34.5; return (onIsland || onBridge) && !BLOCKS.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) }

function Game() {
  const cart = useRef(), mark = useRef(), him = useRef(), her = useRef(), swing = useRef(), face = useRef(Math.PI), jump = useRef({ y: 0, v: 0 }), look = useRef(new THREE.Vector3(0, 2, 26));
  const room = useRef(new THREE.Vector3(100, 0, 5));
  useFrame(({ camera, clock }, dt) => {
    dt = Math.min(dt, .05); const t = clock.elapsedTime, { mode } = use.getState(); const fov = Math.min(78, Math.max(50, 50 / Math.pow(camera.aspect, .6))); if (Math.abs(camera.fov - fov) > .1) { camera.fov = fov; camera.updateProjectionMatrix() } const a = him.current, b = her.current;
    const walking = mode === 'walk' || mode === 'gallery'; let moving = 0; const P = mode === 'gallery' ? room.current : pos;
    if (walking) {
      const ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x, iz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + joy.y, l = Math.hypot(ix, iz);
      if (l > .15) {
        const k = Math.min(1, l) * 7 * dt / l, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), dx = (ix * c + iz * s) * k, dz = (iz * c - ix * s) * k;
        const ok = (x, z) => mode === 'gallery' ? Math.hypot(x - 100, z) < 8 : free(x, z); if (ok(P.x + dx, P.z)) P.x += dx; if (ok(P.x, P.z + dz)) P.z += dz; face.current = Math.atan2(dx, dz); moving = 1
      }
    }
    const j = jump.current; if (keys.Space && j.y === 0 && walking) j.v = 6; j.v -= 18 * dt; j.y = Math.max(0, j.y + j.v * dt); if (!j.y) j.v = 0;
    const f = face.current, sx = Math.cos(f) * .55, sz = -Math.sin(f) * .55, step = moving * Math.sin(t * 10) * .6, y = j.y + moving * Math.abs(Math.sin(t * 10)) * .08;
    place(a, P.x - sx, y, P.z - sz, f, step); place(b, P.x + sx, y, P.z + sz, f, -step);
    swing.current.rotation.x = Math.sin(t * 1.5) * (mode === 'swing' ? .3 : .06);
    let eye, at; const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const next = SPOTS[STEPS[use.getState().step]]; mark.current.visible = mode === 'walk' && !!next; if (next) mark.current.position.set(next.p[0], 4 + Math.sin(t * 3) * .3, next.p[1]);
    cart.current.visible = mode === 'ride' || (mode === 'walk' && STEPS[use.getState().step] === 'ride'); cart.current.position.set(0, 0, -3); cart.current.rotation.y = 0;
    const top = mode === 'ferris' && Math.sin(wheelAngle(t)) > .85; if (top !== use.getState().top) set({ top });
    if (mode === 'ride') {
      rideStart ??= t; const u = (t - rideStart) / 22, q = u * Math.PI * 2, x = Math.sin(q) * 20.8, z = Math.cos(q) * 20.8, h = q + Math.PI / 2;
      cart.current.position.set(x, 0, z); cart.current.rotation.y = h; const ox = Math.cos(h) * .5, oz = -Math.sin(h) * .5; place(a, x - ox, .35, z - oz, h, 0, true); place(b, x + ox, .35, z + oz, h, 0, true);
      eye = V(x * 1.4 - Math.sin(h) * 5, 7, z * 1.4 - Math.cos(h) * 5); at = V(x, 1.5, z); if (u >= 1) { pos.set(0, 0, -3); set({ mode: 'yacht', step: STEPS.length }) }
    }
    else if (mode === 'hug') { place(a, -.3, 0, 9, Math.PI / 2); place(b, .3, 0, 9, -Math.PI / 2); eye = V(Math.sin(t * .25) * 8, 4, 9 + Math.cos(t * .25) * 8); at = V(0, 1.3, 9) }
    else if (mode === 'cinema') { place(a, -13.6, 0, 7, Math.PI); place(b, -12.4, 0, 7, Math.PI); eye = V(-13, 3.2, 10); at = V(-13, 3, 1) }
    else if (mode === 'swing') { const q = swing.current.rotation.x, yy = 4.3 - Math.cos(q) * 3.2 - .55, zz = 6 - Math.sin(q) * 3.2; place(b, 13.1, yy, zz - .15, 0, 0, true); place(a, 11.55, yy + 1.05, zz + .3, 0); a.rotation.z = -Math.PI / 2; a.scale.setScalar(.8); b.scale.setScalar(1); eye = V(13.2, 3.2, 12.5); at = V(12.2, 1.5, 6) }
    else if (mode === 'dance') { const q = t * 1.4, hop = Math.abs(Math.sin(t * 5)) * .2;[a, b].forEach((g, i) => { const n = q + i * Math.PI; place(g, 10 + Math.sin(n) * .8, .15 + hop, -5 + Math.cos(n) * .8, n + Math.PI, Math.sin(t * 5) * .4) }); eye = V(13, 5, 5); at = V(10, 2, -6) }
    else if (mode === 'ferris') { const q = wheelAngle(t), x = WHEEL.c[0] + Math.cos(q) * WHEEL.r, yy = WHEEL.c[1] + Math.sin(q) * WHEEL.r - 1.33, z = WHEEL.c[2] + .9; place(a, x - .4, yy, z, 0, 0, true); place(b, x + .4, yy, z, 0, 0, true);[a, b].forEach(g => g.scale.setScalar(.65)); eye = V(x + 2, yy + 2.5, z + 8); at = V(x - 1, yy + 2.5, z - 6) }
    else if (['yacht', 'launch', 'end'].includes(mode)) { place(a, -8, .4, 48, Math.PI); place(b, -6.9, .4, 48, Math.PI); eye = V(-5, mode === 'end' ? 12 : 8, 66); at = V(0, mode === 'yacht' ? 4 : 11, 0) }
    else if (mode === 'intro') { eye = V(Math.sin(t * .1) * 8, 11, 48); at = V(0, 3, 0) }
    else { const d = mode === 'gallery' ? 7 : 11; eye = V(P.x + Math.sin(cam.yaw) * d * Math.cos(cam.pitch), 1.5 + d * Math.sin(cam.pitch), P.z + Math.cos(cam.yaw) * d * Math.cos(cam.pitch)); at = V(P.x, 2, P.z) }
    if (mode !== 'ferris' && mode !== 'swing') { a.scale.setScalar(1); b.scale.setScalar(1) }
    const k = 1 - Math.exp(-dt * 3); if (camera.position.distanceTo(eye) > 60) { camera.position.copy(eye); look.current.copy(at) } camera.position.lerp(eye, k); look.current.lerp(at, k); camera.lookAt(look.current);
    if (mode === 'walk') { const n = Object.keys(SPOTS).find(id => Math.hypot(pos.x - SPOTS[id].p[0], pos.z - SPOTS[id].p[1]) < SPOTS[id].r) || null; if (n !== use.getState().near) set({ near: n }) }
  });
  return <><Island swingRef={swing} /><Room /><Yacht /><Cart ref={cart} /><group ref={mark}><M geo="cone" r={[Math.PI, 0, 0]} s={[1, 1.4, 1]} c="#ffd36b" g={1.8} /></group><Person ref={him} /><Person ref={her} girl /></>
}

function Fireworks({ big }) {
  const r = useRef(); const data = useMemo(() => Array.from({ length: 7 }, (_, k) => ({ d: Array.from({ length: 120 }, () => new THREE.Vector3().randomDirection()), c: ['#ff7ac3', '#ffd36b', '#7df3ff', '#b79bff'][k % 4], p: [(k - 3) * 9, 14 + (k * 7) % 11, -15 - (k % 3) * 8], o: k * .43 })), []);
  useFrame(({ clock }) => r.current.children.forEach((pts, i) => { const f = data[i], u = ((clock.elapsedTime + f.o) % 3) / 3, a = pts.geometry.attributes.position; f.d.forEach((v, j) => a.setXYZ(j, v.x * u * 9, v.y * u * 9 - u * u * 4, v.z * u * 9)); a.needsUpdate = true; pts.material.opacity = 1 - u }));
  return <group ref={r} scale={big ? 1.15 : 1}>{data.map((f, i) => <points key={i} position={f.p} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" count={120} array={new Float32Array(360)} itemSize={3} /></bufferGeometry><pointsMaterial color={f.c} size={.45} transparent toneMapped={false} depthWrite={false} /></points>)}</group>
}

function Scene() {
  const mode = use(s => s.mode); const show = ['launch', 'end', 'ferris', 'letter'].includes(mode);
  return <><color attach="background" args={['#1b1250']} /><fog attach="fog" args={['#2a1a66', 45, 140]} />
    <hemisphereLight args={['#8d8cff', '#ff8fb0', 1]} /><directionalLight position={[12, 25, 15]} intensity={1.3} color="#c9d4ff" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.04} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
    {[[0, 4, 9, '#ff77b7'], [-13, 4, 5, '#ffb366'], [10, 4, -4, '#9a6bff'], [0, 4, -16, '#ffd58a']].map(([x, y, z, c]) => <pointLight key={x + c} position={[x, y, z]} color={c} intensity={35} />)}
    <Stars radius={120} count={2500} factor={4} fade /><Moon /><Sparkles count={120} scale={[44, 7, 44]} position={[0, 4, 0]} size={4} color="#ffd9a0" />
    <Game />{show && <Fireworks big={mode === 'end'} />}
    <EffectComposer><Bloom mipmapBlur intensity={.9} luminanceThreshold={.9} /><Vignette darkness={.55} /></EffectComposer></>
}

function Stick() {
  const move = e => { const r = e.currentTarget.getBoundingClientRect(); joy.x = Math.max(-1, Math.min(1, (e.clientX - r.x - 60) / 45)); joy.y = Math.max(-1, Math.min(1, (e.clientY - r.y - 60) / 45)) }; const stop = () => { joy.x = joy.y = 0 };
  return <div className="stick" onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); move(e) }} onPointerMove={e => e.buttons && move(e)} onPointerUp={stop} onPointerCancel={stop}><i /></div>
}
function Letter() {
  const [n, setN] = useState(0); useEffect(() => { const i = setInterval(() => setN(v => v + 1), 35); return () => clearInterval(i) }, []);
  return <div className="shade"><div className="letter"><button className="x" aria-label="Close" onClick={leave}>×</button><b>♥</b><p>{C.letter.slice(0, n)}</p><button className="pill" onClick={leave}>Continue</button></div></div>
}

function UI() {
  const { mode, near, vol, play, step, top } = use(); const [popup, setPopup] = useState(false);
  useEffect(() => { if (gain) gain.gain.value = play ? vol : 0; if (song) { song.volume = vol; play ? song.play() : song.pause() } }, [vol, play]);
  useEffect(() => { setPopup(false); if (mode !== 'end') return; const i = setTimeout(() => setPopup(true), 5000); return () => clearTimeout(i) }, [mode]);
  if (mode === 'intro') return <div className="intro">{C.startPhoto&&<img src={C.startPhoto} alt="Us"/>}<h1>{C.intro}</h1><button className="pill" onClick={() => { audio(); set({ mode: 'walk' }) }}>Step onto our island</button></div>;
  const note = top ? 'Look, the moon is shining just for us 🌙' : SPOTS[mode]?.note;
  return <><div className="sound"><button aria-label="Play or pause music" onClick={() => set({ play: !play })}>{play ? '❚❚' : '▶'}</button><input aria-label="Volume" type="range" min="0" max="1" step=".05" value={vol} onChange={e => set({ vol: +e.target.value })} /></div>
    {note && <div className="note">{note}</div>}
    {mode === 'walk' && STEPS[step] && <div className="note">Next: {SPOTS[STEPS[step]].label}. Follow the golden arrow.</div>}
    {(mode === 'walk' || mode === 'gallery') && <Stick />}
    <div className="bottom">{mode === 'walk' && near && <button className="pill" onClick={() => act(near)}>{SPOTS[near].label}</button>}
      {mode !== 'walk' && !['letter', 'yacht', 'launch', 'end'].includes(mode) && <button className="pill dark" onClick={leave}>{mode === 'swing' ? 'Exit Swing' : mode === 'ferris' ? 'Exit ride' : 'Back to island'}</button>}</div>
    {mode === 'walk' && !near && <p className="hint">Move with WASD, arrows or the joystick. Drag to look. Press E to interact.</p>}
    {mode === 'letter' && <Letter />}
    {mode === 'yacht' && <div className="note panel"><h2>Ready to light up our {C.year}?</h2><button className="pill" onClick={launch}>Launch Fireworks</button></div>}
    {mode === 'launch' && <div className="note panel">A little spark. A sky full of love.</div>}
    {mode === 'end' && <><div className="final"><h2>HAPPY<br />NEW YEAR</h2><em>{C.her} ♥</em></div>{Array.from({ length: 60 }, (_, i) => <span key={i} className="confetti" style={{ left: (i * 37) % 100 + '%', background: `hsl(${i * 47},90%,65%)`, animationDelay: -(i % 20) / 4 + 's' }} />)}
      {popup && <div className="shade"><div className="letter"><button className="x" aria-label="Close" onClick={() => setPopup(false)}>×</button><b>♥</b><p>{C.popup}</p><button className="pill" onClick={launch}>Replay celebration</button></div></div>}
      <div className="bottom"><button className="pill dark" onClick={leave}>Back to island</button></div></>}</>
}

function App() {
  const drag = useRef();
  useEffect(() => {
    const down = e => { keys[e.code] = true; const { near, mode } = use.getState(); if (e.code === 'KeyE' && mode === 'walk' && near) act(near); if (e.code === 'Escape') leave(); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault() }, up = e => keys[e.code] = false, clear = () => Object.keys(keys).forEach(k => keys[k] = false);
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', clear); return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', clear); clearInterval(timer) }
  }, []);
  if (!document.createElement('canvas').getContext('webgl2')) return <p className="intro">Your browser can’t show 3D graphics. Please open this in a recent Chrome or Safari.</p>;
  return <><div className="view" onPointerDown={e => { drag.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId) }} onPointerUp={() => drag.current = null} onPointerCancel={() => drag.current = null}
    onPointerMove={e => { if (!drag.current) return; cam.yaw -= (e.clientX - drag.current[0]) * .006; cam.pitch = Math.max(.12, Math.min(1, cam.pitch + (e.clientY - drag.current[1]) * .004)); drag.current = [e.clientX, e.clientY] }}>
    <Canvas shadows dpr={[1, 1.5]} camera={{ fov: 50, position: [0, 11, 48] }}><Scene /></Canvas></div><UI /></>
}
createRoot(document.getElementById('root')).render(<App />);
