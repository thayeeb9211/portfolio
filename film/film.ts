/**
 * The T3X film, drawn frame by frame so it renders the same every time. See film/render.mjs.
 * It illustrates how the platform works. It shows no real screen, site, device or customer.
 */
import { AdditiveBlending, AmbientLight, BoxGeometry, CanvasTexture, DirectionalLight, FogExp2, InstancedMesh, Matrix4, MeshBasicMaterial, MeshStandardMaterial, PointLight, Quaternion, SRGBColorSpace, Vector2 } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { box, clamp, Color, ease, easeOut, Group, lerp, makeRenderer, Mesh, noise, PerspectiveCamera, PlaneGeometry, Scene, solid, Vector3 } from '../src/three/studio';

export const DURATION = 34;
const W = 1920, H = 1080, NX = 53, NZ = 41, GAP = 1.25;
const C = { night: '#04071a', body: '#1a2458', idle: '#3d66ff', fault: '#ff4a2e', wait: '#ffb021', good: '#17d492', white: '#f3f5ff' };
/** 0 before a, 1 after b, eased between. */
const between = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const during = (t: number, a: number, b: number, fade = 0.5) => between(t, a, a + fade) * (1 - between(t, b - fade, b));

const captions: { from: number; to: number; lines: string[]; big?: boolean }[] = [
  { from: 0.7, to: 5.3, lines: ['Somewhere in a fleet,', 'one solar site goes quiet.'] },
  { from: 6.3, to: 10.9, lines: ['T3X scans it', 'and finds one clear reason.'] },
  { from: 11.7, to: 15.5, lines: ['It prepares the recovery.'] },
  { from: 16.3, to: 18.4, lines: ['Then it stops.'] },
  { from: 18.7, to: 22.2, lines: ['A person decides.'] },
  { from: 24.4, to: 28.2, lines: ['One device,', 'or a whole fleet.'] },
];
const steps = ['Find', 'Triage', 'Propose', 'Approve', 'Recover', 'Record'];
const lit = [11.9, 12.7, 13.5, 14.6, 22.0, 22.6], PRESS = 20.7, DROP = 23.9;

const keys: [number, number, number, number, number, number, number][] = [ // time, camera x y z, look x y z
  [0, -10.5, 1.15, 6.4, -4, 0.35, -2], [5, -3.4, 1.3, 6.2, -0.2, 0.35, -0.4], [7.2, 1.6, 2.5, 7.6, -0.7, 1.9, 0], [11, 3.4, 3.6, 8.6, -0.8, 2.75, 0],
  [13, 0.7, 3.2, 14.6, -0.1, 1.75, 1], [15.6, 0.1, 3.0, 14.4, 0, 1.75, 1], [18.4, 1.9, 2.5, 8.4, 0.35, 1.5, 2.6], [21, 1.75, 2.35, 8, 0.4, 1.45, 2.6],
  [22.7, 0.3, 3.1, 14.2, 0, 1.75, 1], [24.2, -2.4, 3.8, 12.4, 0, 0.9, 0], [28.4, -9.5, 13.5, 19, 0, -0.4, -1.5], [34, -11, 16, 22.5, 0, -0.6, -2.5],
];
function path(t: number, k: number) {
  let i = keys.findIndex((q) => q[0] > t); if (i < 0) i = keys.length - 1; i = Math.max(1, i);
  const p1 = keys[i - 1]!, p2 = keys[i]!, p0 = keys[i - 2] ?? p1, p3 = keys[i + 1] ?? p2, d = p2[0] - p1[0], u = clamp((t - p1[0]) / d), u2 = u * u, u3 = u2 * u;
  const slope = (a: typeof p1, b: typeof p1) => (b[0] === a[0] ? 0 : (b[k]! - a[k]!) / (b[0] - a[0]));
  const m1 = i > 1 ? slope(p0, p2) * d : 0, m2 = i < keys.length - 1 ? slope(p1, p3) * d : 0;
  return (2 * u3 - 3 * u2 + 1) * p1[k]! + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[k]! + (u3 - u2) * m2;
}

function label(text: string) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160;
  const g = c.getContext('2d')!; g.font = '650 84px Archivo'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 84);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return new Mesh(new PlaneGeometry(1.6, 0.5), new MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, opacity: 0.4, color: '#c9d4ff' }));
}

