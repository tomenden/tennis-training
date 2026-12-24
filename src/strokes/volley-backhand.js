// One-handed backhand volley at the net (right-handed player, backhand side =
// -X): the other side of the volley page. Same split step and grip as volley.js.
import * as THREE from 'three';
import { READY, SPLIT, SPLIT_CARD, SHARED_FIXES } from './volley.js';
const v = (x, y, z) => new THREE.Vector3(x, y, z);

const PUNCH = {
  pelvis: v(-0.18, 0.86, -0.34), pelvisYaw: 36, chestYaw: 44, lean: 18,
  lf: v(-0.34, 0.02, 0.02), lfYaw: 40, rf: v(-0.16, 0, -0.52), rfYaw: 28,
  arm: { elbow: [0.85, 0.27, -0.44], fore: [0.98, 0.06, 0.21], pro: -132, ext: 4, dev: -6 },
  lh: v(-0.64, 0.98, 0.14),
};

const KEYS = [
  { t: 0, ...READY },
  { t: 0.3, ...SPLIT },
  // Wrist angles found with scripts/author-arm.mjs.
  { // shoulder turn only: the left hand on the throat sets the racket in front
    t: 0.52, pelvis: v(-0.05, 0.84, -0.02), pelvisYaw: 30, chestYaw: 50, lean: 17,
    lf: v(-0.36, 0, 0.04), lfYaw: 40, rf: v(0.33, 0, 0), rfYaw: 12,
    arm: { elbow: [0.72, 0.11, -0.69], fore: [0.62, -0.53, 0.58], pro: -132, ext: 24, dev: -18 },
    lh: 'throat',
  },
  { // right foot steps across and forward, racket still waiting in front
    t: 0.72, pelvis: v(-0.1, 0.83, -0.13), pelvisYaw: 38, chestYaw: 54, lean: 18,
    lf: v(-0.36, 0, 0.04), lfYaw: 40, rf: v(-0.02, 0.06, -0.36), rfYaw: 28,
    arm: { elbow: [0.76, 0.13, -0.64], fore: [0.64, -0.46, 0.62], pro: -140, ext: 20, dev: -22 },
    lh: 'throat',
  },
  { // contact: well in front, wrist firm, racket head up, left arm going back
    t: 0.88, pelvis: v(-0.16, 0.85, -0.29), pelvisYaw: 38, chestYaw: 48, lean: 18,
    lf: v(-0.36, 0, 0.04), lfYaw: 40, rf: v(-0.16, 0, -0.52), rfYaw: 28,
    arm: { elbow: [0.83, 0.25, -0.49], fore: [0.91, -0.1, 0.39], pro: -132, ext: 4, dev: -14 },
    lh: v(-0.78, 1.0, -0.06),
  },
  { t: 1.0, ...PUNCH }, // short punch from the shoulder, forward and slightly down
  { t: 1.35, ...PUNCH },
  { // shoulders return first, then the left hand finds the throat
    t: 1.7, pelvis: v(-0.08, 0.87, -0.14), pelvisYaw: 14, chestYaw: 14, lean: 17,
    lf: v(-0.33, 0.03, 0), lfYaw: 14, rf: v(0.12, 0.05, -0.22), rfYaw: 10,
    arm: READY.arm,
    lh: v(-0.48, 1.02, -0.46),
  },
  { t: 2.0, ...READY },
];

const PHASES = [
  { id: 'ready', name: 'Ready & split', short: 'Split', from: 0, to: 0.42, jump: 0.3,
    cue: 'Split step as they hit. Racket up in front.' },
  { id: 'turn', name: 'Shoulder turn', short: 'Turn', from: 0.42, to: 0.64, jump: 0.55,
    cue: 'Left hand sets the racket. No backswing.' },
  { id: 'step', name: 'Step across', short: 'Step', from: 0.64, to: 0.82, jump: 0.74,
    cue: 'Step across and forward with the right foot.' },
  { id: 'contact', name: 'Contact', short: 'Contact', from: 0.82, to: 0.94, jump: 0.88,
    cue: 'Meet it well in front. Firm wrist, racket head up.' },
  { id: 'finish', name: 'Punch & hold', short: 'Punch', from: 0.94, to: 1.5, jump: 1.15,
    cue: 'Short punch. Left arm goes back.' },
  { id: 'recover', name: 'Recover', short: 'Recover', from: 1.5, to: 2.01, jump: 1.8,
    cue: 'Left hand back on the throat. Split for the next one.' },
];

const CAMERAS = {
  side: { pos: [-4.0, 1.45, -0.9], target: [-0.3, 1.0, -0.3], label: 'Side' },
  behind: { pos: [0.6, 1.8, 4.0], target: [-0.3, 1.0, -0.35], label: 'Behind' },
  front: { pos: [-0.9, 1.6, -4.4], target: [-0.2, 1.0, -0.1], label: 'From the net' },
  top: { pos: [-0.4, 5.2, 1.6], target: [-0.3, 0.4, -0.35], label: 'Top' },
};

