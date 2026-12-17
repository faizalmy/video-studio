// stage-3d.tsx: a lit three.js stage that looks shot, not drawn: one lens for the whole video, depth of field, glow only on
// live things, motion blur from the camera's own path, a caption band kept dark, grain. Every pixel is a function of the frame.
// Needs three, @react-three/fiber, @remotion/three, and Config.setChromiumOpenGlRenderer("angle"). Frames at 60 fps.
// A pale stage, air and cut-open objects: see Look, and the materials in kits/stage-3d-looks.tsx.
// Style: references/styles/object-handoff.md. Traps: references/engines.md, "3D scenes". Speed curves: kits/object-handoff.tsx.
import React, { useMemo, useRef } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';
import { getRemotionEnvironment, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { arrive, mix, travel } from './object-handoff';

// ---- the camera: the point it looks at, how far, how steep, from which side, where on screen that point sits, how soft the rest is ----
export const LENS = 2400; // px for a 1920 px tall frame. Never change it inside a video
export type Cam3 = { x: number; y: number; z: number; dist: number; pitch: number; yaw: number; sy: number; blur: number };
export type Key = [at: number, frames: number, to: Partial<Cam3>, curve?: (f: number, at: number, dur: number) => number];
export const camera = (first: Cam3, keys: Key[]) => (f: number): Cam3 => {
  const c = { ...first };
  for (const [at, dur, to, curve = travel] of keys) {
    const t = curve(f, at, dur);
    if (t > 0) for (const k of Object.keys(to) as (keyof Cam3)[]) c[k] = k === 'dist' ? c[k] * (to[k]! / c[k]) ** t : mix(c[k], to[k]!, t); // distance by ratio, or it jumps and then crawls
  }
  c.yaw += 0.9 * Math.sin(f / 95); c.pitch += 0.5 * Math.sin(f / 130 + 1); // never parks
  return c;
};
const R = Math.PI / 180;
const aim = (cam: THREE.PerspectiveCamera, c: Cam3, w: number, h: number) => {
  const [sp, cp, sy, cy] = [Math.sin(c.pitch * R), Math.cos(c.pitch * R), Math.sin(c.yaw * R), Math.cos(c.yaw * R)];
  const fwd = new THREE.Vector3(-cp * sy, -sp, -cp * cy), up = new THREE.Vector3(-sp * sy, cp, -sp * cy), right = new THREE.Vector3().crossVectors(fwd, up);
  cam.position.set(c.x, c.y, c.z).addScaledVector(fwd, -c.dist);
  cam.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, fwd.clone().negate()));
  cam.fov = (2 * Math.atan(h / 2 / LENS)) / R; cam.aspect = w / h; cam.near = 1; cam.far = 4000;
  cam.setViewOffset(w, h, 0, h / 2 - c.sy, w, h); // moves the picture up or down without bending it; also updates the projection
  cam.updateMatrixWorld();
  return cam;
};
// Where a point of the 3D scene sits on screen, for SVG lines and labels drawn over the canvas.
export const onScreen = (c: Cam3, w = 1080, h = 1920) => { const v = aim(new THREE.PerspectiveCamera(), c, w, h); return (x: number, y: number, z: number) => { const p = new THREE.Vector3(x, y, z).project(v); return { x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * h }; }; };

// ---- the lens ----
const FLAT = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const DOF = `varying vec2 vUv; uniform sampler2D tex; uniform sampler2D depth; uniform vec2 px; uniform float focus; uniform float blur;
float z(vec2 u){ float d=texture2D(depth,u).x*2.-1.; return 8000./(4001.-d*3999.); } // near 1, far 4000
float coc(vec2 u){ float x=1.-focus/z(u); x=x<0.?min(0.,x+.75):max(0.,x-.04); return clamp(abs(x)*30.*blur,0.,26.); } // things in front of the focus stay sharp
void main(){ float c0=coc(vUv); vec3 sum=texture2D(tex,vUv).rgb; float w=1.; float R=max(c0,10.*min(1.,blur));
  for(int i=1;i<44;i++){ float r=sqrt(float(i)/44.)*R, a=float(i)*2.39996; vec2 u=vUv+vec2(cos(a),sin(a))*r*px; float c=coc(u); float k=smoothstep(r-1.5,r+1.5,min(c,max(c0,c*.6))); sum+=min(texture2D(tex,u).rgb,vec3(6.))*k; w+=k; }
  gl_FragColor=vec4(sum/w,1.); }`;
