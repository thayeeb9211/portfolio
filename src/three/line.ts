/**
 * The hero scene: a small workshop line that does what T3X does.
 * Grey cases are unknown. The scanner finds the fault (red). The barrier holds each one until a person approves.
 * After that it is recovered (green). Nothing passes the barrier unless the visitor presses Approve.
 */
import { Fog, type MeshStandardMaterial } from 'three';
import { box, brace, candy, clamp, Color, colour, contact, daylight, dispose, ease, floorText, Group, lerp, makeRenderer, Mesh, PerspectiveCamera, PlaneGeometry, plastic, prompt, Scene, solid, tick, Vector3 } from './studio';

const SCAN = -2.6, GATE = 2.6, FIX = 6.6, GAP = 2.05, HOLD = GATE - 1.05, SPEED = 2.3;
interface Case { mesh: Mesh; material: MeshStandardMaterial; shadow: Mesh; x: number; approved: boolean }

export interface LineScene {
  /** `clear` is how far down the words reach, and `card` the height of the Approve card, in pixels. The scene keeps below both. */
  resize(width: number, height: number, clear?: number, card?: number): void;
  update(seconds: number): void;
  render(): void;
  quality(ratio: number): void;
  approve(): boolean;
  waiting(): boolean;
  pointer(x: number, y: number): void;
  /** Where the barrier is on screen, 0 to 1, so the Approve button can sit beside it. */
  gatePoint(): { x: number; y: number };
  dispose(): void;
}