const FUNDAMENTALS = [
  {
    id: 'grip',
    title: 'Continental grip',
    cue: 'Hammer grip.',
    why: 'It is the same grip as for the forehand volley, so there is nothing to change at the net. On the backhand side it opens the strings slightly, which gives a little underspin and a low, controlled ball.',
    how: [
      'Index knuckle and heel pad on bevel 2, as if you were holding a hammer.',
      'Do not switch to the grip of your topspin backhand. There is no time to switch back.',
      'Hold it loosely while the left hand supports the racket, and firm it up just before contact.',
    ],
    phase: 'ready',
  },
  SPLIT_CARD,
  {
    id: 'turn',
    title: 'Left hand sets the racket',
    cue: 'Turn with the left hand.',
    why: 'With one hand on the handle, the racket is hard to place quickly. The left hand on the throat turns your shoulders and puts the racket behind the ball in one move, and it stops you from swinging back.',
    how: [
      'Keep the left hand on the throat and make a small shoulder turn. The racket comes with it.',
      'The racket stops in front of your left shoulder, never behind you.',
      'Racket head above the hand, right elbow bent and in front of your body.',
    ],
    phase: 'turn',
  },
  {
    id: 'step',
    title: 'Step across with the right foot',
    cue: 'Right foot to the ball.',
    why: 'The backhand volley gets its pace from your body moving forward. Stepping across with the right foot keeps the shoulders turned and brings the right shoulder toward the ball.',
    how: [
      'Push off the left foot and step forward and across with the right.',
      'Land as you meet the ball, with your weight on the right foot.',
      'Low ball: bend the knees and keep the racket head up. Do not drop the racket head to reach it.',
    ],
    phase: 'step',
  },
  {
    id: 'contact',
    title: 'Contact well out front',
    cue: 'Meet it early.',
    why: 'The contact point is further forward than on the forehand volley, because the hitting shoulder is already in front. Out there the arm is firm behind the racket. Beside your body it has no strength, and the ball pushes the racket back.',
    how: [
      'Meet the ball ahead of your right foot, with the arm long and the elbow slightly bent.',
      'Wrist firm, racket head above the hand.',
      'Strings facing the target and slightly open.',
    ],
    phase: 'contact',
  },
  {
    id: 'finish',
    title: 'Short punch, left arm back',
    cue: 'Punch and spread.',
    why: 'A short push from the shoulder is all the ball needs. The left arm going back as the right goes forward keeps you balanced and stops the chest from opening.',
    how: [
      'Punch forward and slightly down from the shoulder, about a forearm length. The wrist does not move.',
      'Let go of the throat as you start forward, and let the left arm go back.',
      'Hold the finish for a moment, then left hand back on the throat and split again.',
    ],
    phase: 'finish',
  },
];

const FIXES = [
  {
    symptom: 'Backhand volley feels weak',
    cause: 'You are pushing with the arm alone, with your chest facing the net. The pace has to come from the shoulder turn and the step.',
    fix: 'Turn, then right foot.',
    drill: 'Turn with the left hand on the throat, step with the right foot, and let the left arm go back as the racket goes forward. 10 slow ones, then 10 with a ball.',
  },
  {
    symptom: 'Volleys flying long',
    cause: 'You are swinging. The racket goes back past your shoulder, and your swing adds to the pace the ball already has.',
    fix: 'Left hand stops the racket.',
    drill: 'Shadow volleys with your back almost touching the fence. Let go of the throat only when the racket starts forward.',
  },
  {
    symptom: 'Late, ball pushes the racket back',
    cause: 'You wait for the ball and meet it beside your body, where the arm has no support behind it.',
    fix: 'Meet it early.',
    drill: 'Have someone feed gentle balls and catch each one on the strings with the racket ahead of your right foot. Then punch from the same spot.',
  },
  {
    symptom: 'Wrist gives way, the ball floats',
    cause: 'A floppy wrist. The racket head drops or flicks at contact, so the angle of the strings changes on every ball.',
    fix: 'Squeeze and punch.',
    drill: 'Hold the racket short, just above the grip, and block 10 volleys. Squeeze the handle just before each contact and keep the wrist still.',
  },
  {
    symptom: 'Low volleys going into the net',
    cause: 'You drop the racket head to reach the ball instead of bending your knees, so the strings do not lift it.',
    fix: 'Knees down, racket head up.',
    drill: 'Have someone feed 10 low balls. Bring the back knee close to the ground on every one, and open the strings a little more.',
  },
  {
    symptom: 'Ball straight at the body',
    cause: 'You hesitate between forehand and backhand, and the ball gets too close to hit with either.',
    fix: 'Backhand. Elbow out.',
    drill: 'Have someone feed balls straight at your chest. Block them with the backhand face, the racket in front of you and the elbow up and forward.',
  },
  ...SHARED_FIXES,
];