const LAST = `varying vec2 vUv; uniform sampler2D tex; uniform sampler2D depth; uniform mat4 inv; uniform mat4 prev; uniform float seed; uniform vec3 low; uniform vec2 band; uniform float shade; uniform float vignette; uniform vec3 airColor; uniform vec3 air;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec4 w=inv*vec4(vUv*2.-1.,texture2D(depth,vUv).x*2.-1.,1.); vec4 q=prev*vec4(w.xyz/w.w,1.); vec2 v=(vUv-(q.xy/q.w*.5+.5)); v*=min(1.,.07/max(length(v),1e-5)); // smear along the path the camera took
  vec3 c=vec3(0.); float j=h(gl_FragCoord.xy)-.5; for(int i=0;i<14;i++) c+=texture2D(tex,vUv+v*((float(i)+j+.5)/14.-.5)).rgb; c/=14.;
  float far=8000./(4001.-(texture2D(depth,vUv).x*2.-1.)*3999.); c=mix(c,airColor,air.z*(1.-exp(-max(0.,far-air.x)/air.y))); // the further away, the more it takes the colour of the air
  float m=max(c.r,max(c.g,c.b)); vec3 s=m>.8?c*((.8+.2*(1.-exp(-(m-.8)/.2*.9)))/m):c; s=mix(s,vec3(1.),smoothstep(1.4,5.,m)*.55); // bright colours keep their hue, only the hottest turn white
  s*=mix(1.-shade,1.,smoothstep(band.x,band.y,1.-vUv.y)); vec2 e=vUv-.5; s*=1.-vignette*smoothstep(.42,.78,length(e*vec2(.95,1.))); s=max(s,low);
  s=mix(s*12.92,1.055*pow(max(s,1e-5),vec3(1./2.4))-.055,step(.0031308,s)); gl_FragColor=vec4(s+(h(gl_FragCoord.xy+seed)-.5)*.012,1.); }`;
// The picture around the subject. All of it may change from frame to frame, so a film can go from a pale world to a night one.
// glow: how much bright things bleed, 0 in daylight or every highlight on a glossy edge turns into a lamp. shade: how dark the caption strip gets (0 on a pale stage). air: from `start` on, things fade to `color`, mostly gone after `depth` more. Right in front of something, fade `amount`, not the distance: moving the fog back clears it in three frames.
export type Look = { stage?: string | THREE.Color; band?: [number, number]; shade?: number; vignette?: number; glow?: number; air?: { color: string | THREE.Color; start: number; depth: number; amount?: number } };
const Lens: React.FC<{ f: number; cam: (f: number) => Cam3 } & Required<Omit<Look, 'air'>> & Pick<Look, 'air'>> = ({ f, cam, ...look }) => {
  const { gl, scene, camera: view, size, viewport } = useThree(), { width, height } = useVideoConfig();
  const now = useRef({ f, look }); now.current = { f, look };
  const P = useMemo(() => {
    gl.localClippingEnabled = true; // for objects cut open with a plane
    const [w, h] = [size.width * viewport.dpr, size.height * viewport.dpr];
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(w, h, THREE.FloatType) }), soft = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false });
    const bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), 0.5, 0.55, 1); // only what is brighter than 1 gives off light: white paper must stay under it
    bloom.materialHighPassFilter.fragmentShader = `uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec3 c=min(texture2D(tDiffuse,vUv).rgb,vec3(5.)); gl_FragColor=vec4(c*smoothstep(.92,1.25,max(c.r,max(c.g,c.b))),1.); }`; // by strongest channel: the stock luminance test never lets red or blue glow
    const quad = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) => new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader: FLAT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false }));
    return { rt, soft, bloom, ghost: new THREE.PerspectiveCamera(),
      dof: quad(DOF, { tex: { value: rt.texture }, depth: { value: rt.depthTexture }, px: { value: new THREE.Vector2(1 / width, 1 / height) }, focus: { value: 100 }, blur: { value: 1 } }),
      last: quad(LAST, { tex: { value: soft.texture }, depth: { value: rt.depthTexture }, inv: { value: new THREE.Matrix4() }, prev: { value: new THREE.Matrix4() }, seed: { value: 0 }, low: { value: new THREE.Color() }, band: { value: new THREE.Vector2() }, shade: { value: 0 }, vignette: { value: 0 }, airColor: { value: new THREE.Color() }, air: { value: new THREE.Vector3(0, 1, 0) } }) };
  }, [gl, size.width, size.height, viewport.dpr, width, height]);
  useFrame(() => { // draws only; the time comes from the frame number, never from this callback
    const { f: t, look: k } = now.current, c = cam(t), eye = aim(view as THREE.PerspectiveCamera, c, width, height), back = aim(P.ghost, cam(t - 1.1), width, height); // 1.1 frames: the shutter
    const d = (P.dof.material as THREE.ShaderMaterial).uniforms, l = (P.last.material as THREE.ShaderMaterial).uniforms;
    l.low.value.set(k.stage); if (l.low.value.g > 0.1) l.low.value.setScalar(0.004); l.band.value.set(...k.band); l.shade.value = k.shade; l.vignette.value = k.vignette; // a dark stage is also the darkest colour in the picture, a pale one is not
    if (k.air) { l.airColor.value.set(k.air.color); l.air.value.set(k.air.start, k.air.depth, k.air.amount ?? 1); } else l.air.value.z = 0;
    gl.setRenderTarget(P.rt); gl.clear(); gl.render(scene, eye);
    d.focus.value = c.dist; d.blur.value = c.blur; gl.setRenderTarget(P.soft); P.dof.render(gl);
    P.bloom.strength = k.glow; P.bloom.render(gl, P.soft, P.soft, 0, false);
    l.prev.value.multiplyMatrices(back.projectionMatrix, back.matrixWorldInverse); l.inv.value.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse).invert(); l.seed.value = (t * 7) % 91;
    gl.setRenderTarget(null); P.last.render(gl);
  }, 1);
  return null;
};

