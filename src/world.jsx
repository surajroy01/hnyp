import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import C from './config';

export const SPOTS = {
  hug: { p: [0, 9], label: 'Hug in the heart', note: 'Just you, me, and this moment. ❤️', r: 3 },
  cinema: { p: [-13, 5], label: 'Play our music ♫', note: 'Our song is playing 🎵', r: 4 },
  swing: { p: [12, 7], label: 'Sit on the jhula', r: 3 },
  gallery: { p: [-11, -9], label: 'Enter Love Gallery', note: 'Our Gallery', r: 3.5 },
  dance: { p: [10, -5], label: 'Dance together', note: 'The dance floor is all yours tonight.', r: 4 },
  ferris: { p: [15, -11], label: 'Ride the big jhula', r: 3.5 },
  ride: { p: [0, -3], label: 'Take the island ride', note: 'One last ride around our island.', r: 2.5 },
  letter: { p: [0, -15], label: 'Read the Letter 💗', r: 4 }
};
export const BLOCKS = [[-13, 1, 3], [-11, -13, 3.6], [0, -19, 3.4], [17, -14, 2], [-3.6, 21, .6], [3.6, 21, .6]];
export const WHEEL = { c: [18, 8.5, -15], r: 6.5 };
export const wheelAngle = t => t * .35 - Math.PI / 2;

export const M = ({ p, s = [1, 1, 1], c, g, r, geo = 'box', op }) => <mesh position={p} rotation={r} scale={s} castShadow={!g} receiveShadow>
  {geo === 'box' ? <boxGeometry /> : geo === 'ball' ? <icosahedronGeometry args={[.5, 1]} /> : geo === 'cyl' ? <cylinderGeometry args={[.5, .5, 1, 12]} /> : geo === 'cone' ? <coneGeometry args={[.5, 1, 8]} /> : <sphereGeometry args={[.5, 16, 12]} />}
  {g ? <meshBasicMaterial color={new THREE.Color(c).multiplyScalar(g)} toneMapped={false} transparent={!!op} opacity={op || 1} /> : <meshStandardMaterial color={c} roughness={.75} flatShading={geo === 'ball'} />}</mesh>;

function tex(draw, w = 512, h = 256) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }
export function Sign({ text, p, w = 6, color = '#fff', bg, size = 80 }) {
  const t = useMemo(() => tex((x, W, H) => {
    if (bg) { x.fillStyle = bg; x.roundRect(4, 4, W - 8, H - 8, 60); x.fill() }
    x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = color; x.shadowBlur = bg ? 0 : 18;
    const L = text.split('\n'); L.forEach((l, i) => { x.font = `600 ${size}px Georgia,serif`; x.fillText(l, W / 2, H / 2 + (i - (L.length - 1) / 2) * size * 1.15, W - 30) })
  }), [text]);
  return <mesh position={p}><planeGeometry args={[w, w / 2]} /><meshBasicMaterial map={t} transparent toneMapped={false} /></mesh>
}

export function usePhoto(i,list=C.photos){return useMemo(()=>{if(list[i]){const t=new THREE.TextureLoader().load(list[i]); t.colorSpace = THREE.SRGBColorSpace; return t }
    return tex((x, w, h) => {
      const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, `hsl(${320 + i * 25},70%,65%)`); g.addColorStop(1, `hsl(${250 + i * 20},60%,35%)`); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '120px serif'; x.fillText('♥', w / 2, h / 2); x.font = '36px Georgia'; x.fillText(`Our photo ${i + 1}`, w / 2, h - 80)
    }, 400, 500)
  }, [i])
}

const Palm = ({ p, s = 1 }) => <group position={p} scale={s}><M geo="cyl" p={[0, 2.5, 0]} s={[.4, 5, .4]} c="#6b4030" />
  {[0, 1, 2, 3, 4, 5].map(i => <group key={i} position={[0, 5, 0]} rotation={[0, i * 1.05, 0]}><M geo="ball" p={[1.3, -.2, 0]} r={[0, 0, -.3]} s={[3, .2, .8]} c="#1f7a68" /></group>)}</group>;
