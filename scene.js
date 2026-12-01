// Snowy Village: a papercraft pop-up world, built on the papercraft kit's fixed harness (harness.js) and lib/.
//
// PAPER SPEC
// BRIEF    a snowy village, pop-up: winter, late afternoon, snow lying and falling, warm lit windows, calm and cosy
// SUBJECT  a hamlet of coloured cottages along a trodden lane that winds up to a chapel with a steeple; a frozen pond
//          to the left; a child in a red coat on the lane, lantern in hand. The eye goes to the child, then the chapel
// STOCK    cool white cardstock (#eef1f6), quiet fibre; snow caps as a separate cut layer on every piece
// PALETTE  ground snow #e6e9ef / #d6dce7, drift shade #b9c4d8, lane #d3cfc8, ice #a9c2d6; lead = painted cottages
//          berry #a8423a, mustard #c98f34, slate #4d6f86, moss #6c7d4a, plum #7a4a5e; spruce #2f5d52; accents warm
//          window amber #ffc45a and holly red #c8302c; ink #2e2a3a; shadow tint lilac-blue #6c84b0; haze #c4cddf
// LIGHT    warm-white low winter sun from the left (az ~55 deg off axis, elev ~32 deg), cold blue fill ~1/3,
//          lilac-blue shadows, windows and lamps glowing softly
// LENS     harness default: fov ~28, pitch 47, sharp band ~40 %, blurred pines across the bottom edge
// FORMAT   16:9 1600x900 review; works at other aspects through the harness
// GROUND   printed snow: washes, wind drifts with blue shadow strokes, a trodden lane with sled tracks and footprints,
//          a frozen pond with skate trails
// LAYOUT   the lane bottom right -> top left (bends twice in frame); cottages either side, chapel at its head,
//          pond left of centre, spruce woods round the edge, snow drifts in the clearings
// MOTION   hinge rise with overshoot (harness), gentle sway on trees only
// LIFE     falling snow, chimney smoke, a few dark birds crossing, rabbits and a fox that bound from the child,
//          deer grazing at the wood edge
// TYPES    cottages and chapel = box folds; steeple = prism fold with pyramid roof; spruces / frost trees = slotted
//          crosses; drifts = nested layered sails; props and critters = printed cards; hero = 3D card model
// SOUND    harness default paper flaps + soft steps
// BANNED   grey shadows, glossy ice, pure white clipping, saturated green, stamped clones
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, clusterLayout, boxFold, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';

// ---- 1. palette ------------------------------------------------------------------------------------------------
const C = {
  snow: '#e6e9ef', snowB: '#d8dee8', snowW: '#eef0f3', snowShadow: '#b9c4d8', lane: '#d3cfc8', laneDeep: '#b3ab9f',
  ice: '#a9c2d6', iceDeep: '#86a5c0', card: '#f1f3f7', cardShade: '#c3cddf',
  pine: '#2f5d52', pineB: '#3c6b5c', frost: '#8fa5a8', trunk: '#5a3e2c',
  berry: '#a8423a', mustard: '#c98f34', slate: '#4d6f86', moss: '#6c7d4a', plum: '#7a4a5e',
  timber: '#4e3426', stone: '#9e958d', cream: '#f2e8d6', window: '#ffc45a', ink: '#2e2a3a',
  holly: '#2f5a3e', red: '#c8302c', wood: '#9a6a42', grass: '#b99a5a', hill: '#c3cddd',
};
const S = P2.shade, MIX = P2.mix, A = P2.rgba, D = P2.draw2;
const COOL = 'rgba(52,64,108,0.38)';          // the soft shadow a snow layer drops on what lies under it
const SNOWL = { shadowColor: COOL, lipColor: '#ffffff', shadeColor: '#5a6a94' };

// the leading line: a trodden lane from the bottom right up to the chapel at the top left, bending as it climbs
const laneX = (z) => 3 + z * 0.62 + Math.sin(z * 0.14 + 0.5) * 2.6 + Math.sin(z * 0.23 + 1.7) * 2.2;
const HERO_AT = [laneX(3) + 0.3, 3];
const POND = { x: laneX(-7) - 11.5, z: -7, rx: 6.4, rz: 3.5 };
const inPond = (x, z, k = 1) => ((x - POND.x) / (POND.rx * k)) ** 2 + ((z - POND.z) / (POND.rz * k)) ** 2 < 1;
const pondPts = (k) => Array.from({ length: 44 }, (_, i) => { const a = i / 44 * Math.PI * 2, w = 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5 + 2); return [POND.x + Math.cos(a) * POND.rx * k * w, POND.z + Math.sin(a) * POND.rz * k * w]; });

const H = createHarness({
  ground: C.snow, stock: '#eef1f6',
  view: { pitch: 47, dist: 66, target: [2, 1.5, -6] }, bounds: { x0: -64, x1: 64, z0: -62, z1: 38 }, play: true,
  walkArea: { x0: -18, x1: 22, z0: -26, z1: 7 }, camBox: { x0: -1, x1: 5, z0: -8, z1: -4 }, subject: HERO_AT,
  moods: { ...MOODS, snow: { key: '#fbe6cf', ki: 3.0, dir: [-0.8, 0.66, 0.55], fill: '#a9bde0', fi: 1.05, sky: '#e2e9f6', skyG: '#8d97b2', si: 0.55,
    leak: '#6c84b0', glow: 0.9, lamp: 3.5,
    post: { exposure: 0.9, tint: [0.99, 1.0, 1.02], saturation: 1.0, haze: '#c4cddf', shadowTint: '#3a4a7a' } } },
  mood: 'snow',
});
const { walk, flags } = H;
let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

// ---- 2. the printed ground: snow washes, wind drifts, the lane, the frozen pond ----------------------------------
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  washes([C.snow, C.snowW, C.snowB, C.snow, '#e4e3e6']);
  // wind-blown drift lines: long soft blue-lilac strokes with a pale crest on their windward side
  for (let k = 0; k < 90; k++) {
    const x = H.bounds.x0 + rnd() * (H.bounds.x1 - H.bounds.x0), z = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0), L = (2 + rnd() * 5) * ppu, a = -0.35 + (rnd() - 0.5) * 0.3, bend = (rnd() - 0.5) * 0.6 * ppu;
    if (inPond(x, z, 1.2)) continue;
    g.save(); g.translate(X(x), Z(z)); g.rotate(a); g.lineCap = 'round';
    g.strokeStyle = A(C.snowShadow, 0.28); g.lineWidth = (0.35 + rnd() * 0.3) * ppu;
    g.beginPath(); g.moveTo(-L / 2, 0); g.quadraticCurveTo(0, bend, L / 2, 0); g.stroke();
    g.strokeStyle = A('#ffffff', 0.55); g.lineWidth = 0.12 * ppu;
    g.beginPath(); g.moveTo(-L / 2.4, -0.25 * ppu); g.quadraticCurveTo(0, bend - 0.25 * ppu, L / 2.4, -0.25 * ppu); g.stroke();
    g.restore();
  }
  // the frozen pond: a torn snow rim, ice, a deeper middle, skate trails curling over it
  torn(pondPts(1.13), '#f3f5f9', 'rgba(255,255,255,0.8)'); torn(pondPts(1.0), C.ice, 'rgba(240,246,252,0.6)'); torn(pondPts(0.62), A(C.iceDeep, 0.45), 'rgba(0,0,0,0)');
  g.lineCap = 'round';
  for (let k = 0; k < 16; k++) {
    const a = rnd() * 6.283, r = 0.2 + rnd() * 0.6, x = POND.x + Math.cos(a) * POND.rx * r, z = POND.z + Math.sin(a) * POND.rz * r, R = (0.8 + rnd() * 1.6) * ppu;
    g.strokeStyle = A('#f4f8fc', 0.7); g.lineWidth = 0.07 * ppu; g.beginPath(); g.ellipse(X(x), Z(z), R * 1.6, R * 0.6, rnd(), rnd() * 3, rnd() * 3 + 2.5); g.stroke();
  }
  for (let k = 0; k < 10; k++) { const a = rnd() * 6.283, r = 0.85 + rnd() * 0.1, x = POND.x + Math.cos(a) * POND.rx * r, z = POND.z + Math.sin(a) * POND.rz * r;
    g.fillStyle = A('#f6f8fb', 0.9); g.beginPath(); g.ellipse(X(x), Z(z), (0.5 + rnd() * 0.6) * ppu, 0.25 * ppu, a, 0, 7); g.fill(); }   // snow blown onto the ice edge
  // the lane: trodden snow, a little warmer and greyer, with two sled tracks and footprints
  torn(band(laneX, (z) => 1.7 + Math.sin(z * 0.45) * 0.15), C.lane, 'rgba(250,250,252,0.8)');
  ribbon(laneX, 1.0, A('#e2ded8', 0.55), undefined, undefined, 0.2);
  for (const off of [-0.45, 0.45]) ribbon((z) => laneX(z) + off + Math.sin(z * 0.3) * 0.1, 0.12, A(C.laneDeep, 0.75), undefined, undefined, 0.05);
  for (const sd of [-1, 1]) ribbon((z) => laneX(z) + sd * (1.85 + Math.sin(z * 0.5) * 0.12), 0.4, A('#f7f8fb', 0.75), undefined, undefined, 0.15);   // a soft banked snow edge
  for (let z = H.bounds.z0, i = 0; z < H.bounds.z1; z += 0.55, i++) {   // footprints up the lane
    const x = laneX(z) + (i % 2 ? 0.95 : 1.35) + Math.sin(z * 0.7) * 0.1;
    g.fillStyle = A(C.laneDeep, 0.55); g.beginPath(); g.ellipse(X(x), Z(z), 0.11 * ppu, 0.19 * ppu, 0.2, 0, 7); g.fill();
  }
  drifts((x, y) => {                                                  // snow sparkle, blue tufts and a few dry grass ticks
    const q = rnd();
    if (q < 0.55) { g.fillStyle = A('#ffffff', 0.8); g.beginPath(); g.arc(x, y, 1.6 + rnd() * 1.5, 0, 7); g.fill(); }
    else if (q < 0.88) { g.strokeStyle = A('#9fb0cb', 0.55); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 3, y); g.quadraticCurveTo(x, y - 2.5, x + 3, y); g.stroke(); }
    else { g.strokeStyle = A(C.grass, 0.8); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 4); g.stroke(); }
  });
});

