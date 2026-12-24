// Joint realism audit: samples every stroke and reports, per arm, the elbow
// angle and how far the wrist is bent (angle between the forearm and the
// back of the hand, wrist to middle knuckle), how far the upper arm crosses
// the chest (0 = straight ahead, 90 = straight across), plus the knees. Flags
// anything outside a comfortable range. Needs the dev server (npm run dev) and Chrome.
//   node scripts/audit-joints.mjs [stroke ...] [--all]   (--all prints every sample)
import { chromium } from 'playwright-core';
const args = process.argv.slice(2);
const all = args.includes('--all');
const strokes = args.filter((a) => !a.startsWith('--'));
const LIMIT = { wrist: 65, elbowMin: 35, knee: 125, cross: 45 };
const b = await chromium.launch({ channel: 'chrome' });
let flagged = 0;
for (const stroke of strokes.length ? strokes : ['backhand', 'volley', 'volley-backhand', 'slice', 'dropshot', 'serve']) {
  const p = await b.newPage();
  const [page, side = ''] = stroke.split('-'); // volley-backhand = volley.html?side=backhand
  await p.goto(`http://localhost:5173/${page}.html?t=0&side=${side}`);
  await p.waitForFunction(() => !document.querySelector('.viewer.loading'));
  const rows = await p.evaluate(async () => {
    const THREE = await import('/node_modules/.vite/deps/three.js');
    const { DURATION, poseAt } = await import('/src/pose.js');
    const { stage } = window.__bz;
    const g = stage.human.group;
    const bn = {}; g.traverse((o) => o.isBone && (bn[o.name] = o));
    const w = (n) => bn[n].getWorldPosition(new THREE.Vector3());
    const ang = (a, b) => a.angleTo(b) * 57.2958;
    const out = [];
    for (let t = 0; t <= DURATION + 1e-6; t += 0.05) {
      stage.update(t); g.updateMatrixWorld(true);
      const r = { t: +t.toFixed(2) };
      const { cR } = poseAt(t);
      for (const s of ['r', 'l']) {
        const S = w('upperarm_' + s), E = w('lowerarm_' + s), W = w('hand_' + s), K = w('middle_01_' + s);
        r['elbow' + s] = 180 - ang(E.clone().sub(S), W.clone().sub(E)); // 180 = straight
        r['wrist' + s] = ang(W.clone().sub(E), K.clone().sub(W)); // 0 = straight wrist
        r['elbowUp' + s] = E.y - S.y;
        r['cross' + s] = Math.asin(E.clone().sub(S).normalize().dot(cR) * (s === 'r' ? -1 : 1)) * 57.2958;
      }
      for (const s of ['r', 'l']) {
        const H = w('thigh_' + s), Kn = w('calf_' + s), A = w('foot_' + s);
        r['knee' + s] = ang(Kn.clone().sub(H), A.clone().sub(Kn)); // 0 = straight
      }
      out.push(r);
    }
    return out;
  });
  console.log(`\n== ${stroke}`);
  for (const r of rows) {
    const bad = [];
    for (const s of ['r', 'l']) {
      if (r['wrist' + s] > LIMIT.wrist) bad.push(`${s} wrist ${r['wrist' + s].toFixed(0)}`);
      if (r['elbow' + s] < LIMIT.elbowMin) bad.push(`${s} elbow ${r['elbow' + s].toFixed(0)}`);
      if (r['cross' + s] > LIMIT.cross) bad.push(`${s} upper arm across ${r['cross' + s].toFixed(0)}`);
      if (r['knee' + s] > LIMIT.knee) bad.push(`${s} knee ${r['knee' + s].toFixed(0)}`);
    }
    if (bad.length) flagged++;
    if (bad.length || all) console.log(`t=${r.t.toFixed(2)}  R elbow ${r.elbowr.toFixed(0)} wrist ${r.wristr.toFixed(0)} up ${r.elbowUpr.toFixed(2)} across ${r.crossr.toFixed(0)} | L elbow ${r.elbowl.toFixed(0)} wrist ${r.wristl.toFixed(0)} up ${r.elbowUpl.toFixed(2)} | knees ${r.kneer.toFixed(0)}/${r.kneel.toFixed(0)}${bad.length ? '   <-- ' + bad.join(', ') : ''}`);
  }
  await p.close();
}
await b.close();
console.log(flagged ? `\n${flagged} flagged samples` : '\nall within range');
process.exit(flagged ? 1 : 0);
