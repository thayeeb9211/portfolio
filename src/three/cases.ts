/**
 * The career story, told with 1,600 blocks: one for each customer call and email handled in 2025.
 *   0  Support: every case is different, so the blocks lie where they fell.
 *   1  Tier 3: the same blocks become one hard problem, opened up until the cause shows.
 *   2  Automation: the same blocks in order, and one fix reaches all of them.
 */
import { DynamicDrawUsage, Fog, InstancedMesh, Matrix4, Quaternion, Euler, type MeshStandardMaterial } from 'three';
import { box, candy, clamp, Color, colour, contact, daylight, dispose, ease, lerp, makeRenderer, Mesh, noise, PerspectiveCamera, PlaneGeometry, plastic, Scene, solid, Vector3 } from './studio';

export const COUNT = 1600;
const SIDE = 40, S = 0.3;
export interface CasesScene { resize(w: number, h: number, centred?: boolean): void; setProgress(p: number): void; update(dt: number): void; render(): void; quality(ratio: number): void; settled(): boolean; dispose(): void }

export function createCases(canvas: HTMLCanvasElement): CasesScene {
  const renderer = makeRenderer(canvas), scene = new Scene(), camera = new PerspectiveCamera(30, 1, 0.5, 140);
  scene.background = new Color(colour.wall); scene.fog = new Fog(colour.wall, 26, 62);
  daylight(scene, renderer, 13);
  const floor = new Mesh(new PlaneGeometry(220, 160), plastic(colour.floor, 0.9)); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const material = plastic('#ffffff', 0.4), blocks = new InstancedMesh(box(S, S, S, 0.055, 2), material, COUNT);
  blocks.castShadow = blocks.receiveShadow = true; blocks.frustumCulled = false; blocks.instanceMatrix.setUsage(DynamicDrawUsage); scene.add(blocks);
  const core = solid(box(0.86, 0.86, 0.86, 0.16, 5), candy(colour.fault)); scene.add(core);
  const coreMat = core.material as MeshStandardMaterial; coreMat.emissive = new Color(colour.fault);
  const pool = contact(9, 9, 0); scene.add(pool); const poolMat = pool.material as { opacity: number };

  type Pose = { p: Vector3; q: Quaternion };
  const A: Pose[] = [], B: Pose[] = [], C: Pose[] = [], delay: number[] = [], tint: Color[] = [], ring: number[] = [];
  const greys = ['#f6f7fa', '#e6e9f0', '#ccd3df', '#aab3c4', '#8892a8'].map((c) => new Color(c)), fault = new Color(colour.fault), good = new Color(colour.recovered), blue = new Color(colour.cobalt), deep = new Color('#1a35bd');
  for (let i = 0; i < COUNT; i++) {
    const col = i % SIDE, row = Math.floor(i / SIDE), n = noise(i), m = noise(i, 2), k = noise(i, 3);
    const a = i * 2.39996 + (m - 0.5) * 0.02, r = 0.236 * Math.sqrt(i + 2) + (n - 0.5) * 0.1; // spread evenly, so blocks never overlap
    const lying = k > 0.72 ? (noise(i, 5) - 0.5) * 0.5 : 0;
    A.push({ p: new Vector3(Math.cos(a) * r * 1.15, S / 2 + Math.abs(lying) * 0.12, Math.sin(a) * r * 0.86), q: new Quaternion().setFromEuler(new Euler(lying, noise(i, 4) * Math.PI, lying * 0.6)) });
    // Ten by ten by sixteen, split into four slabs that lift apart around the cause.
    const x = i % 10, z = Math.floor(i / 10) % 10, y = Math.floor(i / 100), slab = Math.floor(y / 4), step = S + 0.018;
    B.push({ p: new Vector3((x - 4.5) * step, 0.5 + y * step + slab * 0.5 + (slab > 1 ? 0.75 : 0), (z - 4.5) * step), q: new Quaternion().setFromEuler(new Euler(0, (slab - 1.5) * 0.2, 0)) });
    B[i]!.p.applyAxisAngle(new Vector3(0, 1, 0), (slab - 1.5) * 0.2);
    const cx = (col - 19.5) * 0.43, cz = (row - 19.5) * 0.43;
    C.push({ p: new Vector3(cx, S / 2 + 0.01, cz), q: new Quaternion() });
    ring.push(Math.hypot(cx, cz)); delay.push(noise(i, 6) * 0.45);
    tint.push(k < 0.1 ? fault.clone() : greys[Math.floor(noise(i, 7) * 5)]!.clone());
  }

  let ratio = Math.min(devicePixelRatio || 1, 1.6), target = 0, p = 0, time = 0, wave = 0, first = true, settledAt = -1;
  const M = new Matrix4(), P = new Vector3(), Q = new Quaternion(), one = new Vector3(1, 1, 1), tone = new Color(), tone2 = new Color();
  const cams = [ // position, look-at point, one for each stage
    [new Vector3(3.5, 3.4, 13.5), new Vector3(0, 0.7, 0)], [new Vector3(8.6, 6.2, 15.6), new Vector3(0, 3.7, 0)], [new Vector3(8.2, 10.4, 15.5), new Vector3(0, 0.1, 0)],
  ] as const;
  let small = false;

  const draw = () => {
    const ab = clamp(p), bc = clamp(p - 1);
    for (let i = 0; i < COUNT; i++) {
      const d = delay[i]!, u = ease((ab - d) / 0.55), v = ease((bc - d) / 0.55), a = A[i]!, b = B[i]!, c = C[i]!;
      if (v > 0) { P.lerpVectors(b.p, c.p, v); P.y += Math.sin(v * Math.PI) * (0.6 + d * 2); Q.slerpQuaternions(b.q, c.q, v); }
      else { P.lerpVectors(a.p, b.p, u); P.y += Math.sin(u * Math.PI) * (0.5 + d * 2.4); Q.slerpQuaternions(a.q, b.q, u); }
      const reached = clamp((wave - ring[i]!) * 1.6);
      if (v >= 1) P.y += Math.exp(-((wave - ring[i]!) ** 2) * 1.8) * 0.34;
      M.compose(P, Q, one); blocks.setMatrixAt(i, M);
      const slab = Math.floor(Math.floor(i / 100) / 4);
      tone.copy(tint[i]!).lerp(slab % 2 ? deep : blue, u);
      if (v > 0) tone.lerp(tone2.set('#d5dbe6'), v).lerp(good, reached * v);
      blocks.setColorAt(i, tone);
    }
    blocks.instanceMatrix.needsUpdate = true; if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;
    const show = ease((ab - 0.55) / 0.4) * (1 - ease(bc / 0.35));
    core.visible = show > 0.01; core.scale.setScalar(Math.max(show, 0.001)); core.position.set(0, 3.98, 0); core.rotation.set(0.35, time * 0.35, 0.2);
    coreMat.emissiveIntensity = 0.35 + 0.2 * Math.sin(time * 2.2); poolMat.opacity = show * 0.5;
    const s = p <= 1 ? ease(ab) : ease(bc), from = cams[p <= 1 ? 0 : 1]!, to = cams[p <= 1 ? 1 : 2]!, far = small ? 1.32 : 1;
    P.lerpVectors(from[1], to[1], s); camera.position.lerpVectors(from[0], to[0], s).sub(P).multiplyScalar(far).add(P);
    camera.lookAt(P);
  };
  return {
    resize(w, h, centred = false) {
      renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
      camera.aspect = w / h; small = w < 993; camera.fov = small ? 40 : 34;
      // Leave room for the words: they sit on the left on wide screens and at the foot on narrow ones.
      if (centred) camera.clearViewOffset(); else if (small) camera.setViewOffset(w, h, 0, h * 0.13, w, h); else camera.setViewOffset(w, h, -w * 0.17, 0, w, h);
      camera.updateProjectionMatrix(); draw();
    },
    setProgress(x) { target = clamp(x, 0, 2); if (first) { p = target; first = false; } },
    update(dt) {
      const s = Math.min(dt, 0.05); time += s; p = lerp(p, target, 1 - Math.exp(-s * 5)); if (Math.abs(p - target) < 0.0005) p = target;
      if (p > 1.72) wave = Math.min(wave + s * 4.2, 16); else wave = Math.max(0, wave - s * 30);
      settledAt = p === target && (p < 0.02 || (p === 2 && wave >= 16)) ? 1 : -1;
      draw();
    },
    quality(r) { ratio = Math.min(ratio, r); },
    settled: () => settledAt > 0,
    render: () => renderer.render(scene, camera),
    dispose() { dispose(scene); blocks.dispose(); scene.environment?.dispose(); renderer.dispose(); },
  };
}