// ---- 3. the pieces: outlines + layered prints, all designed for this snowy world ---------------------------------
let rnd = P2.rng(101);
const between = (a, b) => a + rnd() * (b - a);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const mound = (w, h, lobes = 7, depth = 0.18) => P2.shape.mound(rnd, { w, h, lobes, depth });
// a wavy snow cap laid over the top of any outline: everything above y = cut (with a wobbly lower edge) in snow white
const snowCap = (P, { from = 0.62, wob = 0.05, col = C.card } = {}) => {
  const { box } = P, y0 = box.y0 + box.h * from;
  P.layer((g) => { g.beginPath(); g.moveTo(box.x0 - 1, box.y1 + 1); g.lineTo(box.x0 - 1, y0);
    for (let i = 0; i <= 24; i++) { const t = i / 24, x = box.x0 + t * box.w; g.lineTo(x, y0 - Math.abs(Math.sin(t * Math.PI * 4.3 + box.w)) * box.h * wob * 2 + box.h * wob); }
    g.lineTo(box.x1 + 1, box.y1 + 1); g.closePath(); g.fill(); }, col, { ...SNOWL, lip: 1, depth: 0.9 });
  P.marks('dot', { color: '#ffffff', alpha: 0.6, size: 0.03, density: 0.25, region: { ...box, y0 } });
};

// --- spruce: four drooping tiers, each with snow lying along its upper edges ---
function spruceGeom(w, h, n = 4) {
  const tw = w * 0.13, th = h * 0.1, tiers = [];
  for (let i = 0; i < n; i++) {
    const yb = th + (h - th) * (i / n) * 0.84, wi = w * (1 - (i / n) * 0.72) * (0.95 + rnd() * 0.08), droop = h * 0.035;
    tiers.push({ yb, tipX: wi / 2, tipY: yb - droop });
  }
  for (let i = 0; i < n; i++) tiers[i].notchX = i < n - 1 ? tiers[i + 1].tipX * 0.32 : 0, tiers[i].notchY = i < n - 1 ? tiers[i + 1].yb : h;
  const right = [[tw / 2, 0], [tw / 2, th * 0.98]];
  tiers.forEach((t) => { right.push([t.tipX, t.tipY]); right.push([t.notchX, t.notchY]); });
  right.pop(); right.push([0, h]);
  const left = right.slice(0, -1).reverse().map(([x, y]) => [-x, y]);
  return { pts: right.concat(left), tiers, tw, th };
}
const sprucePrint = (geo, col) => (P) => {
  const { box } = P;
  P.gradient(S(col, 0.06), S(col, -0.14), 0.4); P.felt(0.4);
  P.layer((g) => { g.fillRect(-geo.tw / 2, -1, geo.tw, geo.th * 1.6); }, C.trunk, { lip: 0.6 });
  // each tier a lighter step on its lit (left) half: value steps read as layered branches
  P.layer((g) => { geo.tiers.forEach((t) => { g.beginPath(); g.moveTo(-t.tipX * 0.92, t.tipY + 0.05); g.lineTo(-t.notchX, t.notchY); g.lineTo(t.tipX * 0.1, t.notchY - (t.notchY - t.tipY) * 0.25); g.lineTo(t.tipX * 0.05, t.tipY + (t.notchY - t.tipY) * 0.12); g.closePath(); g.fill(); }); }, S(col, 0.14), { lip: 0.8 });
  P.marks('tick', { color: S(col, -0.35), alpha: 0.45, size: 0.06, angle: 0.4 });
  // the snow: a band under each tier's upper edges with a scalloped lower edge
  const th = box.h * 0.04;
  P.layer((g) => { geo.tiers.forEach((t) => {
    const at = (s) => s < 0.5 ? [-t.tipX + (t.tipX - t.notchX) * s * 2, t.tipY + (t.notchY - t.tipY) * s * 2] : [t.notchX + (t.tipX - t.notchX) * (s - 0.5) * 2, t.notchY + (t.tipY - t.notchY) * (s - 0.5) * 2];
    const N = 20; g.beginPath();
    for (let i = 0; i <= N; i++) { const [x, y] = at(i / N); (i ? g.lineTo : g.moveTo).call(g, x * 1.03, y + th * 0.5); }
    for (let i = N; i >= 0; i--) { const [x, y] = at(i / N); g.lineTo(x * 0.97, y - th * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.3)))); }
    g.closePath(); g.fill(); }); }, C.card, { ...SNOWL, depth: 0.8 });
  P.innerShade(S(col, -0.6), { alpha: 0.35, blurPx: 8 });
};
const spruce = (h = between(7.5, 10)) => { const geo = spruceGeom(h * between(0.52, 0.6), h, 4); return [P2.roughen(geo.pts, rnd, { amp: 0.04 }), sprucePrint(geo, rnd() < 0.6 ? C.pine : C.pineB)]; };
const fir = (h = between(5, 6.5)) => { const geo = spruceGeom(h * 0.78, h, 3); return [P2.roughen(geo.pts, rnd, { amp: 0.04 }), sprucePrint(geo, C.pineB)]; };

// --- frost tree: a round crown of rime-blue leaves on a stalk trunk, clumps of snow and red rowan berries ---
const frostTree = () => {
  const h = between(6.5, 8), w = h * 0.72;
  const pts = P2.shape.radial(rnd, { cx: 0, cy: h * 0.62, rx: w / 2, ry: h * 0.37, lobes: 7, depth: 0.16, stalk: { w: w * 0.13, base: 0 } });
  return [P2.roughen(pts, rnd, { amp: 0.04 }), (P) => {
    const { box } = P;
    P.gradient(S(C.frost, 0.08), S(C.frost, -0.16), 0.5); P.felt(0.4);
    P.layer((g) => { g.fillRect(-w * 0.065, -1, w * 0.13, h * 0.32); g.beginPath(); g.moveTo(0, h * 0.28); g.lineTo(-w * 0.24, h * 0.5); g.lineTo(-w * 0.2, h * 0.53); g.lineTo(w * 0.03, h * 0.36); g.closePath(); g.fill(); }, C.trunk, { lip: 0.6 });
    P.layer((g) => { for (let k = 0; k < 5; k++) D.ell(g, -w * 0.12 + (k % 3 - 1) * w * 0.16, h * (0.56 + (k % 2) * 0.16), w * 0.17, h * 0.1); }, S(C.frost, 0.16), { lip: 0.9 });
    P.layer((g) => { for (let k = 0; k < 18; k++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 0.8; P2.fillLeaf(g, Math.cos(a) * w * 0.4 * r, h * 0.62 + Math.sin(a) * h * 0.3 * r, w * 0.16, a, 0.42); } }, S(C.frost, -0.22), { lip: 0.7 });
    P.layer((g) => { for (let k = 0; k < 9; k++) { const x = (rnd() - 0.5) * w * 0.8, y = h * (0.62 + rnd() * 0.3); D.ell(g, x, y, w * 0.08, w * 0.045); } }, C.card, { ...SNOWL, depth: 0.7 });
    P.layer((g) => { for (let k = 0; k < 6; k++) { const x = (rnd() - 0.5) * w * 0.6, y = h * (0.5 + rnd() * 0.3); for (let q = 0; q < 3; q++) D.ell(g, x + (q - 1) * w * 0.035, y - (q % 2) * w * 0.03, w * 0.025, w * 0.025); } }, '#d4502e', { depth: 0.5 });
    snowCap(P, { from: 0.86, wob: 0.03 });
    P.innerShade('#3a4a5e', { alpha: 0.35, blurPx: 8 });
  }];
};

