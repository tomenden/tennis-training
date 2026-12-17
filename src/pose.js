// Keyframed one-handed backhand (right-handed player, world space, metres).
// Court: player near baseline, net toward -Z. Player's right = +X, so the
// backhand side is -X. Yaw is rotation about +Y (three.js convention):
// yaw 0 faces the net, yaw 90 faces the left (backhand) sideline.
import * as THREE from 'three';
import { S } from './stroke.js';

export const DIM = {
  thigh: 0.427,
  shin: 0.443,
  ankle: 0.072,
  spine: 0.40, // matched to the MPFB rig (hip joint to shoulder joint minus the 5 cm hip drop)
  hipHalf: 0.108,
  shoulderHalf: 0.2,
  upperArm: 0.252,
  forearm: 0.33, // includes the hand up to the grip
  racketHandToHead: 0.45,
  racketHandToThroat: 0.22,
};

const v = (x, y, z) => new THREE.Vector3(x, y, z);

// Keys come from the page's stroke (src/strokes/*.js). Per key:
// t, pelvis, pelvisYaw, chestYaw, lean (deg, toward the chest), lf/rf + yaw
// (feet), rh (racket hand), racketDir (shaft), racketNormal (strings normal,
// roughly the back-of-hand side of the grip), lh ('throat' = left hand rides
// on the racket throat, or a world position).
export const KEYS = S.keys;
export const DURATION = KEYS[KEYS.length - 1].t;
export const CONTACT_T = S.contact;

export const PHASES = S.phases;

export function phaseAt(t) {
  return PHASES.find((p) => t >= p.from && t < p.to) ?? PHASES[PHASES.length - 1];
}

// ---------- helpers ----------
const UP = v(0, 1, 0);
const yawFwd = (deg) => {
  const r = THREE.MathUtils.degToRad(deg);
  return v(-Math.sin(r), 0, -Math.cos(r));
};
const yawRight = (deg) => {
  const r = THREE.MathUtils.degToRad(deg);
  return v(Math.cos(r), 0, -Math.sin(r));
};

function racketBasis(dir, normal) {
  const y = dir.clone().normalize();
  const z = normal.clone().addScaledVector(y, -normal.dot(y)).normalize();
  const x = new THREE.Vector3().crossVectors(y, z).normalize();
  return new THREE.Matrix4().makeBasis(x, y, z);
}

// Racket orientation per key as a quaternion, all on the same hemisphere, so
// in-between frames rotate the racket the short way instead of blending the
// string normal (which spins the racket when the normal flips sides).
{
  let prev = null;
  for (const k of KEYS) {
    const q = new THREE.Quaternion().setFromRotationMatrix(racketBasis(k.racketDir, k.racketNormal));
    if (prev && prev.dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
    k.racketQ = q;
    prev = q;
  }
}

function interpQuat(t) {
  const [k0, k1, k2, k3, u] = segment(t);
  const [a0, a1, a2, a3] = [k0.racketQ, k1.racketQ, k2.racketQ, k3.racketQ];
  const c = (f) => cr(a0[f], a1[f], a2[f], a3[f], u);
  return new THREE.Quaternion(c('x'), c('y'), c('z'), c('w')).normalize();
}

// Resolve 'throat' left-hand placements to world positions once.
for (const k of KEYS) {
  k.onThroat = k.lh === 'throat' ? 1 : 0;
  if (k.lh === 'throat') {
    k.lhPos = k.rh.clone().addScaledVector(k.racketDir.clone().normalize(), DIM.racketHandToThroat);
  } else {
    k.lhPos = k.lh;
  }
}

function cr(p0, p1, p2, p3, u) {
  const u2 = u * u, u3 = u2 * u;
  return 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3);
}

function segment(t) {
  t = THREE.MathUtils.clamp(t, 0, DURATION - 1e-6);
  let i = 0;
  while (i < KEYS.length - 2 && t >= KEYS[i + 1].t) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const u = (t - a.t) / (b.t - a.t);
  return [KEYS[Math.max(0, i - 1)], a, b, KEYS[Math.min(KEYS.length - 1, i + 2)], u];
}

function interp(t, key) {
  const [k0, k1, k2, k3, u] = segment(t);
  const a0 = k0[key], a1 = k1[key], a2 = k2[key], a3 = k3[key];
  if (typeof a1 === 'number') return cr(a0, a1, a2, a3, u);
  return v(cr(a0.x, a1.x, a2.x, a3.x, u), cr(a0.y, a1.y, a2.y, a3.y, u), cr(a0.z, a1.z, a2.z, a3.z, u));
}