export function createLine(canvas: HTMLCanvasElement): LineScene {
  const renderer = makeRenderer(canvas), scene = new Scene(), camera = new PerspectiveCamera(27, 1, 0.5, 120);
  scene.background = new Color(colour.wall); scene.fog = new Fog(colour.wall, 24, 58);
  daylight(scene, renderer, 15);

  const floor = new Mesh(new PlaneGeometry(200, 120), plastic(colour.floor, 0.9)); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const shell = plastic(colour.shell), steel = plastic(colour.steel, 0.5), cobalt = candy(colour.cobalt);

  // The belt, with rollers showing along the front edge.
  const BY = 0.62; // height of the belt surface
  scene.add(solid(box(46, 0.3, 1.9, 0.14), shell, 0, BY - 0.15));
  const roller = box(0.16, 0.16, 1.62, 0.07, 2);
  const rollers = new Group(); for (let i = -54; i <= 54; i++) { const m = new Mesh(roller, steel); m.position.set(i * 0.41, BY - 0.02, 0); m.receiveShadow = true; rollers.add(m); } scene.add(rollers);
  for (let x = -21; x <= 21; x += 4.2) scene.add(solid(box(0.3, 0.5, 1.5, 0.08, 2), steel, x, 0.24));
  const under = contact(48, 3.6, 0.42); scene.add(under);

  // Scanner: a rounded arch with a lit inner band.
  const arch = (w: number, h: number, depth: number, m: MeshStandardMaterial) => {
    const g = new Group(), t = 0.42;
    g.add(solid(box(depth, h, t, 0.18), m, 0, h / 2, w / 2), solid(box(depth, h, t, 0.18), m, 0, h / 2, -w / 2), solid(box(depth, t, w + t, 0.18), m, 0, h - t / 2, 0));
    const c = contact(depth * 2.6, w * 1.9, 0.4); g.add(c);
    return g;
  };
  const scanner = arch(2.7, 3.1, 1.15, shell); scanner.position.x = SCAN; scene.add(scanner);
  const beamMat = plastic('#9fb0ff', 0.3); beamMat.emissive = new Color(colour.cobalt); beamMat.emissiveIntensity = 0.9;
  const beam = solid(box(0.12, 0.12, 2.3, 0.05, 2), beamMat, SCAN, 2.55); beam.castShadow = false; scene.add(beam);
  scanner.add(solid(box(1.2, 0.2, 2.2, 0.08), cobalt, 0, 3.12, 0));

  // Barrier: the one place where a person decides.
  const gate = new Group(); gate.position.set(GATE, 0, 1.55); scene.add(gate);
  gate.add(solid(box(0.72, 1.75, 0.72, 0.2), shell, 0, 0.87), contact(1.9, 1.9, 0.42));
  const lampMat = plastic(colour.waiting, 0.3); lampMat.emissive = new Color(colour.waiting); lampMat.emissiveIntensity = 0.55;
  const lamp = solid(box(0.5, 0.34, 0.5, 0.15), lampMat, 0, 1.92); gate.add(lamp);
  const arm = new Group(); arm.position.set(0, 1.36, 0); gate.add(arm);
  const bar = solid(box(0.24, 0.24, 3.5, 0.11), shell, 0, 0, -1.6); arm.add(bar);
  for (let i = 0; i < 3; i++) arm.add(solid(box(0.26, 0.26, 0.42, 0.1), candy(colour.waiting), 0, 0, -0.95 - i * 0.95));

  // Recovery station.
  const fixer = arch(2.9, 2.75, 1.9, cobalt); fixer.position.x = FIX; scene.add(fixer);
  const face = tick(plastic('#ffffff', 0.35), 0.14); face.scale.setScalar(0.8); face.rotation.x = -0.35; face.position.set(FIX, 3.35, 0.3); scene.add(face);

  for (const [t, x] of [['Scan', SCAN], ['Approve', GATE], ['Recover', FIX]] as const) { const f = floorText(t, 0.95); f.position.set(x + (t === 'Approve' ? -0.1 : 0), 0.014, 3.05); scene.add(f); }

  // Floating shapes from everyday work: code, a prompt, a passing test.
  const floaters: { o: Group; x: number; y: number; k: number }[] = [];
  const float = (o: Group, x: number, y: number, z: number, s: number, ry: number, rz: number) => { o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.set(0.12, ry, rz); scene.add(o); floaters.push({ o, x, y, k: floaters.length }); };
  const braces = new Group(), left = brace(cobalt), right = brace(cobalt, true); left.position.x = -0.98; right.position.x = 0.98;
  const dot = solid(box(0.42, 0.42, 0.42, 0.13), candy(colour.waiting)); dot.rotation.set(0.5, 0.6, 0); braces.add(left, right, dot);
  float(braces, 7.3, 5.6, -2.6, 0.86, 0.35, 0.1);
  float(prompt(plastic(colour.ink, 0.35)), 3.0, 4.75, -4.5, 0.74, 0.5, -0.08);
  const pass = new Group(); pass.add(solid(box(1.5, 1.5, 0.42, 0.2), candy(colour.recovered))); const pt = tick(plastic('#ffffff', 0.35), 0.13); pt.position.z = 0.26; pt.scale.setScalar(0.85); pass.add(pt);
  float(pass, 8.7, 3.45, -2.9, 0.7, 0.25, -0.12);

  const geometry = box(1.12, 1.12, 1.12, 0.2, 5), cUnknown = new Color(colour.unknown), cFault = new Color(colour.fault), cGood = new Color(colour.recovered);
  const cases: Case[] = [];
  const add = (x: number, approved = false) => {
    const material = candy(colour.unknown), mesh = solid(geometry, material, x, BY + 0.56), shadow = contact(1.9, 1.7, 0.4);
    shadow.position.y = BY + 0.075; scene.add(mesh, shadow); cases.push({ mesh, material, shadow, x, approved });
  };
  add(9.2, true); for (let i = 0; i < 6; i++) add(HOLD - i * GAP - (i > 2 ? 0.9 : 0));

  let ratio = Math.min(devicePixelRatio || 1, 1.75), open = 0, target = 0, time = 0, px = 0, py = 0, cx = 0, cy = 0, base = new Vector3(), look = new Vector3();
  const lead = () => cases.find((c) => !c.approved);
  const isWaiting = () => { const c = lead(); return !!c && Math.abs(c.x - HOLD) < 0.02 && open < 0.4; };

  const place = () => {
    for (const c of cases) {
      c.mesh.position.x = c.shadow.position.x = c.x;
      const found = clamp((c.x - SCAN + 0.3) / 0.6), fixed = clamp((c.x - FIX + 0.3) / 0.6);
      c.material.color.copy(cUnknown).lerp(cFault, found).lerp(cGood, fixed);
    }
    arm.rotation.x = ease(open) * 1.25;
    lampMat.color.set(open > 0.3 ? colour.recovered : colour.waiting); lampMat.emissive.copy(lampMat.color);
    beam.position.y = 1.2 + 0.75 * (1 + Math.sin(time * 1.9)) * 0.9;
    for (const f of floaters) { f.o.position.y = f.y + Math.sin(time * 0.7 + f.k * 1.7) * 0.13; f.o.rotation.z += Math.sin(time * 0.5 + f.k) * 0.0006; }
    camera.position.set(base.x + cx * 0.9, base.y - cy * 0.35, base.z); camera.lookAt(look.x + cx * 0.15, look.y, look.z);
  };

  return {
    resize(w, h, clear = 0, card = 0) {
      renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
      const wide = w / h; camera.aspect = wide;
      // Keep the same width of the line in view, and hold the horizon at a fixed height, whatever the window shape.
      const small = wide < 1.3 && w < 993, half = Math.tan(((small ? 13.5 : 20.5) * Math.PI) / 180) / wide, horizon = small ? 0.17 : 0.272;
      camera.fov = (Math.atan(half) * 360) / Math.PI;
      floaters.forEach((f, i) => { f.o.position.x = small && i === 0 ? f.x - 3.2 : f.x; f.o.visible = i === 0 || (!small && (i === 2 || w >= 1200)); }); // only what fits
      base.set(14.5, small ? 7.4 : 6.6, 19.5);
      const aim = small ? new Vector3(2.9, 0, 0.6) : new Vector3(1.15, 0, -1), run = Math.hypot(aim.x - base.x, aim.z - base.z);
      look.set(aim.x, base.y - run * (1 - 2 * horizon) * half, aim.z);
      camera.clearViewOffset(); camera.updateProjectionMatrix(); place(); camera.updateMatrixWorld();
      if (clear) {
        const down = (x: number, y: number, z: number) => ((1 - new Vector3(x, y, z).project(camera).y) / 2) * h;
        const shift = Math.max(0, clear + 12 - down(SCAN, 3.35, -1.3), clear + 14 + card - down(GATE, 2.35, 1.55));
        if (shift) camera.setViewOffset(w, h, 0, -shift, w, h);
      }
    },
    update(dt) {
      const step = Math.min(dt, 0.05); time += step;
      open += clamp(target - open, -step * 1.7, step * 2.6);
      const l = lead();
      const passing = cases.some((c) => c.approved && c.x > HOLD - 0.3 && c.x < GATE + 1.3);
      if (!passing && target === 1 && l && !cases.some((c) => c.approved && c.x < GATE + 1.3)) target = 0;
      let limit = Infinity;
      for (const c of [...cases].sort((a, b) => b.x - a.x)) {
        let goal = limit;
        if (!c.approved) goal = Math.min(goal, HOLD); else if (c.x < GATE + 0.6 && open < 0.75) goal = Math.min(goal, c.x);
        c.x = Math.min(c.x + SPEED * step, Math.max(goal, c.x)); limit = c.x - GAP;
      }
      const gone = cases.findIndex((c) => c.x > 19);
      if (gone >= 0) { const c = cases.splice(gone, 1)[0]!; c.x = Math.min(...cases.map((k) => k.x)) - GAP - 0.9; c.approved = false; cases.push(c); }
      cx = lerp(cx, px, 1 - Math.exp(-step * 3)); cy = lerp(cy, py, 1 - Math.exp(-step * 3));
      place();
    },
    render: () => renderer.render(scene, camera),
    quality(r) { ratio = Math.min(ratio, r); },
    approve() { const c = lead(); if (!c || !isWaiting()) return false; c.approved = true; target = 1; return true; },
    waiting: isWaiting,
    pointer(x, y) { px = x; py = y; },
    gatePoint() { const v = new Vector3(GATE, 2.35, 1.55).project(camera); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 }; },
    dispose() { dispose(scene); scene.environment?.dispose(); renderer.dispose(); },
  };
}