// --- the cottage prints ---
const wallPrint = (col, { wallH, windows = 2, door = false, gable = false, shutter }) => (P) => {
  const { box } = P, W = box.w, cx = (box.x0 + box.x1) / 2;
  P.gradient(S(col, 0.1), S(col, -0.08), 0.5); P.felt(0.35);
  P.draw((g) => { g.strokeStyle = A(S(col, -0.28), 0.35); g.lineWidth = 0.035; for (let x = box.x0 + W / 10; x < box.x1; x += W / 10) { g.beginPath(); g.moveTo(x, 0.4); g.lineTo(x, gable ? box.y1 : wallH); g.stroke(); } });
  P.layer((g) => g.fillRect(box.x0 - 1, -1, W + 2, 0.55), C.stone, { lip: 0.8 });
  P.marks('brick', { color: S(C.stone, -0.4), alpha: 0.5, size: 0.06, region: { x0: box.x0, x1: box.x1, y0: 0, y1: 0.5 } });
  if (!gable) P.layer((g) => { g.fillRect(box.x0, 0.5, 0.22, wallH); g.fillRect(box.x1 - 0.22, 0.5, 0.22, wallH); g.fillRect(box.x0, wallH - 0.26, W, 0.22); }, C.timber, { lip: 0.7 });
  else P.layer((g) => { g.beginPath(); g.moveTo(box.x0, wallH - 0.12); g.lineTo(cx, box.y1 - 0.05); g.lineTo(box.x1, wallH - 0.12); g.lineTo(box.x1, wallH + 0.1); g.lineTo(cx, box.y1 - 0.32); g.lineTo(box.x0, wallH + 0.1); g.closePath(); g.fill(); }, C.timber, { lip: 0.7 });
  const xs = door ? (windows === 2 ? [cx - W * 0.3, cx + W * 0.3] : [cx - W * 0.28]) : windows === 2 ? [cx - W * 0.22, cx + W * 0.22] : [cx];
  const wy = wallH * 0.5, ww = Math.min(0.95, W * 0.2), wh = 1.05;
  P.layer((g) => xs.forEach((x) => { g.fillRect(x - ww / 2 - 0.36, wy - wh / 2, 0.3, wh); g.fillRect(x + ww / 2 + 0.06, wy - wh / 2, 0.3, wh); }), shutter, { lip: 0.8 });
  P.draw((g) => { g.strokeStyle = A(S(shutter, -0.35), 0.7); g.lineWidth = 0.04; xs.forEach((x) => { for (const sx of [x - ww / 2 - 0.21, x + ww / 2 + 0.21]) { g.beginPath(); g.moveTo(sx - 0.08, wy - 0.2); g.lineTo(sx + 0.08, wy + 0.2); g.stroke(); } }); });
  P.layer((g) => xs.forEach((x) => g.fillRect(x - ww / 2 - 0.06, wy - wh / 2 - 0.06, ww + 0.12, wh + 0.12)), C.cream, { lip: 0.8 });
  P.layer((g) => xs.forEach((x) => g.fillRect(x - ww / 2 + 0.05, wy - wh / 2 + 0.05, ww - 0.1, wh - 0.1)), C.window, { lip: 0.3, shadow: 0.6 });
  P.glow((g) => xs.forEach((x) => g.fillRect(x - ww / 2 + 0.05, wy - wh / 2 + 0.05, ww - 0.1, wh - 0.1)));
  P.draw((g) => { g.fillStyle = C.timber; xs.forEach((x) => { g.fillRect(x - 0.03, wy - wh / 2, 0.06, wh); g.fillRect(x - ww / 2, wy - 0.03, ww, 0.06); }); });
  P.layer((g) => xs.forEach((x) => { g.beginPath(); g.ellipse(x, wy + wh / 2 + 0.08, ww / 2 + 0.2, 0.13, 0, Math.PI, 0, true); g.fill(); g.beginPath(); g.ellipse(x, wy - wh / 2 - 0.08, ww / 2 + 0.18, 0.11, 0, Math.PI, 0, true); g.fill(); }), C.card, { ...SNOWL, depth: 0.6 });
  if (gable) { const y = wallH + (box.y1 - wallH) * 0.4; P.layer((g) => D.ell(g, cx, y, 0.32, 0.32), C.cream); P.layer((g) => D.ell(g, cx, y, 0.22, 0.22), C.window, { lip: 0.3 }); P.glow((g) => D.ell(g, cx, y, 0.22, 0.22)); }
  if (door) {
    const dx = windows === 2 ? cx : cx + W * 0.2, dw = 0.95, dh = 1.75;
    P.layer((g) => { g.beginPath(); g.moveTo(dx - dw / 2 - 0.1, 0.45); g.lineTo(dx - dw / 2 - 0.1, dh); g.arc(dx, dh, dw / 2 + 0.1, Math.PI, 0, true); g.lineTo(dx + dw / 2 + 0.1, 0.45); g.closePath(); g.fill(); }, C.cream);
    P.layer((g) => { g.beginPath(); g.moveTo(dx - dw / 2, 0.45); g.lineTo(dx - dw / 2, dh); g.arc(dx, dh, dw / 2, Math.PI, 0, true); g.lineTo(dx + dw / 2, 0.45); g.closePath(); g.fill(); }, S(shutter, -0.15), { lip: 0.7 });
    P.draw((g) => { g.strokeStyle = A(S(shutter, -0.45), 0.6); g.lineWidth = 0.035; for (const o of [-0.22, 0, 0.22]) { g.beginPath(); g.moveTo(dx + o, 0.5); g.lineTo(dx + o, dh + 0.3); g.stroke(); } });
    P.layer((g) => { g.beginPath(); g.arc(dx, dh - 0.1, 0.27, 0, 7); g.arc(dx, dh - 0.1, 0.15, 0, 7, true); g.fill(); }, C.holly, { lip: 0.8 });   // a wreath
    P.layer((g) => { D.ell(g, dx - 0.07, dh - 0.36, 0.07, 0.05); D.ell(g, dx + 0.07, dh - 0.36, 0.07, 0.05); }, C.red, { depth: 0.5 });
    P.draw((g) => { g.fillStyle = '#e8c25a'; g.beginPath(); g.arc(dx + 0.3, 1.05, 0.05, 0, 7); g.fill(); });
  }
  // snow banked against the foot of the wall
  P.layer((g) => { g.beginPath(); g.moveTo(box.x0 - 1, -1); g.lineTo(box.x0 - 1, 0.4); for (let i = 0; i <= 20; i++) { const t = i / 20; g.lineTo(box.x0 + t * W, 0.22 + 0.2 * Math.abs(Math.sin(t * 7 + W))); } g.lineTo(box.x1 + 1, -1); g.closePath(); g.fill(); }, C.card, { ...SNOWL, depth: 0.8 });
  P.innerShade(S(col, -0.6), { alpha: 0.3, blurPx: 8 });
};
// a roof slope: shingles showing only near both ends; a thick snow blanket over the rest
const roofPrint = (col) => (P) => {
  const { box } = P;
  P.gradient(S(col, 0.05), S(col, -0.12), 0); P.marks('scale', { color: S(col, -0.32), alpha: 0.6, size: 0.1 });
  P.layer((g) => { const m = box.h * 0.13; g.beginPath(); g.moveTo(box.x0 - 1, box.y0 + m);
    for (let i = 0; i <= 30; i++) { const t = i / 30; g.lineTo(box.x0 + t * box.w, box.y0 + m - Math.abs(Math.sin(t * 13 + box.w)) * m * 0.7); }
    g.lineTo(box.x1 + 1, box.y1 - m * 0.6);
    for (let i = 30; i >= 0; i--) { const t = i / 30; g.lineTo(box.x0 + t * box.w, box.y1 - m * 0.6 + Math.abs(Math.sin(t * 11 + 2)) * m * 0.4); }
    g.closePath(); g.fill(); }, C.card, { ...SNOWL, depth: 1.1, rim: 0.3, rimColor: '#ffffff' });
  P.draw((g) => { g.strokeStyle = A(C.cardShade, 0.6); g.lineWidth = 0.1; g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const y = box.y0 + box.h * (0.3 + k * 0.14), x = box.x0 + box.w * (0.15 + ((k * 0.37) % 0.6)); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + box.w * 0.12, y + 0.08, x + box.w * 0.25, y); g.stroke(); } });
  P.marks('dot', { color: '#ffffff', alpha: 0.7, size: 0.025, density: 0.2 });
};
function cottage({ x, z, yaw = 0, col, roof, shutter, w = 4.8, d = 3.8, wallH = 3.2, roofH = 2.4, seed = 1, windows = 2 }) {
  const print = H.cardOpts(x, z);
  const node = boxFold({ w, d, wallH, roofH, paper: H.paper, seed, print,
    paints: { front: wallPrint(col, { wallH, windows, door: true, shutter }), gable: wallPrint(col, { wallH, windows: 1, gable: true, shutter }), roof: roofPrint(roof) } });
  const cw = w * 0.13, chH = roofH * 0.7;
  const ch = makeCard(P2.shape.rect(cw, chH), { paper: H.paper, thickness: 0.08, edgeWidth: 0.06, back: 'kraft', seed: seed + 11, folds: ['bottom'], pxPerUnit: print.pxPerUnit ?? 64, effects: print.effects ?? 1,
    paint: (P) => { P.gradient('#a8664a', '#7e4a36', 0.5); P.marks('brick', { color: '#4a2418', alpha: 0.5, size: 0.12 }); snowCap(P, { from: 0.84, wob: 0.03 }); } });
  ch.position.set(w * 0.26 * (seed % 2 ? 1 : -1), -roofH * 0.18, 0); node.userData.ridge.add(ch);
  const h = popup(null, null, { node, height: wallH + roofH, x, z, yaw, solid: Math.max(w, d) * 0.62 });
  LIFE.chimneys.push({ object: ch, offset: [0, chH * 1.02, 0] });
  H.glowing(h.group);
  H.lamp(x + Math.sin(yaw) * (d / 2 + 0.8), 1.6, z + Math.cos(yaw) * (d / 2 + 0.8), 0.6, 7);
  return h;
}

