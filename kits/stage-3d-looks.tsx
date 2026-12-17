// stage-3d-looks.tsx: ways to show an object, for the stage in stage-3d.tsx. Catalogue, sources and when to use which:
// references/visual-traits.md. Everything here is a function of its props, nothing keeps time.
//   turned()   a solid from its outline, for anything round       Cut         an object cut by a plane, the cut in its own colour
//   ghost()    the X-ray shell                                    coated()    glass with a coloured coating
//   Beam       light you can see, with strands and dust           WindowLight daylight through slats
//   Softboxes  studio reflections for metal and glass             ringWave(), clearing()  for crowds of small parts
//   scanPlanes(), ScanRing   swap solid for X-ray with a line     CopyCone    ties an enlarged copy to the small original
//   PartName, MeasureLine    words and numbers drawn over the canvas, placed with onScreen() from stage-3d.tsx
import React, { useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { random } from 'remotion';
import * as THREE from 'three';
import { arrive, leave, mix } from './object-handoff';
import { live } from './stage-3d';

export type Point = [radius: number, y: number];
// The outline runs up the outside and down the inside, else it is inside out. Starting and ending on radius 0 makes it solid to the axis.
export const turned = (outline: Point[], segments = 96) => {
  const solid = outline[0][0] === 0 && outline[outline.length - 1][0] === 0, loop = solid ? outline : [...outline, outline[0]];
  return new THREE.LatheGeometry(loop.flatMap(([r, y]) => [new THREE.Vector2(r, y), new THREE.Vector2(r, y)]), segments); // every corner twice, or the shading runs round it like soap
};
export const CUT_OFF = 1e4; // a plane this far away cuts nothing. Give every material its plane from the start: adding one later rebuilds the shader

// Cut open. The inside of the far wall is painted in one flat colour, which is exactly the cut surface. Needs closed shapes, and two of them must not share a surface (leave 0.1) or they flicker. open: false while nothing is cut, or a fading object shows the colour.
export const Cut: React.FC<{ geometry: THREE.BufferGeometry; material: THREE.Material; face: THREE.Material; shadow?: boolean; open?: boolean }> = ({ geometry, material, face, shadow = true, open = true }) => (
  <><mesh geometry={geometry} material={material} castShadow={shadow} receiveShadow />{open && <mesh geometry={geometry} material={face} />}</>
);
export const cutFace = (color: string, plane: THREE.Plane) => new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, clippingPlanes: [plane] });

const PASS = `#include <clipping_planes_pars_vertex>
varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 mvPosition=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mvPosition.xyz); vP=position; gl_Position=projectionMatrix*mvPosition;
#include <clipping_planes_vertex>
}`;
const CLIP = `#include <clipping_planes_pars_fragment>
varying vec3 vN; varying vec3 vV; varying vec3 vP; uniform float a; uniform vec3 tint;`;
const see = (fragmentShader: string, tint: string, planes: THREE.Plane[], more: THREE.ShaderMaterialParameters) =>
  new THREE.ShaderMaterial({ vertexShader: PASS, fragmentShader, uniforms: { a: { value: 1 }, tint: { value: new THREE.Color(tint) } }, transparent: true, depthWrite: false, forceSinglePass: true, clipping: true, clippingPlanes: planes, ...more });

// X-ray: the shell turns into light edges, what is inside stays solid. Swap solid for X-ray with a scan line: one level
// plane on the solid material, the opposite one here. Fading the solid (alphaHash) looks like sand, plain transparency shows its back walls.
export const ghost = (tint: string, ...planes: THREE.Plane[]) => see(`${CLIP} void main(){
#include <clipping_planes_fragment>
  float e=1.-abs(dot(normalize(vN),normalize(vV))); gl_FragColor=vec4(tint*(.05+.75*pow(e,2.6))*a,1.); }`, tint, planes, { blending: THREE.AdditiveBlending, side: THREE.DoubleSide });