export function createFilm(out: HTMLCanvasElement) {
  const gl = document.createElement('canvas'); out.width = W; out.height = H;
  const renderer = makeRenderer(gl, { film: true }); renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.toneMappingExposure = 1.05;
  const scene = new Scene(), camera = new PerspectiveCamera(36, W / H, 0.1, 160); scene.background = new Color(C.night); scene.fog = new FogExp2(C.night, 0.031);
  scene.add(new AmbientLight('#5b74e8', 0.5));
  const rim = new DirectionalLight('#8fa6ff', 1.5); rim.position.set(6, 9, -12); rim.castShadow = true; rim.shadow.mapSize.set(2048, 2048);
  Object.assign(rim.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 }); rim.shadow.radius = 5; rim.shadow.bias = -0.0005;
  const key = new DirectionalLight('#ffffff', 0.85); key.position.set(-5, 8, 10); scene.add(rim, key);
  const floor = new Mesh(new PlaneGeometry(240, 240), new MeshStandardMaterial({ color: '#0b1130', roughness: 0.62, metalness: 0.25 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  // The fleet: every tile is a device, every bar on top is its status light.
  const N = NX * NZ, bodies = new InstancedMesh(box(0.88, 0.32, 0.88, 0.09, 3), new MeshStandardMaterial({ color: '#fff', roughness: 0.48, metalness: 0.15 }), N);
  const lights = new InstancedMesh(new BoxGeometry(0.44, 0.02, 0.085), new MeshBasicMaterial({ color: '#fff', toneMapped: false }), N);
  bodies.castShadow = bodies.receiveShadow = true; bodies.frustumCulled = lights.frustumCulled = false; scene.add(bodies, lights);

  // The one that fails: the same tile, which lifts out and opens.
  const hero = new Group(); scene.add(hero);
  const shell = new MeshStandardMaterial({ color: '#2a3a86', roughness: 0.36, metalness: 0.1 }), plates = [0, 1, 2].map(() => { const m = solid(box(1.7, 0.42, 1.7, 0.13, 4), shell); hero.add(m); return m; });
  const heroLight = new Mesh(new BoxGeometry(0.85, 0.03, 0.16), new MeshBasicMaterial({ color: '#fff', toneMapped: false })); hero.add(heroLight);
  const core = new Mesh(box(0.5, 0.5, 0.5, 0.1, 4), new MeshBasicMaterial({ color: C.fault, toneMapped: false })); hero.add(core);
  const glow = new PointLight(C.fault, 0, 9, 1.6); hero.add(glow);
  const sheet = new Mesh(new BoxGeometry(2.7, 0.012, 2.7), new MeshBasicMaterial({ color: '#7d9bff', transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false })); hero.add(sheet);
  const NS = 90, signals = new InstancedMesh(new BoxGeometry(0.055, 0.055, 0.055), new MeshBasicMaterial({ color: '#fff', toneMapped: false }), NS); signals.frustumCulled = false; hero.add(signals);

  // The recovery, laid out as steps.
  const row = steps.map((s, i) => {
    const g = new Group(), mat = new MeshStandardMaterial({ color: '#202c68', roughness: 0.4, emissive: new Color('#000') }), tile = solid(box(1.62, 0.92, 0.26, 0.12, 4), mat), text = label(s);
    text.position.z = 0.14; g.add(tile, text); g.position.set((i - 2.5) * 1.82, 0, 3.1); scene.add(g);
    return { g, mat, text: text.material as MeshBasicMaterial };
  });
  const spot = new PointLight(C.wait, 0, 8, 1.5); spot.position.set(0.95, 1.5, 4.4); scene.add(spot);

  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(W / 2, H / 2), 0.55, 0.6, 0.86); composer.addPass(bloom); composer.addPass(new OutputPass());

  const M = new Matrix4(), P = new Vector3(), Q = new Quaternion(), S = new Vector3(1, 1, 1), col = new Color(), idle = new Color(C.idle), good = new Color(C.good), fault = new Color(C.fault), wait = new Color(C.wait), dark = new Color('#000'), tone = new Color(), healthy = new Color('#0e6a55');
  const g2 = out.getContext('2d')!;

  function caption(t: number) {
    g2.textBaseline = 'alphabetic'; g2.textAlign = 'left';
    for (const c of captions) {
      if (t < c.from || t > c.to) continue;
      const leave = between(t, c.to - 0.45, c.to);
      g2.font = '620 88px Archivo'; g2.letterSpacing = '-2.4px';
      c.lines.forEach((line, i) => {
        const enter = easeOut((t - c.from - i * 0.16) / 0.75), y = H - 108 - (c.lines.length - 1 - i) * 98;
        g2.save(); g2.beginPath(); g2.rect(0, y - 86, W, 114); g2.clip();
        g2.globalAlpha = 1 - leave; g2.fillStyle = '#fff'; g2.fillText(line, 104, y + (1 - enter) * 112); g2.restore();
      });
    }
    const e = between(t, 29, 30);
    if (e > 0) {
      g2.fillStyle = `rgba(4,7,26,${0.62 * e})`; g2.fillRect(0, 0, W, H); g2.textAlign = 'center';
      const up = (d: number) => easeOut((t - 29.3 - d) / 0.9);
      const put = (font: string, spacing: string, text: string, y: number, size: number, d: number, fill: string) => { g2.save(); g2.beginPath(); g2.rect(0, y - size, W, size * 1.3); g2.clip(); g2.font = font; g2.letterSpacing = spacing; g2.fillStyle = fill; g2.fillText(text, W / 2, y + (1 - up(d)) * size * 1.3); g2.restore(); };
      put('expanded 660 168px Archivo', '-5px', 'EnSmart T3X', 548, 176, 0, '#fff');
      put('460 44px Archivo', '-0.4px', 'Co-developed by Mohammed Thayeeb Shariff and Maaz', 640, 44, 0.25, '#d9e0ff');
      put('420 28px Archivo', '0px', 'Illustration. This is not the product interface.', 1000, 28, 0.6, '#aab6ea');
    }
    const black = 1 - between(t, 0, 0.9) + between(t, DURATION - 0.7, DURATION - 0.05);
    if (black > 0) { g2.fillStyle = `rgba(4,7,26,${clamp(black)})`; g2.fillRect(0, 0, W, H); }
  }

  function draw(t: number) {
    const quiet = between(t, 3.1, 3.5), up = between(t, 5.6, 7.6) * (1 - easeIn(t, DROP - 0.75, DROP)), openness = between(t, 8.3, 9.5) * (1 - between(t, 22.6, 23.1)), healed = between(t, 22.2, 22.9);
    const wave = t > DROP ? (t - DROP) * 8.6 : -9, dim = 1 - 0.72 * during(t, 6.2, 23.6, 1.3);
    for (let i = 0; i < N; i++) {
      const ix = (i % NX) - (NX - 1) / 2, iz = Math.floor(i / NX) - (NZ - 1) / 2 - 6, x = ix * GAP, z = iz * GAP, r = Math.hypot(x, z), centre = ix === 0 && iz === 0;
      const hit = Math.exp(-((wave - r) ** 2) * 0.55), lift = hit * 0.3 * clamp(1.6 - r / 34);
      P.set(x, 0.16 + lift, z); S.setScalar(centre && t < DROP + 0.06 ? 0.0001 : 1); M.compose(P, Q, S); bodies.setMatrixAt(i, M); P.y += 0.17; M.compose(P, Q, S); lights.setMatrixAt(i, M);
      const beat = Math.pow(Math.max(0, Math.cos((x - t * (2.4 + noise(iz, 3) * 2.2) + noise(iz) * 40) * 0.42)), 26), base = 0.42 + 0.3 * noise(i, 9) + beat * 1.9;
      const near = quiet * Math.exp(-r * 0.55) * 0.85;
      col.copy(idle).multiplyScalar(base * (1 - near) * dim);
      const well = clamp((wave - r) * 1.2); if (well > 0) col.lerp(good.clone().multiplyScalar(1.25 + 0.7 * noise(i, 9) + beat * 0.6), well);
      tone.set(C.body).lerp(healthy, well); bodies.setColorAt(i, tone); if (hit > 0.02 && wave > 0) col.lerp(good.clone().multiplyScalar(2.3), hit);
      lights.setColorAt(i, col);
    }
    bodies.instanceMatrix.needsUpdate = lights.instanceMatrix.needsUpdate = true; lights.instanceColor!.needsUpdate = bodies.instanceColor!.needsUpdate = true;
    const won = between(t, DROP, DROP + 3.4); key.intensity = lerp(0.85, 1.9, won); (scene.fog as FogExp2).density = lerp(0.031, 0.0165, won);

    const size = lerp(0.518, 1.05, up); hero.position.set(0, lerp(0.16, 2.95, up) + Math.sin(t * 1.1) * 0.05 * up, 0); hero.scale.set(size, size * lerp(0.255 / 0.42 * 0.98, 1, up), size); hero.rotation.y = up * (0.35 + (t - 6) * 0.075) * (1 - between(t, 22.4, 23.5));
    const gapY = lerp(lerp(0.001, 0.43, up), 0.86, openness); plates.forEach((p, i) => p.position.set(0, (i - 1) * gapY, 0));
    heroLight.position.set(0, gapY + 0.225, 0);
    const flick = t > 2.5 && t < 3.6 ? (noise(Math.floor(t * 14), 5) > 0.45 ? 1 : 0.1) : 1;
    col.copy(idle).multiplyScalar(0.8 * flick).lerp(fault.clone().multiplyScalar(2.2), quiet).lerp(good.clone().multiplyScalar(1.7), healed); (heroLight.material as MeshBasicMaterial).color.copy(col);
    core.visible = openness > 0.02; core.scale.setScalar(Math.max(0.001, openness)); core.rotation.set(t * 0.4, t * 0.6, 0); (core.material as MeshBasicMaterial).color.copy(fault).multiplyScalar(1.25 + 0.25 * Math.sin(t * 4)).lerp(good.clone().multiplyScalar(1.2), healed);
    const home = t >= DROP + 0.06; plates.forEach((p) => (p.visible = !home)); heroLight.visible = !home;
    shell.color.set(C.body).lerp(tone.set('#2a3a86'), up).lerp(healthy, healed); core.position.y = gapY / 2;
    glow.color.copy(fault).lerp(good, healed); glow.intensity = (quiet * (1 - up) * 5 + openness * 26) * (1 - between(t, DROP + 1, DROP + 3)) + healed * 5 * (1 - between(t, DROP, DROP + 2)); glow.position.y = 0.5 + openness * 0.2;
    const scan = during(t, 6.9, 8.5, 0.25); sheet.visible = scan > 0.01; sheet.position.y = Math.cos((t - 6.9) * 3.9) * 1.05; (sheet.material as MeshBasicMaterial).opacity = scan * 0.75;
    const sig = during(t, 7.4, 10.1, 0.5), inn = between(t, 8.7, 9.9); signals.visible = sig > 0.01;
    for (let i = 0; i < NS; i++) { const a = noise(i) * 6.283 + t * (0.5 + noise(i, 2) * 0.7), rr = lerp(1.5 + noise(i, 3) * 1.5, 0.12, inn), y = lerp((noise(i, 4) - 0.5) * 3, gapY / 2, inn); P.set(Math.cos(a) * rr, y, Math.sin(a) * rr); S.setScalar(Math.max(sig, 0.001)); M.compose(P, Q, S); signals.setMatrixAt(i, M); signals.setColorAt(i, col.copy(idle).multiplyScalar(1.4)); }
    signals.instanceMatrix.needsUpdate = true; signals.instanceColor!.needsUpdate = true;

    const held = during(t, 15.8, 21.6, 0.9);
    row.forEach((s, i) => {
      const come = easeOut((t - 11.1 - i * 0.13) / 0.9), go = easeIn(t, 23 + i * 0.05, 23.8 + i * 0.05), on = between(t, lit[i]!, lit[i]! + 0.3), gate = i === 3;
      s.g.visible = come > 0 && go < 1; s.g.position.y = lerp(-1.4, 0.98, come) - go * 2.6; const press = gate ? during(t, PRESS - 0.22, PRESS + 0.3, 0.2) : 0; s.g.position.z = 3.1 - press * 0.22; s.g.rotation.x = -0.05;
      const done = gate ? between(t, PRESS, PRESS + 0.25) : i > 3 ? 1 : 0;
      col.copy(gate || i > 3 ? wait : idle).lerp(good, done); const fadeOthers = gate ? 1 : 1 - held * 0.8;
      s.mat.emissive.copy(dark).lerp(col, on * (gate ? 0.6 + 0.14 * held * Math.sin(t * 3.6) * (1 - done) : 0.4) * fadeOthers); s.mat.color.set('#202c68').multiplyScalar(fadeOthers); s.text.opacity = lerp(0.42, 1, on) * lerp(1, 0.35, gate ? 0 : held); if (gate) s.text.color.set('#c9d4ff').lerp(new Color('#1b1200'), on);
    });
    spot.intensity = 13 * between(t, 14.6, 15.4) * (1 - between(t, 22.4, 23.4)); spot.color.copy(wait).lerp(good, between(t, PRESS, PRESS + 0.25));

    camera.position.set(path(t, 1), path(t, 2), path(t, 3)); camera.lookAt(path(t, 4), path(t, 5), path(t, 6));
    bloom.strength = 0.5 + 0.35 * Math.exp(-((t - DROP - 0.25) ** 2) * 6);
    composer.render();
    g2.globalAlpha = 1; g2.drawImage(gl, 0, 0);
    // Darker edges, and a soft floor under the words so they stay readable.
    const v = g2.createRadialGradient(W / 2, H * 0.46, H * 0.42, W / 2, H * 0.5, H * 1.12); v.addColorStop(0, 'rgba(4,7,26,0)'); v.addColorStop(1, 'rgba(4,7,26,.72)'); g2.fillStyle = v; g2.fillRect(0, 0, W, H);
    const f = g2.createLinearGradient(0, H * 0.62, 0, H); f.addColorStop(0, 'rgba(4,7,26,0)'); f.addColorStop(1, 'rgba(4,7,26,.8)'); g2.fillStyle = f; g2.fillRect(0, 0, W, H);
    caption(t);
  }
  return { draw };
}
const easeIn = (t: number, a: number, b: number) => clamp((t - a) / (b - a)) ** 2;