// --- props ---
const snowman = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.card); D.ell(g, 0, 0.62, 0.66, 0.6); D.ell(g, 0, 1.55, 0.48, 0.44); D.ell(g, 0, 2.28, 0.34, 0.33);
  g.fillStyle = ink(C.trunk); D.poly(g, [[0.4, 1.7], [1.05, 2.1], [1.1, 2.02], [0.44, 1.6]]); D.poly(g, [[-0.4, 1.7], [-1.0, 1.95], [-1.02, 1.86], [-0.44, 1.6]]);
  g.fillStyle = ink(C.red); D.rect(g, -0.38, 1.9, 0.76, 0.17, 0.06); D.rect(g, 0.12, 1.45, 0.17, 0.5, 0.05);
  g.fillStyle = ink('#2a2633'); D.rect(g, -0.4, 2.52, 0.8, 0.09, 0.03); D.rect(g, -0.26, 2.58, 0.52, 0.5, 0.04);
  g.fillStyle = ink(C.red, 'print'); D.rect(g, -0.26, 2.64, 0.52, 0.08);
  g.fillStyle = ink('#e07a2a'); D.poly(g, [[0.02, 2.24], [0.38, 2.2], [0.02, 2.16]]);
  g.fillStyle = ink('#2a2633', 'print'); D.ell(g, -0.11, 2.34, 0.04, 0.045); D.ell(g, 0.1, 2.34, 0.04, 0.045); for (const y of [1.65, 1.45, 1.25]) D.ell(g, -0.06, y, 0.045, 0.045); for (let k = 0; k < 5; k++) D.ell(g, -0.14 + k * 0.065, 2.08 - Math.sin(k / 4 * Math.PI) * 0.05, 0.025, 0.025);
}, { w: 2.3, h: 3.1, name: 'snowman' });
const sled = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#8a3a2a'); D.rect(g, -0.9, 0.05, 1.7, 0.1, 0.04); D.ell(g, 0.82, 0.2, 0.14, 0.16); D.rect(g, -0.6, 0.1, 0.08, 0.3); D.rect(g, 0.45, 0.1, 0.08, 0.3);
  g.fillStyle = ink(C.red); D.rect(g, -0.85, 0.36, 1.55, 0.2, 0.05);
  g.fillStyle = ink(C.cream, 'print'); for (const x of [-0.6, -0.2, 0.2]) D.rect(g, x, 0.38, 0.05, 0.16);
  g.fillStyle = ink(C.card); D.ell(g, -0.2, 0.58, 0.5, 0.09);
}, { w: 2.0, h: 0.8, name: 'sled' });
const woodpile = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#6a4a34'); D.rect(g, -1.15, 0, 2.3, 1.3, 0.1);
  const ends = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 5 - r; c++) ends.push([-0.9 + c * 0.45 + r * 0.22, 0.24 + r * 0.4]);
  g.fillStyle = ink('#d8a86a'); ends.forEach(([x, y]) => D.ell(g, x, y, 0.2, 0.19));
  g.fillStyle = ink('#a8743e', 'print'); ends.forEach(([x, y]) => D.ell(g, x, y, 0.08, 0.08));
  g.fillStyle = ink(C.card); D.ell(g, -0.05, 1.32, 1.05, 0.18);
}, { w: 2.5, h: 1.6, name: 'woodpile' });
const bench = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.wood); D.rect(g, -1, 0.55, 2, 0.14, 0.03); D.rect(g, -1, 0.95, 2, 0.14, 0.03); D.rect(g, -1, 1.2, 2, 0.14, 0.03); D.rect(g, -0.85, 0, 0.14, 1.3); D.rect(g, 0.72, 0, 0.14, 1.3);
  g.fillStyle = ink(C.card); D.ell(g, 0, 0.72, 0.95, 0.09); D.ell(g, 0.1, 1.37, 0.9, 0.07);
}, { w: 2.2, h: 1.5, name: 'bench' });
const signpost = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.wood); D.rect(g, -0.08, 0, 0.16, 2.6); D.poly(g, [[-0.05, 2.1], [0.9, 2.1], [1.15, 1.92], [0.9, 1.74], [-0.05, 1.74]]); D.poly(g, [[0.05, 1.55], [-0.85, 1.55], [-1.1, 1.38], [-0.85, 1.21], [0.05, 1.21]]);
  g.fillStyle = ink(C.cream, 'print'); D.rect(g, 0.1, 1.88, 0.6, 0.06); D.rect(g, -0.75, 1.35, 0.55, 0.06);
  g.fillStyle = ink(C.card); D.ell(g, 0.45, 2.12, 0.55, 0.07); D.ell(g, -0.45, 1.57, 0.5, 0.06); D.ell(g, 0, 2.62, 0.14, 0.07);
}, { w: 2.4, h: 2.8, name: 'signpost' });
const fence = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#8a6a4e'); for (let i = 0; i < 5; i++) D.rect(g, -2.4 + i * 1.15, 0, 0.18, 1.45, 0.04); D.rect(g, -2.5, 0.45, 5.1, 0.16); D.rect(g, -2.5, 0.95, 5.1, 0.16);
  g.fillStyle = ink(C.card); for (let i = 0; i < 5; i++) D.ell(g, -2.31 + i * 1.15, 1.46, 0.17, 0.09); D.ell(g, 0.05, 1.1, 2.5, 0.06);
}, { w: 5.4, h: 1.7, name: 'fence' });
const lampPost = () => [P2.fromDrawing((g) => { D.rect(g, -0.08, 0, 0.16, 2.6); D.rect(g, -0.25, 0, 0.5, 0.18); D.rect(g, -0.26, 2.5, 0.52, 0.55, 0.05); D.poly(g, [[-0.36, 3.02], [0, 3.32], [0.36, 3.02]]); }, { w: 0.8, h: 3.4, name: 'lamp' }),
  (P) => { const { box } = P; P.fill('#2f3442'); P.layer((g) => g.fillRect(-0.18, 2.58, 0.36, 0.4), C.window, { lip: 0.3 }); P.glow((g) => g.fillRect(-0.18, 2.58, 0.36, 0.4)); P.draw((g) => { g.fillStyle = '#2f3442'; g.fillRect(-0.02, 2.58, 0.04, 0.4); });
    P.layer((g) => { g.beginPath(); g.moveTo(-0.4, 3.04); g.quadraticCurveTo(0, 3.5, 0.4, 3.04); g.quadraticCurveTo(0, 3.14, -0.4, 3.04); g.fill(); }, C.card, SNOWL); P.innerShade('#10121c', { alpha: 0.4, blurPx: 4 }); }];
