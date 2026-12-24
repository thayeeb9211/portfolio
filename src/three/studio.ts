/** Shared parts of the 3D scenes: colours, lighting, soft plastic materials and the chunky shapes. */
import {
  ACESFilmicToneMapping, AmbientLight, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, CurvePath, DirectionalLight, Group, LineCurve3,
  Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, SphereGeometry,
  SRGBColorSpace, TubeGeometry, Vector3, WebGLRenderer, type Object3D, type Texture,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** Colour carries meaning everywhere on the site: fault, waiting for a person, recovered. */
export const colour = {
  wall: '#e1e5ec', floor: '#edf0f6', shell: '#f7f8fa', steel: '#c3c9d4',
  unknown: '#aeb6c5', fault: '#ff5135', waiting: '#ffb21a', recovered: '#10b981', cobalt: '#2447f0', ink: '#0b1437', night: '#070b22',
} as const;

export function makeRenderer(canvas: HTMLCanvasElement, opts: { film?: boolean } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.film });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = opts.film ? ACESFilmicToneMapping : NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  return renderer;
}

export function daylight(scene: Scene, renderer: WebGLRenderer, span = 16) {
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.5;
  room.dispose(); pmrem.dispose();
  scene.add(new AmbientLight('#eef2ff', 0.35));
  const sun = new DirectionalLight('#fffdf8', 2.5);
  sun.position.set(-10, 14, -1.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 6; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.intensity = 0.9;
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 50 });
  const fill = new DirectionalLight('#eef3ff', 1.15); fill.position.set(6, 7, 14);
  scene.add(sun, sun.target, fill);
  return sun;
}

export const plastic = (c: string, roughness = 0.42) => new MeshStandardMaterial({ color: c, roughness, metalness: 0 });
export const candy = (c: string) => new MeshPhysicalMaterial({ color: c, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.22 });
export const box = (w: number, h: number, d: number, r = 0.12, seg = 4) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01));

export function solid(geometry: BufferGeometry, material: MeshStandardMaterial, x = 0, y = 0, z = 0) {
  const m = new Mesh(geometry, material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
}

let blob: Texture | undefined;
/** A soft dark patch where something meets the floor. Cheap, and it stops objects from looking pasted on. */
export function contact(w: number, d: number, strength = 0.34) {
  if (!blob) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    r.addColorStop(0, 'rgba(11,20,55,1)'); r.addColorStop(0.45, 'rgba(11,20,55,.5)'); r.addColorStop(1, 'rgba(11,20,55,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    blob = new CanvasTexture(c);
  }
  const m = new Mesh(new PlaneGeometry(w, d), new MeshBasicMaterial({ map: blob, transparent: true, opacity: strength, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.renderOrder = 1;
  return m;
}

/** Words stencilled on the floor, like markings in a workshop. */
export function floorText(text: string, height: number, tint: string = '#8f98ab') {
  const c = document.createElement('canvas'), g = c.getContext('2d')!, font = '600 120px Archivo, system-ui, sans-serif';
  g.font = font; c.width = Math.ceil(g.measureText(text).width) + 20; c.height = 160;
  g.font = font; g.fillStyle = tint; g.textBaseline = 'middle'; g.fillText(text, 10, 84);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  const m = new Mesh(new PlaneGeometry((height * c.width) / c.height, height), new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.014; m.renderOrder = 2;
  return m;
}

/** A thick rounded stroke through the given points. Used for the { }, > _ and tick shapes. */
export function stroke(points: [number, number][], radius: number, material: MeshStandardMaterial, smooth = false) {
  const v = points.map(([x, y]) => new Vector3(x, y, 0)), group = new Group();
  const add = (geometry: BufferGeometry, at?: Vector3) => { const m = solid(geometry, material); if (at) m.position.copy(at); group.add(m); };
  if (smooth) add(new TubeGeometry(new CatmullRomCurve3(v, false, 'catmullrom', 0.35), 90, radius, 18));
  else {
    const path = new CurvePath<Vector3>();
    for (let i = 1; i < v.length; i++) path.add(new LineCurve3(v[i - 1]!, v[i]!));
    path.curves.forEach((c) => add(new TubeGeometry(c, 1, radius, 18)));
    v.slice(1, -1).forEach((p) => add(new SphereGeometry(radius, 18, 14), p));
  }
  add(new SphereGeometry(radius, 18, 14), v[0]); add(new SphereGeometry(radius, 18, 14), v.at(-1));
  return group;
}

const BRACE: [number, number][] = [[0.46, 1.04], [0.2, 1.02], [0.04, 0.86], [0, 0.6], [0, 0.34], [-0.08, 0.12], [-0.3, 0]];
export function brace(m: MeshStandardMaterial, right = false) {
  const g = new Group(), f = right ? -1 : 1;
  for (const s of [1, -1]) g.add(stroke(BRACE.map(([x, y]) => [x * f, y * s]), 0.15, m, true));
  return g;
}
export const tick = (m: MeshStandardMaterial, r = 0.15) => stroke([[-0.52, 0.02], [-0.14, -0.38], [0.56, 0.42]], r, m);
export function prompt(m: MeshStandardMaterial) {
  const g = new Group(); g.add(stroke([[-0.62, 0.48], [-0.1, 0], [-0.62, -0.48]], 0.14, m));
  const bar = solid(new CapsuleGeometry(0.14, 0.52, 8, 16), m, 0.45, -0.48); bar.rotation.z = Math.PI / 2; g.add(bar);
  return g;
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (t: number) => { const x = clamp(t); return x * x * (3 - 2 * x); };
export const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 3;
/** Repeatable randomness, so the scene looks the same on every visit. */
export const noise = (i: number, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

export function dispose(root: Object3D) {
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    o.geometry.dispose();
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) { m.map?.dispose(); m.dispose(); }
  });
}
export { Color, Group, Mesh, PerspectiveCamera, PlaneGeometry, Scene, Vector3 };