const GRIP_INFO = {
  continental: {
    tag: 'Use this',
    title: 'Continental: the hammer grip',
    bevel: 2,
    points: [
      'Index knuckle and heel pad on <b>bevel 2</b>, as if you were holding a hammer.',
      'One grip for the backhand and the forehand volley, so you never have to switch at the net.',
      'On the backhand side the strings open slightly by themselves. Keep the wrist firm and let them.',
    ],
    tip: 'It is also the grip for the slice. The backhand volley feels like the first half of a slice, without the swing.',
  },
  easternFh: {
    tag: 'Avoid at the net',
    title: 'Eastern forehand: the frying-pan grip',
    bevel: 3,
    points: [
      'Index knuckle on <b>bevel 3</b>, the palm flat behind the handle on the forehand side.',
      'On a backhand volley nothing is behind the handle, so the racket gives way to the ball.',
      'The strings point up, and you have to bend the wrist to square them.',
    ],
    tip: 'If your backhand volleys are weak, check that you are not holding this grip.',
  },
  eastern: {
    tag: 'Drives only',
    title: 'Eastern backhand',
    bevel: 1,
    points: [
      'Index knuckle on <b>bevel 1</b>, your one-handed drive grip.',
      'It feels strong on a high backhand volley, but the strings are too closed to lift a low one.',
      'If the next ball comes to your forehand, there is no time to switch.',
    ],
    tip: 'Use the approach shot to make the switch: hit the approach, change the grip as you move in.',
  },
};

const CARD_CLIPS = {
  grip: { kind: 'grip' },
  split: {
    range: [0.0, 0.5], speed: 0.45,
    view: { pos: [-0.8, 1.5, -3.8], target: [-0.05, 0.8, 0], fov: 32 },
    opts: { trail: false, bodyLines: false, ball: true },
  },
  turn: {
    range: [0.3, 0.8], speed: 0.4,
    view: { pos: [-2.4, 1.8, -2.6], target: [-0.2, 1.05, -0.2], fov: 30 },
    opts: { trail: false, bodyLines: true, ball: true },
  },
  step: {
    range: [0.5, 1.0], speed: 0.4,
    view: { pos: [-2.8, 1.4, -2.2], target: [-0.15, 0.5, -0.3], fov: 32 },
    opts: { trail: false, bodyLines: false, ball: true },
  },
  contact: {
    range: [0.7, 1.05], speed: 0.25,
    view: { pos: [-3.2, 1.5, -1.4], target: [-0.45, 1.1, -0.6], fov: 30 },
    opts: { trail: true, bodyLines: false, ball: true },
  },
  finish: {
    range: [0.72, 1.4], speed: 0.4,
    view: { pos: [-3.8, 1.5, -1.0], target: [-0.3, 1.1, -0.4], fov: 34 },
    opts: { trail: true, bodyLines: true, ball: true },
  },
};

export default {
  id: 'volley-backhand',
  name: 'Backhand volley',
  short: 'Volley',
  brand: 'Volley Zone',
  side: 'backhand',
  keys: KEYS,
  contact: 0.88,
  phases: PHASES,
  cameras: CAMERAS,
  court: { baseZ: 9.3, centerX: 0.6 }, // about 2.6 m from the net
  gripTwist: 72, // continental
  trail: [0.5, 1.05],
  holds: [0.88, 1.15],
  ball: [
    { t: 0, p: (c) => v(c.x + 1.4, 1.1, -16) },
    { t: 0.88, p: 'contact' },
    { t: 1.58, p: (c) => v(c.x + 2.4, 0.035, -10.5) }, // low and firm over the net
    { t: 2.1, p: (c) => v(c.x + 2.8, 0.035, -14) },
  ],
  look: { hold: [1.05, 1.35], release: [1.5, 1.9], after: (c) => v(c.x + 1.5, 1.0, -10), forward: v(0, 1.1, -10) },
  fundamentalsTitle: 'The six things that matter',
  fundamentals: FUNDAMENTALS,
  fixes: FIXES,
  routineCues: [
    'Split as they hit.',
    'Turn with the left hand.',
    'Right foot to the ball.',
    'Meet it early.',
    'Firm wrist. Head up.',
    'Punch and spread.',
  ],
  rhythm: 'say <b>“split”</b> when the opponent hits, <b>“hit”</b> at contact',
  watchCues: ['Split. Left hand sets the racket.', 'Right foot across.', 'Meet it early. Short punch.'],
  shadow: { words: ['Split', 'Turn', 'Step', 'Punch'], marks: [0.3, 0.52, 0.72, 0.88], start: 0.1, end: 1.3 },
  grips: ['continental', 'easternFh', 'eastern'],
  grip: 'continental',
  gripClip: ['easternFh', 'continental'],
  gripInfo: GRIP_INFO,
  clips: CARD_CLIPS,
};