// The scan line: give `below` to the solid materials, `above` to the X-ray ones, then at(height) once per frame. It leans by
// default, or it wipes a flat top in a single frame. Set at(CUT_OFF) when idle, or parts that rise later are cut off.
export const scanPlanes = (lean = 0.19) => {
  const n = new THREE.Vector3(Math.sin(lean), Math.cos(lean), 0), above = new THREE.Plane(n.clone(), CUT_OFF), below = new THREE.Plane(n.clone().negate(), CUT_OFF);
  return { above, below, at: (y: number) => { below.constant = y; above.constant = -y; } };
};
export const ScanRing: React.FC<{ y: number; radius: number; color: string; lean?: number }> = ({ y, radius, color, lean = 0.19 }) => (
  <mesh position={[0, y / Math.cos(lean), 0]} rotation={[Math.PI / 2, -lean, 0]}><torusGeometry args={[radius, 0.11, 8, 120]} /><meshBasicMaterial color={live(color, 1.5)} toneMapped={false} /></mesh>
);

// Coated glass: clear when you look straight at it, coloured and bright at the edge, the hue slides with the angle.
export const coated = (tint: string, ...planes: THREE.Plane[]) => see(`${CLIP} uniform float lit; void main(){
#include <clipping_planes_fragment>
  vec3 n=normalize(vN), v=normalize(vV); if(!gl_FrontFacing) n=-n; float d=clamp(dot(n,v),0.,1.), e=pow(1.-d,3.);
  vec3 film=.5+.5*cos(6.2832*(1.15*d+vec3(.02,.38,.62))); vec3 r=reflect(-v,n); // the coating
  float box=smoothstep(.12,.0,abs(r.x-.34))*smoothstep(.62,.42,abs(r.y-.35))+.6*smoothstep(.05,.0,abs(r.x+.52))*smoothstep(.5,.3,abs(r.y-.2)); // two softboxes
  vec3 c=mix(tint*.5,film,.45)*(.35+.65*e)+vec3(.95)*box*.8+tint*lit; gl_FragColor=vec4(c,clamp(.14+.62*e+.8*box+.5*lit,0.,.95)*a); }`, tint, planes, { side: THREE.DoubleSide });

// A beam: an outline of the light, wide to narrow. It is brightest where you look through most of it, and made of strands.
const BEAM = `varying vec3 vN; varying vec3 vV; varying vec3 vP; uniform vec3 tint; uniform float a; uniform float seed; uniform vec2 ends;
void main(){ float d=abs(dot(normalize(vN),normalize(vV))), p=atan(vP.x,vP.z); float s=.55+.45*sin(p*23.+sin(p*7.)*3.+seed*.02); s*=.7+.3*sin(p*61.-seed*.013);
  gl_FragColor=vec4(tint*pow(d,1.7)*(.35+.65*s)*a*smoothstep(ends.x,ends.y,vP.y),1.); }`;