function twoBoneIK(root, target, l1, l2, pole) {
  const toT = target.clone().sub(root);
  let d = toT.length();
  const dir = toT.normalize();
  d = THREE.MathUtils.clamp(d, Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const perp = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  const mid = root.clone().addScaledVector(dir, a).addScaledVector(perp, h);
  const end = root.clone().addScaledVector(dir, d);
  return { mid, end };
}

// ---------- main ----------
export function poseAt(t) {
  const pelvis = interp(t, 'pelvis');
  const pelvisYaw = interp(t, 'pelvisYaw');
  const chestYaw = interp(t, 'chestYaw');
  const lean = THREE.MathUtils.degToRad(interp(t, 'lean'));

  const pR = yawRight(pelvisYaw);
  const cF = yawFwd(chestYaw), cR = yawRight(chestYaw);
  const spineDir = UP.clone().multiplyScalar(Math.cos(lean)).addScaledVector(cF, Math.sin(lean));
  const shoulderC = pelvis.clone().addScaledVector(spineDir, DIM.spine);
  const rShoulder = shoulderC.clone().addScaledVector(cR, DIM.shoulderHalf);
  const lShoulder = shoulderC.clone().addScaledVector(cR, -DIM.shoulderHalf);
  const rHip = pelvis.clone().addScaledVector(pR, DIM.hipHalf).add(v(0, -0.05, 0));
  const lHip = pelvis.clone().addScaledVector(pR, -DIM.hipHalf).add(v(0, -0.05, 0));

  const leg = (hip, footKey, yawKey) => {
    const foot = interp(t, footKey);
    const yaw = interp(t, yawKey);
    const ankle = foot.clone().add(v(0, DIM.ankle, 0));
    const toe = yawFwd(yaw);
    const { mid: knee, end } = twoBoneIK(hip, ankle, DIM.thigh, DIM.shin, toe.clone().add(v(0, 0.2, 0)));
    return { hip, knee, ankle: end, foot, yaw };
  };

  const rh = interp(t, 'rh');
  // On the throat keys the left hand is exactly on the (interpolated) racket
  // throat; in between it blends to its own path.
  const onThroat = THREE.MathUtils.clamp(interp(t, 'onThroat'), 0, 1);
  const lh = interp(t, 'lhPos');
  const racketQ = interpQuat(t);
  const racketDir = new THREE.Vector3(0, 1, 0).applyQuaternion(racketQ);

  // A stroke can author the elbow: rPole points from the shoulder toward it.
  const rPole = KEYS[0].rPole ? interp(t, 'rPole') : v(0, -1, 0).addScaledVector(cR, 0.3).addScaledVector(cF, -0.3);
  const lPole = v(0, -1, 0).addScaledVector(cR, -0.3).addScaledVector(cF, -0.2);
  const rArm = twoBoneIK(rShoulder, rh, DIM.upperArm, DIM.forearm, rPole);
  lh.lerp(rArm.end.clone().addScaledVector(racketDir, DIM.racketHandToThroat), onThroat);
  const lArm = twoBoneIK(lShoulder, lh, DIM.upperArm, DIM.forearm, lPole);

  const racketM = new THREE.Matrix4().makeRotationFromQuaternion(racketQ);
  const head = shoulderC.clone().addScaledVector(spineDir, 0.21).addScaledVector(cF, 0.02);

  return {
    pelvis, pelvisYaw, chestYaw, spineDir, shoulderC, cF, cR, pR,
    rShoulder, lShoulder, rHip, lHip, head,
    rElbow: rArm.mid, rHand: rArm.end, lElbow: lArm.mid, lHand: lArm.end, lOnThroat: onThroat,
    lLeg: leg(lHip, 'lf', 'lfYaw'), rLeg: leg(rHip, 'rf', 'rfYaw'),
    racketM, racketDir,
    racketHead: rArm.end.clone().addScaledVector(racketDir, DIM.racketHandToHead),
  };
}

// ---------- ball ----------
const G = 9.81;
function ballistic(p0, p1, dt, s) {
  const vy = (p1.y - p0.y + 0.5 * G * dt * dt) / dt;
  return v(
    THREE.MathUtils.lerp(p0.x, p1.x, s / dt),
    p0.y + vy * s - 0.5 * G * s * s,
    THREE.MathUtils.lerp(p0.z, p1.z, s / dt),
  );
}

// S.ball: points the ball passes through, ballistic in between. p is a
// position, (contact) => position, 'contact' (racket head at contact) or
// 'hand' (in the left hand: the ball follows the hand until this point).
export function makeBallPath() {
  const contact = poseAt(CONTACT_T).racketHead;
  const handBall = (t) => {
    const p = poseAt(t);
    return p.lHand.clone().addScaledVector(p.spineDir, 0.03).add(v(0, 0.04, 0));
  };
  const pts = S.ball.map((b) => ({
    t: b.t,
    hand: b.p === 'hand',
    p: b.p === 'contact' ? contact : b.p === 'hand' ? handBall(b.t) : typeof b.p === 'function' ? b.p(contact) : b.p,
  }));
  return {
    contact,
    at(t) {
      if (pts[0].hand && t < pts[0].t) return handBall(t);
      for (let i = 0; i + 1 < pts.length; i++) {
        const a = pts[i], b = pts[i + 1];
        if (t >= a.t && t < b.t) return ballistic(a.p, b.p, b.t - a.t, t - a.t);
      }
      return null;
    },
  };
}