const Lamp = ({ p }) => <group position={p}><M p={[0, .3, 0]} s={[.35, .5, .35]} c="#ffc466" g={2} /><M p={[0, .62, 0]} s={[.55, .14, .55]} c="#2b1b35" /></group>;
const Bush = ({ p, c = '#22695c' }) => <M geo="ball" p={p} s={[2, 1.1, 1.7]} c={c} />;
function Bulbs({ a, b, n = 14, sag = 1 }) {
  const r = useRef(); useFrame(({ clock }) => r.current.children.forEach((m, i) => m.scale.setScalar(.16 + .04 * Math.sin(clock.elapsedTime * 3 + i))));
  return <group ref={r}>{Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return <mesh key={i} position={[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t]}><sphereGeometry args={[1, 8, 8]} /><meshBasicMaterial color={['#ffd58a', '#ff8fc7', '#ffe9b0'][i % 3]} toneMapped={false} /></mesh> })}</group>
}

function Water() {
  const r = useRef(); const base = useMemo(() => new THREE.PlaneGeometry(400, 400, 90, 90), []);
  useFrame(({ clock }) => { const a = r.current.geometry.attributes.position, t = clock.elapsedTime; for (let i = 0; i < a.count; i++)a.setZ(i, Math.sin(a.getX(i) * .4 + t) * .15 + Math.cos(a.getY(i) * .5 + t * .8) * .15); a.needsUpdate = true });
  return <mesh ref={r} geometry={base} rotation-x={-Math.PI / 2} position-y={-.7}><meshStandardMaterial color="#0f6f9e" emissive="#062a55" roughness={.15} metalness={.5} /></mesh>
}

function Wheel() {
  const r = useRef(), cabs = useRef([]); useFrame(({ clock }) => { const a = wheelAngle(clock.elapsedTime); r.current.rotation.z = a; cabs.current.forEach((g, i) => { const b = a + i * Math.PI / 4; g.position.set(Math.cos(b) * WHEEL.r, Math.sin(b) * WHEEL.r, .9) }) });
  return <group position={WHEEL.c}><group ref={r}>{[WHEEL.r, WHEEL.r * .7].map((R, i) => <mesh key={i}><torusGeometry args={[R, .09, 8, 64]} /><meshBasicMaterial color={i ? '#7df3ff' : '#ff9ad5'} toneMapped={false} /></mesh>)}
    {[0, 1, 2, 3].map(i => <M key={i} r={[0, 0, i * Math.PI / 4]} s={[WHEEL.r * 2, .08, .08]} c="#cdbcff" g={1.2} />)}</group>
    {Array.from({ length: 8 }, (_, i) => <group key={i} ref={e => cabs.current[i] = e}><M p={[0, -1.1, 0]} s={[1.8, .25, 1.2]} c="#6d4bc4" /></group>)}
    {[-1, 1].map(s => <M key={s} p={[s * 2, -4.3, -.8]} r={[0, 0, s * .43]} s={[.3, 9.4, .3]} c="#8d7ac9" />)}</group>
}

export function Screen() {
  const t=[0,1,2].map(i=>usePhoto(i,C.screenPhotos)),m=useRef();
  const vid = useMemo(() => { if (!C.video) return; const v = Object.assign(document.createElement('video'), { src: C.video, loop: true, muted: true, playsInline: true }); v.play(); const x = new THREE.VideoTexture(v); x.colorSpace = THREE.SRGBColorSpace; return x }, []);
  useFrame(({ clock }) => { m.current.map = vid || t[Math.floor(clock.elapsedTime / 3) % 3] });
  return <mesh position={[0, 3, .35]}><planeGeometry args={[4.4, 2.6]} /><meshBasicMaterial ref={m} map={t[0]} /></mesh>
}

const Heart = ({ p, s = 1, c = '#ff9ad5' }) => {
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => { const t = i / 40 * Math.PI * 2; return new THREE.Vector3(16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t), 0).multiplyScalar(.05) }), true), 80, .05, 6, true), []);
  return <mesh position={p} scale={s} geometry={g}><meshBasicMaterial color={c} toneMapped={false} /></mesh>
};