export const Beam: React.FC<{ f: number; outline: Point[]; color: string; power: number; dust?: number; top: number; soft?: number }> = ({ f, outline, color, power, dust = 60, top, soft = 14 }) => {
  const m = useMemo(() => new THREE.ShaderMaterial({ vertexShader: PASS.replace(/#include <clipping.*\n/g, ''), fragmentShader: BEAM, uniforms: { tint: { value: new THREE.Color() }, a: { value: 0 }, seed: { value: 0 }, ends: { value: new THREE.Vector2() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), []);
  const g = new THREE.LatheGeometry(outline.map(([r, y]) => new THREE.Vector2(r, y)), 72), at = (y: number) => { const i = Math.max(1, outline.findIndex((q) => q[1] >= y)), [p, q] = [outline[i - 1], outline[i]]; return p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]); };
  React.useLayoutEffect(() => () => g.dispose());
  if (power <= 0) return null;
  Object.assign(m.uniforms.tint.value.set(color)); m.uniforms.a.value = power; m.uniforms.seed.value = f; m.uniforms.ends.value.set(top, top - soft);
  const low = outline[0][1];
  return <><mesh geometry={g} material={m} renderOrder={6} />{Array.from({ length: dust }, (_, i) => {
    const r = (k: string) => random(`dust${i}${k}`), y = low + ((r('y') * (top - low) + f * (0.02 + 0.03 * r('v'))) % (top - low)), w = at(y) * Math.sqrt(r('r')) * 0.9, p = r('p') * 6.28 + f * 0.004 * (r('s') - 0.5);
    return <mesh key={i} position={[w * Math.sin(p), y, w * Math.cos(p)]} scale={0.04 + 0.07 * r('b')}><sphereGeometry args={[1, 6, 5]} /><meshBasicMaterial color={color} transparent opacity={Math.min(1, power * 1.6) * (0.35 + 0.65 * Math.sin(f * 0.05 + 9 * r('t')) ** 2)} depthWrite={false} /></mesh>;
  })}</>;
};

// Daylight through a blind. Turning it slowly makes the stripes crawl over everything, which shows the shape of what they cross.
export const WindowLight: React.FC<{ from: [number, number, number]; to?: [number, number, number]; color?: string; power: number; slats?: number; angle?: number }> = ({ from, to = [0, 0, 0], color = '#fff1dc', power, slats = 7, angle = 0.42 }) => {
  const map = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.filter = 'blur(7px)'; g.fillStyle = '#fff';
    const h = 860 / slats; for (let i = 0; i < slats; i++) for (const x of [90, 528]) g.fillRect(x, 82 + i * h, 406, h * 0.6);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [slats]);
  const target = useMemo(() => new THREE.Object3D(), []); target.position.set(...to);
  return <><primitive object={target} /><spotLight position={from} target={target} color={color} intensity={power} angle={angle} penumbra={0.2} decay={0} map={map} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-near={20} shadow-camera-far={400} shadow-bias={-0.0006} shadow-normalBias={0.05} shadow-radius={3} /></>;
};

// What metal and glass reflect: a dark room with three long softboxes. Without it metal is grey plastic.
export const Softboxes: React.FC<{ power?: number }> = ({ power = 1 }) => {
  const { gl, scene } = useThree();
  const env = useMemo(() => {
    const room = new THREE.Scene(), box = (w: number, h: number, p: [number, number, number], k: number, c = '#ffffff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); room.add(m); };
    room.background = new THREE.Color('#22282a'); box(5, 14, [-9, 4, 6], 5, '#fff4e6'); box(2, 16, [10, 3, 3], 3.2, '#dff3ff'); box(16, 7, [0, 12, -2], 2.2); box(20, 6, [0, 2, -12], 0.6, '#cfe6e2');
    const p = new THREE.PMREMGenerator(gl), t = p.fromScene(room, 0.02).texture; p.dispose(); return t;
  }, [gl]);
  scene.environment = env; scene.environmentIntensity = power;
  return null;
};

// Crowds of small parts. d = distance of a part from the centre. Both give 0 to 1.
export const ringWave = (d: number, front: number, width = 9) => Math.exp(-(((d - front) / width) ** 2)); // a ring that passes through: lift and light the part by it
export const clearing = (d: number, radius: number, soft = 4) => Math.min(1, Math.max(0, (radius - d) / soft)); // 1 inside the opened circle: sink the part by it, and drain the colour of the rest

// Strands of light from a small square part up to its enlarged copy. from = top of the small one, to = height of the copy's underside.
export const CopyCone: React.FC<{ f: number; from: [number, number, number]; to: number; small: number; large: number; color: string; power: number }> = ({ f, from: [x, y, z], to, small, large, color, power }) => {
  const m = useMemo(() => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { a: { value: 0 }, t: { value: 0 }, tint: { value: new THREE.Color() } },
    vertexShader: `varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 q; uniform float a; uniform float t; uniform vec3 tint; void main(){ float s=pow(.5+.5*sin(q.x*88.+sin(q.x*31.)*2.),5.), p=fract(q.y-t), run=smoothstep(.0,.12,p)*smoothstep(.5,.12,p); gl_FragColor=vec4(tint*(.05+.34*s+.4*s*run)*a*(.4+.6*(1.-q.y)),1.); }` }), []);
  const h = Math.max(0.01, to - y), g = new THREE.CylinderGeometry(large * Math.SQRT1_2, small * Math.SQRT1_2, h, 4, 1, true); g.rotateY(Math.PI / 4);
  React.useLayoutEffect(() => () => g.dispose());
  m.uniforms.tint.value.set(color); m.uniforms.a.value = power; m.uniforms.t.value = f / 70;
  return <mesh geometry={g} material={m} position={[x, y + h / 2, z]} renderOrder={5} />;
};

