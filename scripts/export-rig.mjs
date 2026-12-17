// Writes src/rig.json: the arm lengths and the hand geometry that pose.js
// needs to place the racket from the arm (forward kinematics). Reads the
// loaded model in the dev server (npm run dev) with Chrome.
//   node scripts/export-rig.mjs
import fs from 'node:fs';
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage();
await p.goto('http://localhost:5173/backhand.html?t=0');
await p.waitForFunction(() => !document.querySelector('.viewer.loading'));
const rig = await p.evaluate(async () => {
  const THREE = await import('/node_modules/.vite/deps/three.js');
  const g = window.__bz.stage.human.group;
  g.updateMatrixWorld(true);
  const bn = {}; g.traverse((o) => o.isBone && (bn[o.name] = o));
  const w = (n) => bn[n].getWorldPosition(new THREE.Vector3());
  const r3 = (v) => v.toArray().map((x) => +x.toFixed(5));
  const out = {};
  for (const s of ['r', 'l']) {
    const inv = bn['hand_' + s].matrixWorld.clone().invert();
    const loc = (n) => w(n).applyMatrix4(inv);
    // Finger frame in hand-local space: F wrist -> middle knuckle, P palm side
    // (the way the fingers curl), T = F x P.
    const F = loc('middle_01_' + s).normalize();
    const curl = loc('middle_03_' + s).sub(loc('middle_01_' + s));
    const P = curl.addScaledVector(F, -curl.dot(F)).normalize();
    const T = F.clone().cross(P);
    // The grip anchor (racket frame: Y shaft, Z strings normal) in hand-local space.
    const grip = g.getObjectByName('grip_' + s);
    const G = inv.clone().multiply(grip.matrixWorld).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
    out[s] = {
      upperArm: +w('upperarm_' + s).distanceTo(w('lowerarm_' + s)).toFixed(5),
      forearm: +w('lowerarm_' + s).distanceTo(w('hand_' + s)).toFixed(5),
      F: r3(F), P: r3(P), T: r3(T),
      grip: G.elements.map((x) => +x.toFixed(5)),
    };
  }
  return out;
});
fs.writeFileSync(new URL('../src/rig.json', import.meta.url), JSON.stringify(rig, null, 1) + '\n');
console.log(JSON.stringify({ r: { upperArm: rig.r.upperArm, forearm: rig.r.forearm }, l: { upperArm: rig.l.upperArm, forearm: rig.l.forearm } }));
await b.close();