// The stage. Put meshes and lights inside as children. `band`: where the dark caption strip ends, as shares of the height.
export const Stage3D: React.FC<{ cam: (f: number) => Cam3; children: React.ReactNode } & Look> = ({ cam, stage = '#09090d', band = [0.21, 0.32], shade = 0.9, vignette = 0.55, glow = 0.5, air, children }) => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} flat shadows="percentage" dpr={getRemotionEnvironment().isRendering ? 2 : 1} gl={{ antialias: false, alpha: false, stencil: false }} style={{ position: 'absolute', background: typeof stage === 'string' ? stage : `#${stage.getHexString()}` }}>
      <color attach="background" args={[stage]} />
      {children}
      <Lens f={f} cam={cam} stage={stage} band={band} shade={shade} vignette={vignette} glow={glow} air={air} />
    </ThreeCanvas>
  );
};

// ---- live light ----
// Multiply a colour above 1 to make it a light source: 1.1 to 1.5 for a line that is on, 2 to 3 for the few frames of a hit.
export const live = (color: string, power: number) => new THREE.Color(color).multiplyScalar(power);
// The lamp that goes with it, so the glowing thing lights its neighbours and the floor.
export const Lamp: React.FC<{ color: string; power: number; at: [number, number, number]; reach?: number }> = ({ color, power, at, reach = 50 }) => <pointLight position={at} color={color} intensity={power} distance={reach} decay={0.35} />;
// A ring of light running out from where something landed.
const RING = `varying vec2 vUv; uniform vec3 tint; uniform float a; uniform float t; void main(){ float r=length(vUv-.5)*2.; float w=mix(.05,.012,t); gl_FragColor=vec4(tint*(.85*exp(-pow((r-t*.94)/w,2.))+.3*exp(-pow((r-t*.8)/(w*1.4),2.))+.08*smoothstep(t*.94,0.,r))*a,1.); }`;
export const Ripple: React.FC<{ at: number; color: string; pos?: [number, number, number]; size?: number; dur?: number }> = ({ at, color, pos = [0, 0.4, 0], size = 60, dur = 46 }) => {
  const f = useCurrentFrame();
  const m = useMemo(() => new THREE.ShaderMaterial({ vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: RING, uniforms: { tint: { value: new THREE.Color() }, a: { value: 0 }, t: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), []);
  if (f < at || f >= at + dur) return null;
  m.uniforms.t.value = arrive(f, at, dur); m.uniforms.a.value = (1 - (f - at) / dur) ** 1.5; m.uniforms.tint.value.set(color);
  return <mesh position={pos} rotation={[-Math.PI / 2, 0, 0]} material={m} renderOrder={5}><planeGeometry args={[size, size]} /></mesh>;
};