// ---- drawn over the canvas ----
type Spot = { x: number; y: number };
const over: React.CSSProperties = { position: 'absolute', inset: 0 };
// A part's name at the end of a thin line. at = onScreen() of a point on the part, so it follows. Keep the text's far end inside x 140 to 940.
export const PartName: React.FC<{ f: number; from: number; to: number; at: Spot; dx: number; dy?: number; stage: string; font: string; ink?: string; size?: number; children: string }> = ({ f, from, to, at, dx, dy = 0, stage, font, ink = '#f3fbf8', size = 60, children }) => {
  if (f < from || f > to + 10) return null;
  const i = arrive(f, from, 26), o = leave(f, to, 10), x = at.x + dx * i, y = at.y + dy * i;
  return <div style={{ ...over, opacity: Math.min(1, 0.35 + i) * (1 - o), filter: o > 0 ? `blur(${9 * o}px)` : undefined }}>
    <svg width="100%" height="100%" style={over}><path d={`M${at.x} ${at.y}L${x} ${y}`} stroke={ink} strokeWidth={4} strokeLinecap="round" /><circle cx={at.x} cy={at.y} r={9} fill={stage} stroke={ink} strokeWidth={5} /></svg>
    <div style={{ position: 'absolute', top: y - size * 0.63, left: x + Math.sign(dx) * 16, transform: dx < 0 ? 'translateX(-100%)' : undefined, fontFamily: font, fontWeight: 700, fontSize: size, lineHeight: 1.26, color: ink, whiteSpace: 'nowrap', textShadow: `0 0 18px ${stage}, 0 0 6px ${stage}` }}>{children}</div></div>;
};
// A measuring line under an edge from a to b (left to right). text(k) gets 0 to 1. Keep the number fixed unless every step on the way is true too.
export const MeasureLine: React.FC<{ f: number; from: number; to: number; a: Spot; b: Spot; text: (k: number) => string; stage: string; font: string; ink?: string; size?: number; gap?: number }> = ({ f, from, to, a, b, text, stage, font, ink = '#f3fbf8', size = 60, gap = 44 }) => {
  if (f < from || f > to + 10) return null;
  const k = arrive(f, from, 30), o = leave(f, to, 10), p = { x: a.x, y: a.y + gap }, q = { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) + gap }, tick = (s: Spot) => `M${s.x} ${s.y - 17}V${s.y + 17}`;
  return <div style={{ ...over, opacity: 1 - o, filter: o > 0 ? `blur(${9 * o}px)` : undefined }}><svg width="100%" height="100%" style={over}><path d={`M${p.x} ${p.y}L${q.x} ${q.y}${tick(p)}${tick(q)}`} stroke={ink} strokeWidth={5} strokeLinecap="round" /></svg>
    <div style={{ position: 'absolute', left: 0, width: a.x + b.x, textAlign: 'center', top: Math.max(a.y, b.y) + gap + 18, fontFamily: font, fontWeight: 700, fontSize: size, color: ink, fontVariantNumeric: 'tabular-nums', textShadow: `0 0 18px ${stage}, 0 0 6px ${stage}` }}>{text(k)}</div></div>;
};
