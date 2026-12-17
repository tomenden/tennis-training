// Authors racket keys from the arm, so the arm is anatomical by construction.
// Needs the dev server (npm run dev) and Chrome.
//   node scripts/author-arm.mjs <stroke> <specs.json>
// Each spec, in the chest's frame (fwd, right, up) at that key's time:
//   { key, t, chestYaw, elbow, fore, shaft, face, foreSearch?, backhand? }
// elbow: direction from the shoulder to the elbow; fore: elbow to wrist.
// shaft / face: the racket direction and hitting face wanted. The script
// searches the forearm roll, wrist extension and wrist deviation (penalising
// bent wrists) for the closest racket, then prints the key's rh, racketDir,
// racketNormal and rPole.
import fs from 'node:fs';
import { chromium } from 'playwright-core';
const [stroke, specFile] = process.argv.slice(2);
const specs = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage();
await p.goto(`http://localhost:5173/${stroke}.html?t=0`);
await p.waitForFunction(() => !document.querySelector('.viewer.loading'));
const out = await p.evaluate(async (specs) => {
  const THREE = await import('/node_modules/.vite/deps/three.js');
  const { S } = await import('/src/stroke.js');
  const V = (a) => new THREE.Vector3(...a);
  const { stage } = window.__bz;
  const g = stage.human.group;
  const bn = {}; g.traverse((o) => o.isBone && (bn[o.name] = o));
  const grip = g.getObjectByName('grip_r');
  g.updateMatrixWorld(true);
  const wp = (n) => bn[n].getWorldPosition(new THREE.Vector3());
  const L1 = wp('upperarm_r').distanceTo(wp('lowerarm_r')), L2 = wp('lowerarm_r').distanceTo(wp('hand_r'));
  // Racket frame and finger frame in hand-local space (both rigid).
  const handInv = bn.hand_r.matrixWorld.clone().invert();
  const G = handInv.clone().multiply(grip.matrixWorld).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2))
    .multiply(new THREE.Matrix4().makeRotationY(THREE.MathUtils.degToRad(-S.gripTwist)));
  const loc = (n) => wp(n).applyMatrix4(handInv);
  const Fl = loc('middle_01_r').normalize();
  const curl = loc('middle_03_r').sub(loc('middle_01_r'));
  const Pl = curl.addScaledVector(Fl, -curl.dot(Fl)).normalize();
  const Tl = Fl.clone().cross(Pl);
  const thumbSign = Math.sign(loc('index_01_r').sub(loc('pinky_01_r')).dot(Tl)); // +1 if F x P points to the thumb
  const Lm = new THREE.Matrix4().makeBasis(Fl, Pl, Tl);
  const res = [];
  { const G0 = handInv.clone().multiply(grip.matrixWorld).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
    const row = [];
    for (let tw = -90; tw <= 135; tw += 15) {
      const Gt = G0.clone().multiply(new THREE.Matrix4().makeRotationY(THREE.MathUtils.degToRad(-tw)));
      const sh = new THREE.Vector3().setFromMatrixColumn(Gt, 1).normalize();
      const face = new THREE.Vector3().setFromMatrixColumn(Gt, 2).normalize().negate(); // forehand face
      const Fp = Fl.clone().addScaledVector(sh, -Fl.dot(sh)).normalize();
      const Pp = Pl.clone().addScaledVector(sh, -Pl.dot(sh)).addScaledVector(Fp, -Pl.dot(Fp)).normalize();
      row.push(`tw ${tw}: ${(Math.atan2(face.dot(Pp), -face.dot(Fp)) * 57.3).toFixed(0)}`);
    }
    res.push('forehand-face angle (0 = eastern backhand, 45 = continental, 90 = eastern forehand): ' + row.join(' | ')); }
  { const sh = new THREE.Vector3().setFromMatrixColumn(G, 1).normalize(), nz = new THREE.Vector3().setFromMatrixColumn(G, 2).normalize(), gx = new THREE.Vector3().setFromMatrixColumn(G, 0).normalize(), gp = new THREE.Vector3().setFromMatrixPosition(G);
    const fr = (v) => `F ${v.dot(Fl).toFixed(2)} P ${v.dot(Pl).toFixed(2)} T ${v.dot(Tl).toFixed(2)}`;
    res.push(`hand-local: shaft [${fr(sh)}] normal [${fr(nz)}] width [${fr(gx)}] gripPos [${fr(gp)}] |gp| ${gp.length().toFixed(3)}`); }
  for (const sp of specs) {
    stage.update(sp.t); g.updateMatrixWorld(true);
    const Sh = wp('upperarm_r');
    const r = THREE.MathUtils.degToRad(sp.chestYaw);
    const cF = new THREE.Vector3(-Math.sin(r), 0, -Math.cos(r)), cR = new THREE.Vector3(Math.cos(r), 0, -Math.sin(r)), UP = new THREE.Vector3(0, 1, 0);
    const ch = (a) => new THREE.Vector3().addScaledVector(cF, a[0]).addScaledVector(cR, a[1]).addScaledVector(UP, a[2]).normalize();
    const E = Sh.clone().addScaledVector(ch(sp.elbow), L1);
    const shaftT = ch(sp.shaft), faceT = ch(sp.face);
    let best = null;
    const fores = [];
    if (sp.foreSearch) { for (let az = -40; az <= 40; az += 10) for (let el = -20; el <= 40; el += 10) fores.push(ch(sp.fore).applyAxisAngle(UP, THREE.MathUtils.degToRad(az)).applyAxisAngle(ch(sp.fore).cross(UP).normalize(), THREE.MathUtils.degToRad(el))); }
    else fores.push(ch(sp.fore));
    for (const f of fores) { const W = E.clone().addScaledVector(f, L2);
    // Search the hand's roll about the forearm (pronation), wrist extension and deviation.
    for (let pro = -180; pro < 180; pro += 4) for (let ext = -30; ext <= 75; ext += 4) for (let dev = -35; dev <= 25; dev += 4) {
      // neutral frame: F = forearm; P = a reference perpendicular rolled by pro
      const ref = Math.abs(f.dot(UP)) < 0.9 ? UP : cF;
      const P0 = ref.clone().addScaledVector(f, -ref.dot(f)).normalize().applyAxisAngle(f, THREE.MathUtils.degToRad(pro));
      const T0 = f.clone().cross(P0).multiplyScalar(thumbSign);
      // extension: fingers toward the back of the hand (-P), about T; radial deviation: fingers toward the thumb, about P
      const e = THREE.MathUtils.degToRad(ext), d = THREE.MathUtils.degToRad(dev);
      let F = f.clone().multiplyScalar(Math.cos(e)).addScaledVector(P0, -Math.sin(e));
      let P = P0.clone().multiplyScalar(Math.cos(e)).addScaledVector(f, Math.sin(e));
      const F2 = F.clone().multiplyScalar(Math.cos(d)).addScaledVector(T0, Math.sin(d));
      const T = T0.clone().multiplyScalar(Math.cos(d)).addScaledVector(F, -Math.sin(d));
      F = F2;
      const Tr = F.clone().cross(P); // right-handed partner for the basis
      const Wm = new THREE.Matrix4().makeBasis(F, P, Tr).multiply(Lm.clone().transpose()).setPosition(W);
      const R = Wm.clone().multiply(G);
      const shaft = new THREE.Vector3().setFromMatrixColumn(R, 1).normalize();
      const nrm = new THREE.Vector3().setFromMatrixColumn(R, 2).normalize();
      const face = sp.backhand ? nrm : nrm.clone().negate();
      const c = shaft.angleTo(shaftT) ** 2 + face.angleTo(faceT) ** 2 + 0.1 * e * e + 0.6 * d * d;
      if (!best || c < best.c) best = { c, pro, ext, dev, R, shaftErr: shaft.angleTo(shaftT) * 57.3, faceErr: face.angleTo(faceT) * 57.3, W: W.clone(), f: f.clone() };
    } }
    const R = best.R; const W = best.W; const f = best.f;
    const rh = new THREE.Vector3().setFromMatrixPosition(R);
    const dir = new THREE.Vector3().setFromMatrixColumn(R, 1).normalize();
    const nrm = new THREE.Vector3().setFromMatrixColumn(R, 2).normalize();
    const pole = E.clone().sub(Sh).normalize();
    const f3 = (v) => `v(${v.x.toFixed(3)}, ${v.y.toFixed(3)}, ${v.z.toFixed(3)})`;
    res.push(`key ${sp.key} t=${sp.t}: pro ${best.pro} ext ${best.ext} dev ${best.dev} | shaftErr ${best.shaftErr.toFixed(0)} faceErr ${best.faceErr.toFixed(0)} | elbow y-shoulder ${(E.y - Sh.y).toFixed(2)} hand y ${W.y.toFixed(2)} fore(fwd,right,up) ${[cF, cR, UP].map((a) => f.dot(a).toFixed(2))}\n    rh: ${f3(rh)}, racketDir: ${f3(dir)}, racketNormal: ${f3(nrm)}, rPole: ${f3(pole)},`);
  }
  return `L1 ${L1.toFixed(3)} L2 ${L2.toFixed(3)} thumbSign ${thumbSign}\n` + res.join('\n');
}, specs);
console.log(out);
await b.close();