export function Island({ swingRef }) {
  return <>
    <Water /><M geo="cyl" p={[0, -.6, 0]} s={[50, 1.2, 50]} c="#b98a9c" />
    {Array.from({ length: 14 }, (_, i) => <group key={i}><M p={[0, -.06, 23.5 + i * .8]} s={[4, .2, .7]} c={i % 2 ? '#7d4a36' : '#8c563d'} />{i % 3 === 0 && <><Lamp p={[-2, 0, 23.5 + i * .8]} /><Lamp p={[2, 0, 23.5 + i * .8]} /></>}</group>)}
    {[-3.6, 3.6].map(x => <M key={x} geo="cyl" p={[x, 3, 21]} s={[.5, 6, .5]} c="#7a4a34" />)}
    <Sign p={[0, 6.2, 21.1]} text={`Welcome\n${C.her} & ${C.him}`} bg="#35180f" color="#ffe6b8" size={62} w={7} /><Bulbs a={[-3.6, 6.5, 21.3]} b={[3.6, 6.5, 21.3]} sag={-1.8} />
    {Array.from({ length: 12 }, (_, i) => [-2.6, 2.6].map(x => <Lamp key={i + '_' + x} p={[x, 0, 18 - i * 2.6]} />))}
    {Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2 + .5, x = Math.sin(a) * 23, z = Math.cos(a) * 23; return Math.abs(x) < 5 && z > 0 ? null : <group key={i}><Palm p={[x, 0, z]} s={.8 + (i % 3) * .15} /><Bush p={[x * .94, .3, z * .94]} c={i % 4 ? '#22695c' : '#a4478f'} /></group> })}
    {[[-5, 18], [5, 18], [-6, 13], [6, 14], [-7, -2], [6, 1]].map(([x, z], i) => <Bush key={i} p={[x, .3, z]} />)}
    <Bulbs a={[-12, 5, 17]} b={[0, 6, 13]} /><Bulbs a={[0, 6, 13]} b={[12, 5, 17]} /><Bulbs a={[-14, 6, -3]} b={[14, 6, -1]} n={30} sag={2} />
    {Array.from({ length: 44 }, (_, i) => { const t = i / 44 * Math.PI * 2; return <M key={i} geo="s" p={[Math.sin(t) ** 3 * 4, .1, 9 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * .25]} s={[.22, .22, .22]} c="#ffb3da" g={2} /> })}

    <group position={[-13, 0, 1]}><M p={[0, 2.8, 0]} s={[7, 4.4, .6]} c="#8a4a34" /><Screen />
      {[-2.8, 2.8].map(x => <group key={x} position={[x, 2.4, .4]}><M s={[.9, 2.4, .3]} c="#17111f" />{[-.5, .5].map(y => <mesh key={y} position={[0, y, .2]}><torusGeometry args={[.25, .05, 8, 24]} /><meshBasicMaterial color="#cfe" /></mesh>)}</group>)}
      <Bulbs a={[-3.4, 5, .5]} b={[3.4, 5, .5]} sag={.3} />{Array.from({ length: 16 }, (_, i) => <M key={i} geo="ball" p={[i < 8 ? -3.6 : 3.6, .8 + (i % 8) * .6, .2]} s={[.8, .7, .8]} c={i % 3 ? '#2c7a55' : '#ff86b8'} />)}
      <Heart p={[0, 6.2, 0]} /><M geo="cone" p={[0, .7, 3]} s={[.8, 1.4, .8]} c="#ffab3d" g={2} />{[-3, 3].map(x => <M key={x} geo="s" p={[x, .5, 4]} s={[2, 1, 1.8]} c="#ef6fae" />)}</group>

    <group position={[12, 0, 6]}>{[-2.3, 2.3].map(x => <M key={x} p={[x, 2.2, 0]} s={[.3, 4.4, .3]} c="#7a3b2e" />)}<M p={[0, 4.4, 0]} s={[5.2, .3, .4]} c="#7a3b2e" />
      <group ref={swingRef} position={[0, 4.3, 0]}>{[-1.75, 1.75].map(x => <M key={x} p={[x, -1.6, 0]} s={[.06, 3.2, .06]} c="#ddd" />)}<M p={[0, -3.2, 0]} s={[3.6, .2, .9]} c="#ef6f9e" /><M p={[0, -2.6, -.45]} s={[3.6, 1, .15]} c="#ef6f9e" /></group></group>

    <group position={[-11, 0, -13]}><M p={[0, 2, 0]} s={[6, 4, 4]} c="#4a1f24" /><M geo="cone" p={[0, 5.2, 0]} r={[0, Math.PI / 4, 0]} s={[9, 2.6, 6]} c="#2d0f18" />
      {[-1.8, 1.8].map(x => <M key={x} p={[x, 1.9, 2.05]} s={[1.5, 1.6, .05]} c="#ffd59a" g={1.3} />)}<Sign p={[0, 4.4, 2.6]} w={4} text={'THE LOVE\nGALLERY'} color="#ffd9e8" /><Heart p={[0, 2.2, 2.1]} s={.5} /><Bulbs a={[-3, 3.4, 2.2]} b={[3, 3.4, 2.2]} sag={.4} /></group>

    <group position={[10, 0, -5]}><M geo="cyl" p={[0, .05, 0]} s={[9, .1, 9]} c="#342a70" />
      {Array.from({ length: 10 }, (_, i) => <Tile key={i} i={i} />)}
      <mesh position={[0, 0, -3.6]}><torusGeometry args={[3.8, .14, 8, 48, Math.PI]} /><meshBasicMaterial color="#ffc4ee" toneMapped={false} /></mesh>
      <Sign p={[0, 4.7, -3.6]} w={5.5} text="Dance With Me ♡" color="#9ff6ff" size={58} />{[-2, -1, 0, 1, 2].map(i => <M key={i} p={[i, 1.6, -3.7]} s={[.12, 1.8, .1]} c={['#7df3ff', '#ff8fc7', '#ffd36b'][Math.abs(i)]} g={1.5} />)}</group>
    <Wheel />
    <group position={[0, 0, -19]}><Sign p={[0, 2.4, 0]} w={9} text={String(C.year)} color="#fff6dc" size={190} />
      {Array.from({ length: 21 }, (_, i) => <M key={i} geo="s" p={[-Math.cos(i / 20 * Math.PI) * 4, 1 + Math.sin(i / 20 * Math.PI) * 4, -.2]} s={[.3, .3, .3]} c="#ffe2a0" g={2} />)}<Sign p={[0, 3.8, 1.2]} w={2} text="💌" size={130} /></group>
  </>
}
function Tile({ i }) {
  const r = useRef(); useFrame(({ clock }) => r.current.color.setHSL(((i + Math.floor(clock.elapsedTime * 2)) % 7) / 7, .7, .55));
  return <mesh position={[-2.7 + (i % 5) * 1.35, .13, i < 5 ? -1 : 1]}><boxGeometry args={[1.3, .05, 1.9]} /><meshBasicMaterial ref={r} /></mesh>
}