const rock = () => { const w = between(2.8, 4); return [P2.roughen(mound(w, w * 0.55, 4, 0.12), rnd), (P) => { P.gradient(S(C.stone, 0.06), S(C.stone, -0.2), 0.5); P.felt(0.4); P.layer((g) => { const { box } = P; g.beginPath(); g.moveTo(box.x0 + box.w * 0.55, box.y0); g.lineTo(box.x1, box.y0 + box.h * 0.5); g.lineTo(box.x0 + box.w * 0.6, box.y1); g.closePath(); g.fill(); }, S(C.stone, -0.18)); P.marks('dot', { color: S(C.stone, -0.4), alpha: 0.4, size: 0.04, density: 0.4 }); snowCap(P, { from: 0.55 }); P.innerShade('#2a2838', { alpha: 0.35, blurPx: 8 }); }]; };
const holly = () => { const w = between(3, 4.2); return [P2.roughen(mound(w, w * 0.55, 8, 0.16), rnd), (P) => { const { box } = P; P.gradient(S(C.holly, 0.08), S(C.holly, -0.18), 0.4); P.felt(0.4);
  P.layer((g) => { for (let k = 0; k < 16; k++) P2.fillLeaf(g, box.x0 + rnd() * box.w, box.y0 + rnd() * box.h * 0.8, box.w * 0.15, rnd() * 6.28, 0.36); }, S(C.holly, 0.18), { lip: 0.8 });
  P.layer((g) => { for (let k = 0; k < 7; k++) { const x = box.x0 + box.w * (0.15 + rnd() * 0.7), y = box.y0 + box.h * (0.25 + rnd() * 0.4); for (let q = 0; q < 3; q++) D.ell(g, x + (q - 1) * box.w * 0.03, y + (q % 2) * box.w * 0.025, box.w * 0.028, box.w * 0.028); } }, C.red, { depth: 0.5 });
  snowCap(P, { from: 0.7 }); P.innerShade('#122a22', { alpha: 0.35, blurPx: 8 }); }]; };
const dryGrass = () => [P2.shape.mound(rnd, { w: 2.4, h: 2.0, lobes: 7, depth: 0.45 }), (P) => { P.gradient(S(C.grass, 0.1), S(C.grass, -0.2), 0.3); P.marks('tick', { color: S(C.grass, -0.4), alpha: 0.5, size: 0.08 }); P.layer((g) => { const { box } = P; g.beginPath(); g.moveTo(box.x0 - 1, box.y0 - 1); for (let i = 0; i <= 12; i++) { const t = i / 12; g.lineTo(box.x0 + t * box.w, box.y0 + box.h * (0.2 + 0.1 * Math.sin(t * 9))); } g.lineTo(box.x1 + 1, box.y0 - 1); g.closePath(); g.fill(); }, C.card, SNOWL); }];
// critters, side view, facing right: the harness turns them toward the camera
const rabbit = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#c9c2bb'); D.ell(g, 0, 0.42, 0.5, 0.38); D.ell(g, 0.42, 0.78, 0.25, 0.22); D.ell(g, 0.36, 1.18, 0.07, 0.28, 0.2); D.ell(g, 0.5, 1.16, 0.07, 0.27, -0.15);
  g.fillStyle = ink(C.card); D.ell(g, -0.5, 0.48, 0.14, 0.13); D.ell(g, 0.12, 0.1, 0.24, 0.08);
  g.fillStyle = ink('#e6a9a4', 'print'); D.ell(g, 0.37, 1.18, 0.03, 0.18, 0.2);
  g.fillStyle = ink('#2a2633', 'print'); D.ell(g, 0.5, 0.82, 0.045, 0.05);
}, { w: 1.4, h: 1.5, name: 'rabbit' });
const fox = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#d0662e'); D.ell(g, 0, 0.75, 0.75, 0.33); D.ell(g, 0.82, 1.05, 0.3, 0.25); D.poly(g, [[0.68, 1.22], [0.74, 1.55], [0.86, 1.25]]); D.poly(g, [[0.9, 1.25], [1.0, 1.55], [1.06, 1.2]]); D.poly(g, [[1.0, 0.98], [1.42, 0.98], [1.0, 1.14]]);
  D.rect(g, -0.55, 0, 0.14, 0.6, 0.05); D.rect(g, 0.45, 0, 0.14, 0.6, 0.05); D.ell(g, -0.95, 0.85, 0.5, 0.2, 0.4);
  g.fillStyle = ink(C.cream); D.ell(g, -1.3, 1.02, 0.18, 0.13, 0.4); D.ell(g, 0.95, 0.95, 0.22, 0.1);
  g.fillStyle = ink('#2a2633', 'print'); D.ell(g, 0.92, 1.1, 0.04, 0.045); D.ell(g, 1.42, 0.99, 0.05, 0.05); D.rect(g, -0.56, 0, 0.16, 0.12); D.rect(g, 0.44, 0, 0.16, 0.12);
}, { w: 3.0, h: 1.7, name: 'fox' });
const deer = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#8a5a3a'); D.ell(g, 0, 1.45, 0.85, 0.42); for (const x of [-0.62, -0.42, 0.45, 0.65]) D.rect(g, x, 0, 0.13, 1.4, 0.05);
  D.poly(g, [[0.6, 1.6], [0.95, 2.45], [1.25, 2.35], [0.95, 1.5]]); D.ell(g, 1.25, 2.45, 0.3, 0.17, -0.3);
  g.fillStyle = ink('#5a3a26'); D.poly(g, [[1.05, 2.6], [0.9, 3.1], [0.97, 3.12], [1.12, 2.7], [1.3, 3.0], [1.36, 2.96], [1.15, 2.6]]);
  g.fillStyle = ink(C.cream); D.ell(g, -0.82, 1.62, 0.13, 0.15); D.ell(g, 0.1, 1.2, 0.5, 0.12);
  g.fillStyle = ink(C.cream, 'print'); for (const [x, y] of [[-0.3, 1.62], [0, 1.7], [0.25, 1.62], [-0.12, 1.5]]) D.ell(g, x, y, 0.05, 0.05);
  g.fillStyle = ink('#2a2633', 'print'); D.ell(g, 1.3, 2.5, 0.04, 0.045); D.ell(g, 1.53, 2.38, 0.05, 0.05);
}, { w: 3.6, h: 3.4, name: 'deer' });
const K = { snowman, sled, woodpile, bench, signpost, fence, lamp: lampPost, rock, holly, grass: dryGrass, rabbit, fox, deer, fir, sapling: () => fir(between(2.6, 3.4)) };

// a snow drift: 3-4 nested mound sails stepping lighter toward the front (volume from cards, never a raised block)
function drift(x, z, { w = between(5, 7.5), yaw = (rnd() - 0.5) * 0.5, scale = 1 } = {}) {
  const n = 3 + (rnd() < 0.5 ? 1 : 0), cols = ['#b9c4d8', '#cbd4e3', '#dde3ed', '#eef1f6'].slice(4 - n);
  const layers = cols.map((col, k) => ({ pts: P2.roughen(mound(w * (1 - k * 0.12), w * (0.36 - k * 0.07), 4 + k, 0.12), rnd).map(([px, py]) => [px + (k - 1) * w * 0.07, py]),
    paint: (P) => { P.gradient(S(col, 0.05), S(col, -0.06), 0.6); P.marks('dot', { color: '#ffffff', alpha: 0.6, size: 0.02, density: 0.3 }); P.layer((g) => { const { box } = P; g.beginPath(); g.moveTo(box.x0 - 1, box.y1 + 1); g.lineTo(box.x0 - 1, box.y0 + box.h * 0.75); g.quadraticCurveTo(0, box.y1 * 0.98, box.x1 + 1, box.y0 + box.h * 0.6); g.lineTo(box.x1 + 1, box.y1 + 1); g.closePath(); g.fill(); }, S(col, 0.06), { ...SNOWL, depth: 0.5 }); P.innerShade('#4a5a88', { alpha: 0.25, blurPx: 8 }); }, z: k * 0.45 }));
  return popup(null, null, { node: layeredCard(layers, H.cardOpts(x, z, scale, null, RES)), height: w * 0.36, x, z, yaw, scale });
}

// ---- keep-out and groups ----------------------------------------------------------------------------------------
const laneDist = (x, z) => { let d = 1e9; for (let s = -5; s <= 5; s += 0.25) d = Math.min(d, Math.hypot(x - laneX(z + s), s)); return d; };
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
const free = (x, z, m = 0) => laneDist(x, z) > 2.2 + m && !inPond(x, z, 1.25 + m * 0.08) && keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);
const LIFE = { chimneys: [], creatures: [] };
const BEHAVIOUR = { rabbit: 'shy', fox: 'shy', deer: 'graze' };
const BACK_TO_FRONT = ['sapling', 'holly', 'rock', 'fence', 'woodpile', 'snowman', 'sled', 'grass', 'bench', 'deer', 'fox', 'rabbit'];
function group(x, z, kinds, size = 1, ok = free) {
  const rank = (k) => { const i = BACK_TO_FRONT.indexOf(k); return i < 0 ? BACK_TO_FRONT.length : i; };
  kinds = kinds.slice().sort((a, b) => rank(a) - rank(b));
  clusterLayout(x, z, { n: kinds.length, size: size * 5.5, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
    if (!ok(c.x, c.z, 0.2)) return;
    const k = kinds[i], [pts, paint] = K[k]();
    const h = popup(pts, paint, { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * size * (k === 'deer' ? 1.15 : 1), cross: k === 'sapling' ? true : false, sway: k === 'grass' ? 0.5 : k === 'sapling' ? 0.4 : 0 });
    if (BEHAVIOUR[k]) LIFE.creatures.push([h, BEHAVIOUR[k]]);
    if (k === 'lamp') H.lamp(c.x, 3, c.z + 0.3, 0.5, 7);
  });
}

