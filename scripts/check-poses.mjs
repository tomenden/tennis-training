// Sanity check for stroke keyframes: hand and foot targets beyond reach get
// clamped by the IK (a straight limb, the racket short of its key). A few cm
// is fine and reads as a fully extended arm; the original backhand finish
// reaches 15 cm past, so more than SLACK fails.
// Usage: node scripts/check-poses.mjs [stroke]   (no argument: all strokes)
import { spawnSync } from 'node:child_process';

const id = process.argv[2];
if (!id) {
  let failed = 0;
  for (const s of ['backhand', 'volley', 'volley-backhand', 'slice', 'dropshot', 'serve']) {
    failed += spawnSync(process.execPath, [process.argv[1], s], { stdio: 'inherit' }).status ? 1 : 0;
  }
  process.exit(failed ? 1 : 0);
}

globalThis.STROKE = id; // read by src/stroke.js, so set it before importing
const { S } = await import('../src/stroke.js');
const pose = await import('../src/pose.js');

const SLACK = 0.16;
const ARM = 0.252 + 0.33 + SLACK, LEG = 0.427 + 0.443 + SLACK;
const f = (x) => x.toFixed(2);
let bad = 0;
console.log(`\n${id}`);
for (const k of S.keys) {
  const p = pose.poseAt(Math.min(k.t, pose.DURATION - 1e-4));
  const r = p.rShoulder.distanceTo(k.rh);
  const l = k.lh === 'throat' ? 0 : p.lShoulder.distanceTo(k.lh);
  const legs = [p.rLeg, p.lLeg].map((g) => g.hip.distanceTo(g.foot.clone().setY(g.foot.y + 0.072)));
  const over = [r > ARM && 'R arm', l > ARM && 'L arm', legs[0] > LEG && 'R leg', legs[1] > LEG && 'L leg'].filter(Boolean);
  bad += over.length;
  console.log(`t=${f(k.t)} arms ${f(r)}/${f(l)} legs ${f(legs[0])}/${f(legs[1])} rShoulder (${f(p.rShoulder.x)},${f(p.rShoulder.y)},${f(p.rShoulder.z)}) lShoulder (${f(p.lShoulder.x)},${f(p.lShoulder.y)},${f(p.lShoulder.z)})${over.length ? '  OUT OF REACH: ' + over.join(', ') : ''}`);
}
const c = pose.poseAt(S.contact).racketHead;
console.log(`contact at (${f(c.x)}, ${f(c.y)}, ${f(c.z)})`);
process.exit(bad ? 1 : 0);