const Photo = ({ i }) => { const a = (i - 2.5) * .42, t = usePhoto(i); return <group position={[Math.sin(a) * 10, 3, -Math.cos(a) * 10]} rotation-y={-a}><M s={[3.2, 3.9, .1]} c="#ffd99a" g={1} /><mesh position-z={.07}><planeGeometry args={[3, 3.7]} /><meshBasicMaterial map={t} /></mesh></group> };
export const Room = () => <group position={[100, 0, 0]}><M geo="cyl" p={[0, -.1, 0]} s={[26, .2, 26]} c="#4b251c" /><M geo="cyl" p={[0, .03, 0]} s={[9, .05, 9]} c="#f08db8" />
  <mesh position-y={4}><cylinderGeometry args={[11, 11, 8, 32, 1, true]} /><meshStandardMaterial color="#5a2a24" side={THREE.BackSide} /></mesh>
  {[0, 1, 2, 3, 4, 5].map(i => <Photo key={i} i={i} />)}<Sign p={[0, 6.5, -9]} w={8} text="Our Gallery" color="#ffb8dc" /><pointLight position={[0, 6, 0]} intensity={60} color="#ffd0a0" /></group>;

export const Cart = React.forwardRef((_, ref) => <group ref={ref}><M p={[0, .55, 0]} s={[2.2, .5, 2.6]} c="#ef6f9e" /><M p={[0, 1.1, -1.15]} s={[2.2, .8, .2]} c="#ef6f9e" /><M p={[0, .95, 1.3]} s={[1.8, .25, .15]} c="#ffdca0" g={1.6} />
  {[-1.15, 1.15].map(x => [-.9, .9].map(z => <M key={x + '_' + z} geo="cyl" p={[x, .35, z]} r={[0, 0, Math.PI / 2]} s={[.7, .25, .7]} c="#241a3d" />))}</group>);
export const Moon = () => <mesh position={[14, 30, -70]}><sphereGeometry args={[4, 32, 24]} /><meshBasicMaterial color={[1.7, 1.65, 1.5]} toneMapped={false} fog={false} /></mesh>;
export const Yacht = () => <group position={[-8, 0, 50]}><M p={[0, -.1, 0]} s={[12, 1, 8]} c="#efe4f4" /><M p={[-4, 1.2, 0]} s={[3, 1.6, 5]} c="#f6effa" /><M p={[-2.45, 1.5, 0]} s={[.1, .6, 4]} c="#2a2455" />
  {[-4, 4].map(z => <M key={z} p={[0, 1.4, z]} s={[12, .1, .1]} c="#ffdca0" g={1.4} />)}{Array.from({ length: 9 }, (_, i) => <M key={i} p={[-6 + i * 1.5, .9, -4]} s={[.08, 1, .08]} c="#ddd" />)}
  {[-2, 2].map(z => <M key={z} p={[2, .7, z]} s={[2.4, .6, 1.2]} c="#ff9cc4" />)}</group>;