// ---- the hero: a child in a red winter coat, striped scarf and bobble hat, a lantern in one hand, a knapsack -----
// A 3D card model (front cards with profile cards behind, limbs on pivots beside the body) so no card cuts another.
const heroDoll = () => {
  const g = new H.THREE.Group(), body = new H.THREE.Group(); g.add(body);
  const PROFILE = -Math.PI / 2, T = 0.05, GAP = 0.03, SIDE = 0.01;
  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 64, seed, back, folds: [], geomPts: cut });
    m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m); return m;
  };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => {
    const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (ok(a)) out.push(a); if (ok(a) !== ok(b)) { const t = (v - a[k]) / (b[k] - a[k]); out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]); } });
    return out;
  }, pts);
  const plain = (c) => (P) => { P.gradient(S(c, 0.08), S(c, -0.1), 0.5); P.felt(); P.innerShade(S(c, -0.5), { alpha: 0.25, blurPx: 8 }); };
  const coat = '#b8382e', coatSide = '#9c2f27', scarf = '#2f6f7a', hat = '#2f6f7a', trousers = '#34405a', skin = '#f1d9b8', hair = '#6a3a1e', boot = '#3a2418';
  const Z = { hat: 0.16, face: 0.08, jacket: 0, legs: -0.16 };
  const coatFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(coat); D.rect(gg, -0.38, 0, 0.76, 1.28, 0.22);
    gg.fillStyle = ink(C.cream); D.rect(gg, -0.38, 0, 0.76, 0.12, 0.05);                 // fleece hem
    gg.fillStyle = ink(scarf); D.rect(gg, -0.3, 1.06, 0.6, 0.22, 0.08); D.rect(gg, 0.06, 0.62, 0.17, 0.5, 0.04);
    gg.fillStyle = ink(C.cream, 'print'); D.rect(gg, 0.06, 0.78, 0.17, 0.05); D.rect(gg, 0.06, 0.92, 0.17, 0.05); D.rect(gg, -0.3, 1.15, 0.6, 0.04);
    gg.fillStyle = ink('#e8c25a', 'print'); for (const y of [0.82, 0.58, 0.34]) D.ell(gg, -0.08, y, 0.035, 0.035);
  }, { w: 0.85, h: 1.3, name: 'coat' });
  const jacketY = 0.78, jx = ext(coatFront), jacketTop = jacketY + jx.y1;
  card(coatFront, 301, { y: jacketY, z: Z.jacket, back: plain(S(coat, -0.06)), name: 'coat' });
  const coatSidePiece = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(coatSide); D.rect(gg, -0.24, 0, 0.48, 1.24, 0.18);
    gg.fillStyle = ink(C.cream); D.rect(gg, -0.24, 0, 0.48, 0.12, 0.05);
    gg.fillStyle = ink('#7e241e', 'print'); D.rect(gg, -0.02, 0.15, 0.04, 1.0);
  }, { w: 0.55, h: 1.3, name: 'coat side' });
  const TORSO = 0.32, jacketSideZ = behind(coatSidePiece, Z.jacket), jacketBack = Z.jacket - T / 2 - GAP - TORSO;
  card(coatSidePiece, 302, { y: 0.8, z: jacketSideZ, ry: PROFILE, name: 'coat side', cut: band(coatSidePiece[0], jacketBack - jacketSideZ, 9, 0) });
  const legFront = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(trousers); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink(boot); D.rect(gg, -0.12, 0, 0.24, 0.3, 0.07); gg.fillStyle = ink(C.cream); D.rect(gg, -0.12, 0.26, 0.24, 0.07, 0.03); }, { w: 0.3, h: 1.0, name: `leg ${i}` });
  const legSide = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(S(trousers, -0.08)); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink(boot); D.rect(gg, -0.1, 0, 0.3, 0.3, 0.08); gg.fillStyle = ink(C.cream); D.rect(gg, -0.1, 0.26, 0.24, 0.07, 0.03); }, { w: 0.45, h: 1.0, name: `leg ${i} side` });
  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new H.THREE.Group(); hip.position.set(x, 0.95, Z.legs); body.add(hip);
    const side = legSide(i);
    card(legFront(i), 310 + i, { y: -0.97, parent: hip, name: `leg ${i}` });
    card(side, 320 + i, { y: -0.97, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg ${i} side` });
    return hip;
  });
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.38, 0.36, 0.38);
    gg.fillStyle = ink(hair, 'print'); D.rect(gg, -0.3, 0.52, 0.6, 0.1, 0.05);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, -0.12, 0.35, 0.04, 0.05); D.ell(gg, 0.12, 0.35, 0.04, 0.05);
    gg.fillStyle = ink('#e08a7a', 'print'); D.ell(gg, -0.2, 0.24, 0.06, 0.04); D.ell(gg, 0.2, 0.24, 0.06, 0.04);   // cold rosy cheeks
    gg.fillStyle = ink('#8a3a22', 'print'); D.rect(gg, -0.07, 0.15, 0.14, 0.03, 0.015);
  }, { w: 0.8, h: 0.8, name: 'face' });
  card(face, 304, { y: 1.88, z: Z.face, back: plain(hair), name: 'face' });
  const hatY = 2.42, headY = 1.86;
  const headSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(S(skin, -0.04)); D.ell(gg, 0, 0.38, 0.34, 0.38);
    gg.fillStyle = ink(hair); D.ell(gg, -0.12, 0.44, 0.24, 0.32);
    gg.fillStyle = ink('#e08a7a', 'print'); D.ell(gg, 0.12, 0.24, 0.06, 0.04);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, 0.22, 0.35, 0.03, 0.045);
  }, { w: 0.75, h: 0.8, name: 'head side' });
  const headSideZ = behind(headSide, Z.face);
  card(headSide, 305, { y: headY, z: headSideZ, ry: PROFILE, name: 'head side', cut: band(headSide[0], jacketTop + GAP - headY, hatY - GAP - headY) });
  const hatPiece = (c) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(c); D.rect(gg, -0.34, 0, 0.68, 0.36, 0.16);
    gg.fillStyle = ink(C.cream); D.rect(gg, -0.35, 0, 0.7, 0.11, 0.04);
    gg.fillStyle = ink(C.red, 'print'); D.rect(gg, -0.34, 0.2, 0.68, 0.05);
    gg.fillStyle = ink(C.red); D.ell(gg, 0, 0.42, 0.13, 0.12);
  }, { w: 0.75, h: 0.6, name: 'hat' });
  card(hatPiece(hat), 306, { y: hatY, z: Z.hat, name: 'hat' });
  const hatSide = hatPiece(S(hat, -0.06));
  card(hatSide, 307, { y: hatY, z: behind(hatSide, Z.face), ry: PROFILE, name: 'hat side' });
  const armArt = (c, name) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.1, 0.14, 0.2, 0.66, 0.09); gg.fillStyle = ink(C.cream); D.rect(gg, -0.1, 0.12, 0.2, 0.09, 0.04); gg.fillStyle = ink(scarf); D.ell(gg, 0, 0.07, 0.1, 0.09); }, { w: 0.3, h: 0.85, name });
  const shoulderX = jx.x1 + ext(armArt(coat, 'arm')).x1 + SIDE;
  const arms = [-shoulderX, shoulderX].map((x, i) => {
    const sh = new H.THREE.Group(); sh.position.set(x, 1.98, Z.jacket); body.add(sh);
    const side = armArt(coatSide, `arm ${i} side`);
    card(armArt(coat, `arm ${i}`), 330 + i, { y: -0.8, parent: sh, name: `arm ${i}` });
    card(side, 340 + i, { y: -0.8, z: behind(side, 0), ry: PROFILE, parent: sh, name: `arm ${i} side` });
    return sh;
  });
  const lantern = [P2.fromDrawing((gg) => { D.rect(gg, -0.16, 0, 0.32, 0.4, 0.04); D.poly(gg, [[-0.2, 0.38], [0, 0.55], [0.2, 0.38]]); D.rect(gg, -0.03, 0.5, 0.06, 0.16); }, { w: 0.5, h: 0.7, name: 'lantern' }),
    (P) => { P.fill('#2f3442'); P.layer((gg) => gg.fillRect(-0.11, 0.05, 0.22, 0.3), C.window, { lip: 0.3 }); P.glow((gg) => gg.fillRect(-0.11, 0.05, 0.22, 0.3)); }];
  const lant = card(lantern, 350, { x: 0.2, y: -0.8 - GAP - ext(lantern).y1, parent: arms[1], name: 'lantern' });
  const sack = (side) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(side ? '#7e6a4a' : '#8e7856'); D.rect(gg, side ? -0.22 : -0.3, 0, side ? 0.44 : 0.6, 0.78, 0.14);
    gg.fillStyle = ink(side ? '#6a5638' : '#6e5a3c'); D.rect(gg, side ? -0.22 : -0.3, 0.5, side ? 0.44 : 0.6, 0.28, 0.1);
    gg.fillStyle = ink(C.red, 'print'); D.rect(gg, -0.04, 0.42, 0.08, 0.16, 0.02);
  }, { w: 0.7, h: 0.85, name: 'knapsack' });
  const sackSide = sack(true), bs = ext(sackSide), sackY = 1.0, DEPTH = 0.22;
  const sackSideZ = jacketBack - GAP - bs.x1, sackZ = sackSideZ + bs.x1 - DEPTH - GAP - T / 2;
  card(sackSide, 361, { x: T + SIDE, y: sackY, z: sackSideZ, ry: PROFILE, name: 'knapsack side', cut: band(sackSide[0], bs.x1 - DEPTH, 9, 0) });
  card(sack(false), 360, { y: sackY, z: Math.min(sackZ, headSideZ + ext(headSide).x0 - T / 2 - GAP), name: 'knapsack' });
  const legLen = 0.97 * 1.25, stepLen = 1.2, R = stepLen / (2 * legLen);
  const leg = (ph, gait) => { const u = (ph / Math.PI) % 2, Am = gait * R; if (u >= 1) return Am * (3 - 2 * u); const e = u * u * (3 - 2 * u); return Am * (2 * e - 1); };
  g.userData.stride = (walked, gait) => {
    const ph = walked / stepLen * Math.PI, l0 = leg(ph, gait), l1 = leg(ph + Math.PI, gait);
    legs[0].rotation.x = -l0; legs[1].rotation.x = -l1;
    arms[0].rotation.x = l0 * 0.7; arms[1].rotation.x = l1 * 0.7 * 0.3;
    body.position.y = Math.abs(Math.sin(ph)) * 0.05 * gait;
  };
  g.userData.lantern = lant;
  return g;
};

// ---- 4. ?test: the material on a few cards ---------------------------------------------------------------------
if (flags.TEST) {
  { const doll = heroDoll(); const hh = popup(null, null, { node: doll, height: 3.1, x: 2, z: -4, sway: 0.2, scale: 1.25 }); H.setHero(hh, { stride: doll.userData.stride, surface: () => 'grass' }); H.glowing(hh.group); }
  popup(...spruce(), { x: -3, z: -8, cross: true, sway: 0.5 }); popup(...frostTree(), { x: 6.5, z: -8, cross: true, sway: 0.5 });
  popup(...snowman(), { x: -1, z: -2.5 }); drift(-6, -3);
  cottage({ x: 10, z: -12, yaw: -0.3, col: C.berry, roof: '#5a4a56', shutter: C.slate, seed: 79 });
} else buildWorld();

// ---- 6. life: falling snow, chimney smoke, a few dark birds, critters that bound or graze ------------------------
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.9, 0.3] });
  life.fallers({ count: 140, cut: 'flake', colors: ['#fbfcfe', '#eef2f8', '#e2e8f2'], size: [0.07, 0.12], fall: [0.35, 0.6], sway: 0.7, tumble: 1.0, land: 6 });
  life.flock({ size: 4, height: 3.6, colors: ['#3c3f4e', '#4a4552'], every: 26 });
  life.puffs({ at: LIFE.chimneys, perEmitter: 3, life: 5, rise: 0.4, size: [0.1, 0.2], colors: ['#d9dde6', '#cdd3de'] });
  life.cloudShadows({ count: 3, alpha: 0.1, color: '#1a2250' });
  for (const [h, behaviour] of LIFE.creatures) life.critter(h.group, { behaviour, hero: H.hero ? H.hero.group.position : null, walk: H.walk, roam: 1.2 });
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

// ---- 5. the world -------------------------------------------------------------------------------------------------
function buildWorld() {
  const side = (z, s) => [laneX(z) + s, z];
  // the cottages, on both sides of the lane, facing it; each its own colour, roof and shutters
  const HOMES = [
    { at: side(-3, 7.2), yaw: -0.35, col: C.berry, roof: '#5a4a56', shutter: C.slate, w: 5.2, d: 4.0, wallH: 3.3, roofH: 2.5 },
    { at: side(-10, -7.4), yaw: 0.3, col: C.mustard, roof: '#6a3a30', shutter: C.berry, w: 4.6, d: 3.8, wallH: 3.0, roofH: 2.3 },
    { at: side(-13, 7.0), yaw: -0.2, col: C.slate, roof: '#4a3a34', shutter: C.mustard, w: 4.4, d: 3.6, wallH: 3.1, roofH: 2.4, windows: 1 },
    { at: side(1.5, -7.6), yaw: 0.45, col: C.moss, roof: '#5a3a36', shutter: C.red, w: 4.8, d: 3.8, wallH: 3.0, roofH: 2.3 },
    { at: side(-19.5, -6.8), yaw: 0.2, col: C.plum, roof: '#3f4656', shutter: C.cream, w: 4.4, d: 3.6, wallH: 3.2, roofH: 2.4, windows: 1 },
    { at: side(-21, 7.4), yaw: -0.15, col: C.mustard, roof: '#4a4048', shutter: C.slate, w: 4.0, d: 3.4, wallH: 2.9, roofH: 2.2 },
  ];
  HOMES.forEach((o, i) => { const [x, z] = o.at; cottage({ ...o, x, z, seed: 71 + i * 4 }); mark(x, z, Math.max(o.w, o.d) * 0.85); });
  // a little scene at each door (2-3 different pieces, never the same set twice)
  const DOOR = [['woodpile', 'sled'], ['snowman', 'holly'], ['bench', 'rabbit'], ['woodpile', 'holly', 'rabbit'], ['sled', 'grass'], ['holly', 'bench']];
  HOMES.forEach((o, i) => { const [x, z] = o.at, sd = x > laneX(z) ? 1 : -1, u = sd * (o.w / 2 + 1.4), v = o.d / 2 + 1.2, gx = x + u * Math.cos(o.yaw) + v * Math.sin(o.yaw), gz = z - u * Math.sin(o.yaw) + v * Math.cos(o.yaw);
    group(gx, gz, DOOR[i], 0.6, (px, pz) => laneDist(px, pz) > 2.0 && !inPond(px, pz, 1.2)); mark(gx, gz, 1.8); });
  // the chapel at the head of the lane: a nave (box fold) and a steeple (prism fold, pyramid roof) beside it
  {
    const [x, z] = side(-27, -1), yaw = 0.15, print = H.cardOpts(x, z);
    const nave = boxFold({ w: 6.4, d: 4.6, wallH: 4.0, roofH: 3.0, paper: H.paper, seed: 201, print,
      paints: { front: wallPrint('#e4d6be', { wallH: 4.0, windows: 2, door: true, shutter: '#5a6a8a' }), gable: wallPrint('#e4d6be', { wallH: 4.0, windows: 1, gable: true, shutter: '#5a6a8a' }), roof: roofPrint('#4a4e60') } });
    const h1 = popup(null, null, { node: nave, height: 7, x, z, yaw, solid: 4 }); H.glowing(h1.group);
    const tw = 2.2, tx = x - 4.6, tz = z + 0.4;
    const towerWall = (P) => { const { box } = P, cx = (box.x0 + box.x1) / 2; P.gradient('#ecdfc8', '#cdbfa6', 0.5); P.felt(0.35); P.marks('brick', { color: '#9a8a72', alpha: 0.35, size: 0.05 });
      P.layer((g) => g.fillRect(box.x0 - 1, -1, box.w + 2, 0.6), C.stone);
      P.layer((g) => { g.beginPath(); g.moveTo(cx - 0.45, 4.6); g.lineTo(cx - 0.45, 5.4); g.arc(cx, 5.4, 0.45, Math.PI, 0, true); g.lineTo(cx + 0.45, 4.6); g.closePath(); g.fill(); }, '#2e3448');
      P.layer((g) => D.ell(g, cx, 3.4, 0.52, 0.52), C.cream); P.draw((g) => { g.strokeStyle = C.ink; g.lineWidth = 0.06; g.beginPath(); g.moveTo(cx, 3.4); g.lineTo(cx, 3.75); g.moveTo(cx, 3.4); g.lineTo(cx + 0.25, 3.3); g.stroke(); });
      P.layer((g) => { g.fillRect(cx - 0.22, 1.4, 0.44, 0.8); }, C.window, { lip: 0.3 }); P.glow((g) => g.fillRect(cx - 0.22, 1.4, 0.44, 0.8));
      P.layer((g) => { g.beginPath(); g.ellipse(cx, 4.55, 0.6, 0.1, 0, Math.PI, 0, true); g.fill(); g.beginPath(); g.ellipse(cx, 2.85, 0.6, 0.12, 0, Math.PI, 0, true); g.fill(); }, C.card, SNOWL);
      P.layer((g) => { g.beginPath(); g.moveTo(box.x0 - 1, -1); g.lineTo(box.x0 - 1, 0.45); g.quadraticCurveTo(cx, 0.75, box.x1 + 1, 0.4); g.lineTo(box.x1 + 1, -1); g.closePath(); g.fill(); }, C.card, SNOWL);
      P.innerShade('#4a3a2a', { alpha: 0.3, blurPx: 8 }); };
    const spire = (P) => { const { box } = P; P.gradient('#5a6076', '#3a3e52', 0); P.marks('scale', { color: '#2a2e40', alpha: 0.6, size: 0.12 });
      P.layer((g) => { for (let k = 0; k < 4; k++) { const y = box.y0 + box.h * (0.12 + k * 0.22); g.beginPath(); g.ellipse((box.x0 + box.x1) / 2 + (k % 2 - 0.5) * box.w * 0.15, y, box.w * (0.34 - k * 0.06), box.h * 0.035, 0, 0, 7); g.fill(); } }, C.card, SNOWL); };
    const tower = prismFold([[-tw / 2, 0], [tw / 2, 0], [tw / 2, -tw], [-tw / 2, -tw]], { h: 6.2, roof: 'pyramid', roofH: 4.2, paper: H.paper, seed: 211, print: H.cardOpts(tx, tz), paints: { wall: towerWall, roof: spire } });
    const h2 = popup(null, null, { node: tower, height: 10.4, x: tx, z: tz, yaw, solid: 1.6 }); H.glowing(h2.group);
    mark(x - 1.5, z, 7.5);
    group(x + 1.5, z + 4.6, ['fence', 'holly', 'lamp'], 0.7, (px, pz) => laneDist(px, pz) > 1.9);
  }
  // the pond: dry grass at its rim, a sled left on the bank, a bench to watch from
  for (const [a, r] of [[2.4, 1.18], [3.0, 1.2], [4.1, 1.16], [5.2, 1.2], [0.4, 1.2]]) popup(...dryGrass(), { x: POND.x + Math.cos(a) * POND.rx * r, z: POND.z + Math.sin(a) * POND.rz * r, scale: between(0.8, 1.1), sway: 0.5 });
  popup(...sled(), { x: POND.x + POND.rx * 0.95, z: POND.z + POND.rz * 1.15, scale: 1.2 });
  popup(...bench(), { x: POND.x - 1.5, z: POND.z - POND.rz * 1.35, scale: 1.2 });
  mark(POND.x, POND.z, Math.max(POND.rx, POND.rz) * 1.22);
  // lamps along the lane, warm pools at dusk
  for (const [z, s] of [[-6, 2.6], [-17, -2.6], [5.5, -2.6]]) { const x = laneX(z) + s; popup(...lampPost(), { x, z, scale: 1.25 }); H.lamp(x, 3.9, z + 0.3, 0.8, 9); mark(x, z, 1.2); }
  { const z = -0.5, x = laneX(z) - 2.7; popup(...signpost(), { x, z, scale: 1.1 }); mark(x, z, 1.4); }
  // the village snowman on the green by the lane, and fences
  { const [x, z] = side(-7, 4.3); popup(...snowman(), { x, z, scale: 1.3, solid: 0.8 }); mark(x, z, 1.8); }
  for (const [z, s, yw] of [[-15.5, 3.6, -0.4], [6, 3.6, -0.5], [-4.5, -4.2, 0.4]]) { const x = laneX(z) + s; popup(...fence(), { x, z, yaw: yw }); mark(x, z, 2.6); }
  // deer at the wood edge, far left
  for (const [x, z, s] of [[-22, -16, 1.15], [-19.5, -14.5, 0.95]]) { if (!free(x, z)) continue; const h = popup(...deer(), { x, z, scale: s }); LIFE.creatures.push([h, 'graze']); mark(x, z, 1.8); }
  // snow-covered hills at the far edge: three nested sails each
  for (const [hx, hz] of [[-28, -36], [24, -35], [-2, -40]]) { drift(hx, hz, { w: 15, yaw: 0, scale: 1 }); drift(hx + 3, hz + 2.4, { w: 11, yaw: 0.1 }); mark(hx, hz + 1.5, 7); }
  // the hero on the lane, lower right
  const doll = heroDoll(), hero = popup(null, null, { node: doll, height: 3.1, x: HERO_AT[0], z: HERO_AT[1], sway: 0.2, scale: 1.25 });
  H.setHero(hero, { stride: doll.userData.stride, surface: () => 'grass' }); H.glowing(hero.group); mark(HERO_AT[0], HERO_AT[1], 2.4);

  // the fill: a slow noise decides woods (high), groups (middle) and drifts in the clearings (low)
  rnd = P2.rng(202);
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const wood = (x, z) => 0.5 + 0.24 * Math.sin(x * 0.12 + ph[0]) * Math.sin(z * 0.14 + ph[1]) + 0.16 * Math.sin(x * 0.21 + z * 0.15 + ph[2]) + 0.1 * Math.sin(x * 0.05 - z * 0.31 + ph[3]) + Math.min(0.25, Math.abs(x - laneX(z)) * 0.012);
  const trees = [], placed = [];
  const DRESS = ['holly', 'holly', 'rock', 'rock', 'sapling', 'sapling', 'grass', 'woodpile', 'snowman', 'sled', 'fence', 'rabbit', 'fox', 'bench'];
  const CAP = { fox: 2, rabbit: 3, snowman: 2, sled: 2, bench: 2, woodpile: 3, fence: 2 }, used = {};
  const kindsFor = (n) => { const out = []; n = Math.min(n, [...new Set(DRESS)].filter((k) => (used[k] || 0) < (CAP[k] ?? Infinity)).length); let guard = 0; while (out.length < n && guard++ < 200) { const k = DRESS[Math.floor(rnd() * DRESS.length)]; if (!out.includes(k) && (used[k] || 0) < (CAP[k] ?? Infinity)) { out.push(k); used[k] = (used[k] || 0) + 1; } } return out; };
  const [hx0, hz0] = HERO_AT;
  const corridor = (x, z) => z > hz0 - 1 && z < hz0 + 16 && Math.abs(x - hx0) < 7 + (z - hz0) * 0.35;
  const fillGroups = (see) => { for (let gz = -46; gz <= 18; gz += 3.1) for (let gx = -46; gx <= 46; gx += 3.1) {
    rnd = P2.rng(cellSeed(gx, gz, 19));
    const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6, l = wood(x, z);
    if (!see(x, z, 0.12, 4) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.0)) continue;
    if (l < 0.3) { if (free(x, z, 2) && rnd() < 0.5) { placed.push([x, z]); drift(x, z); } continue; }
    placed.push([x, z]);
    if (l > 0.56 && free(x, z, 1.4) && !corridor(x, z) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > 4.2)) {
      trees.push([x, z]);
      const q = rnd();
      if (q < 0.55) popup(...spruce(), { x, z, cross: true, sway: 0.4 });
      else if (q < 0.8) popup(...fir(), { x, z, cross: true, sway: 0.4 });
      else popup(...frostTree(), { x, z, cross: true, sway: 0.5 });
    } else if (free(x, z, 1.0)) group(x, z, kindsFor(3 + Math.floor(rnd() * 3)), 1.1);
  } };
  fillGroups(H.inFrame);
  const fillSmall = (see, z0 = -30, x0 = 40) => { for (let gz = z0; gz <= 12; gz += 2.2) for (let gx = -x0; gx <= x0; gx += 2.2) {
    rnd = P2.rng(cellSeed(gx, gz, 69));
    const x = gx + (rnd() - 0.5) * 1.6, z = gz + (rnd() - 0.5) * 1.6, l = wood(x, z);
    if (!see(x, z, 0.05, 1) || l < 0.32 || !free(x, z, 0.4) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.9)) continue;
    placed.push([x, z]);
    const k = ['grass', 'rock', 'holly', 'sapling', 'grass'][Math.floor(rnd() * 5)], [pts, paint] = K[k]();
    popup(pts, paint, { x, z, scale: 0.6 + rnd() * 0.25, cross: k === 'sapling', sway: k === 'grass' ? 0.5 : 0 });
  } };
  fillSmall(H.inFrame);
  // big blurred spruces and drifts across the bottom edge sell the miniature scale
  rnd = P2.rng(303);
  for (const [sx, dz, s, kind] of [[-1.05, 5.2, 1.9, 'tree'], [-0.4, 6.7, 1.6, 'drift'], [1.05, 7.2, 2.0, 'tree'], [0.35, 8.2, 1.4, 'drift']]) {
    const p = H.groundAt(sx, -1); if (!p) continue;
    const x = p.x, z = p.z + dz;
    if (kind === 'drift') drift(x, z, { scale: s, w: 6 });
    else popup(...spruce(), { x, z, cross: true, scale: s, sway: 0.4 });
  }
  const ring = (x, z, m, y) => H.inReach(x, z, 0.02, y) && !H.inFrame(x, z, m, y);
  RES = 0.75; fillGroups(ring); fillSmall(ring, -36, 44); RES = 1;
}

H.start();
