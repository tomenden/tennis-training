// Finds wrist angles for arm-first keys (key.arm in src/strokes/*.js).
//   node scripts/author-arm.mjs <stroke> <specs.json>
// Each spec gives, in the chest's frame [fwd, right, up]:
//   { key, elbow, fore, shaft, face, backhand?, foreSearch? }
// elbow / fore: shoulder->elbow and elbow->wrist directions; shaft / face:
// the racket direction and hitting face wanted (face is the forehand side
// unless backhand is true; null leaves it free). The search picks the forearm roll (pro), wrist
// extension (ext) and deviation (dev) whose racket comes closest, with a
// penalty on bent wrists, and prints the key's arm line. foreSearch also
// tries forearm directions up to 40 degrees around fore.
import fs from 'node:fs';
const [stroke, specFile] = process.argv.slice(2);
globalThis.STROKE = stroke;
const THREE = await import('three');
const { handQuat, HAND } = await import('../src/pose.js');
const specs = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const canon = (a) => new THREE.Vector3(a[1], a[2], -a[0]).normalize();
const chest = (v) => [-v.z, v.x, v.y].map((x) => +x.toFixed(2));
const gripQ = new THREE.Quaternion().setFromRotationMatrix(HAND.grip);
for (const sp of specs) {
  const shaftT = canon(sp.shaft), faceT = sp.face ? canon(sp.face) : null;
  const fores = [];
  const f0 = canon(sp.fore);
  if (sp.foreSearch) {
    const side = f0.clone().cross(new THREE.Vector3(0, 1, 0)).normalize();
    for (let az = -40; az <= 40; az += 10) for (let el = -30; el <= 30; el += 10) {
      fores.push(f0.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(az)).applyAxisAngle(side, THREE.MathUtils.degToRad(el)));
    }
  } else fores.push(f0);
  let best = null;
  for (const f of fores) {
    for (let pro = -180; pro < 180; pro += 4) for (let ext = -40; ext <= 70; ext += 4) for (let dev = -30; dev <= 20; dev += 4) {
      const q = handQuat(f, pro, ext, dev).multiply(gripQ);
      const shaft = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
      const n = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
      const face = sp.backhand ? n : n.negate();
      const e = THREE.MathUtils.degToRad(ext), d = THREE.MathUtils.degToRad(dev);
      const c = shaft.angleTo(shaftT) ** 2 + (faceT ? face.angleTo(faceT) ** 2 : 0) + 0.1 * e * e + 0.6 * d * d
        + (sp.foreSearch ? 0.5 * f.angleTo(f0) ** 2 : 0);
      if (!best || c < best.c) best = { c, f, pro, ext, dev, se: shaft.angleTo(shaftT), fe: faceT ? face.angleTo(faceT) : 0 };
    }
  }
  const deg = (x) => (x * 57.3).toFixed(0);
  console.log(`// key ${sp.key}: racket off by ${deg(best.se)} deg (shaft), ${deg(best.fe)} deg (face)`);
  console.log(`arm: { elbow: [${sp.elbow}], fore: [${chest(best.f)}], pro: ${best.pro}, ext: ${best.ext}, dev: ${best.dev} },`);
}
