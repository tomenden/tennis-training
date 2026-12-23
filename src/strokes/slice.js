// Backhand slice (one-handed, right-handed player, backhand side = -X).
import * as THREE from 'three';
const v = (x, y, z) => new THREE.Vector3(x, y, z);

const READY = {
  pelvis: v(0, 0.92, 0), pelvisYaw: 0, chestYaw: 0, lean: 14,
  lf: v(-0.28, 0, 0), lfYaw: 0, rf: v(0.28, 0, 0), rfYaw: 0,
  arm: { elbow: [0.42, 0.1, -0.9], fore: [0.83, -0.52, 0.22], pro: -88, ext: -4, dev: -10 },
  lh: 'throat',
};

// Each key gives the right arm (key.arm in src/pose.js); the racket follows
// from the hand. Wrist angles found with scripts/author-arm.mjs.
//
// Everything before contact. The drop shot uses these same keys, which is
// what disguises it.
export const PREPARATION = [
  { t: 0, ...READY },
  { // split step landing
    t: 0.3, pelvis: v(0, 0.85, 0), pelvisYaw: 0, chestYaw: 4, lean: 16,
    lf: v(-0.33, 0, 0), lfYaw: -5, rf: v(0.33, 0, 0), rfYaw: 5,
    arm: READY.arm,
    lh: 'throat',
  },
  { // unit turn, left hand takes the racket back, head up
    t: 0.6, pelvis: v(-0.05, 0.87, 0.05), pelvisYaw: 50, chestYaw: 92, lean: 15,
    lf: v(-0.22, 0, 0.18), lfYaw: 80, rf: v(0.22, 0, 0.0), rfYaw: 30,
    arm: { elbow: [0.6, -0.35, -0.72], fore: [0.52, -0.77, 0.36], pro: -120, ext: 12, dev: -10 },
    lh: 'throat',
  },
  { // high take-back by the left shoulder, face slightly open, stepping in
    t: 0.88, pelvis: v(-0.12, 0.85, 0.0), pelvisYaw: 68, chestYaw: 108, lean: 18,
    lf: v(-0.16, 0, 0.3), lfYaw: 88, rf: v(-0.12, 0.07, -0.2), rfYaw: 50,
    arm: { elbow: [0.68, -0.55, -0.48], fore: [0.42, -0.68, 0.6], pro: -132, ext: -12, dev: -14 },
    lh: 'throat',
  },
  { // front foot planted, left hand lets go, racket starts down and forward
    t: 1.06, pelvis: v(-0.2, 0.82, -0.06), pelvisYaw: 74, chestYaw: 102, lean: 20,
    lf: v(-0.16, 0, 0.3), lfYaw: 88, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    arm: { elbow: [0.65, 0.05, -0.75], fore: [0.96, -0.13, 0.26], pro: -128, ext: -8, dev: -2 },
    lh: v(-0.36, 1.08, 0.45),
  },
];
// Coming back: the shoulders return first, then the left hand finds the throat.
export const RETURNING = {
  pelvis: v(-0.12, 0.9, -0.05), pelvisYaw: 25, chestYaw: 24, lean: 14,
  lf: v(-0.28, 0.04, 0.08), lfYaw: 28, rf: v(0.05, 0.05, -0.12), rfYaw: 16,
  arm: READY.arm,
  lh: v(-0.3, 1.12, -0.28),
};
export const RECOVERED = { ...READY, pelvis: v(-0.05, 0.92, 0), lf: v(-0.33, 0, 0), rf: v(0.23, 0, 0) };

const FINISH = {
  pelvis: v(-0.26, 0.86, -0.16), pelvisYaw: 78, chestYaw: 82, lean: 15,
  lf: v(-0.16, 0.02, 0.3), lfYaw: 82, rf: v(-0.3, 0, -0.45), rfYaw: 48,
  arm: { elbow: [0.34, 0.92, -0.2], fore: [-0.04, 0.99, -0.12], pro: -152, ext: 12, dev: -14 },
  lh: v(-0.02, 1.08, 0.56),
};

const KEYS = [
  ...PREPARATION,
  { // contact: beside the front foot, arm long, wrist firm, face slightly open
    t: 1.2, pelvis: v(-0.24, 0.82, -0.12), pelvisYaw: 78, chestYaw: 92, lean: 19,
    lf: v(-0.16, 0, 0.3), lfYaw: 85, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    arm: { elbow: [0.73, 0.6, -0.32], fore: [0.55, 0.79, -0.26], pro: -144, ext: 4, dev: -6 },
    lh: v(-0.16, 1.04, 0.54),
  },
  { // through the ball, strings keep facing the target
    t: 1.34, pelvis: v(-0.26, 0.83, -0.15), pelvisYaw: 78, chestYaw: 86, lean: 17,
    lf: v(-0.16, 0, 0.3), lfYaw: 85, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    arm: { elbow: [0.52, 0.8, -0.3], fore: [0.32, 0.86, -0.4], pro: -144, ext: 12, dev: -10 },
    lh: v(-0.06, 1.08, 0.6),
  },
  { t: 1.6, ...FINISH }, // long finish, arm out toward the target, still sideways
  { t: 1.95, ...FINISH },
  { t: 2.3, ...RETURNING },
  { t: 2.6, ...RECOVERED },
];

const PHASES = [
  { id: 'ready', name: 'Ready & split', short: 'Ready', from: 0, to: 0.42, jump: 0.3,
    cue: 'Split step as they hit. Light feet.' },
  { id: 'turn', name: 'Unit turn', short: 'Turn', from: 0.42, to: 0.8, jump: 0.62,
    cue: 'Turn sideways. Left hand takes it back.' },
  { id: 'load', name: 'High take-back', short: 'High', from: 0.8, to: 1.1, jump: 0.92,
    cue: 'Racket above the ball. Step in.' },
  { id: 'contact', name: 'Contact', short: 'Contact', from: 1.1, to: 1.27, jump: 1.2,
    cue: 'Firm wrist. Strings slightly open.' },
  { id: 'finish', name: 'Through & long', short: 'Finish', from: 1.27, to: 1.98, jump: 1.7,
    cue: 'Through the ball, out to the target.' },
  { id: 'recover', name: 'Recover', short: 'Recover', from: 1.98, to: 2.61, jump: 2.4,
    cue: 'Back to ready. The slice bought you time.' },
];

const CAMERAS = {
  side: { pos: [-4.0, 1.45, -0.7], target: [-0.3, 1.0, -0.2], label: 'Side' },
  behind: { pos: [0.6, 1.8, 4.0], target: [-0.35, 1.0, -0.3], label: 'Behind' },
  front: { pos: [-0.9, 1.6, -4.4], target: [-0.3, 1.0, 0], label: 'From the net' },
  top: { pos: [-0.4, 5.2, 1.6], target: [-0.4, 0.4, -0.3], label: 'Top' },
};

const FUNDAMENTALS = [
  {
    id: 'high',
    title: 'Turn, and start above the ball',
    cue: 'Racket high.',
    why: 'Backspin comes from strings that travel from high to low across the back of the ball. If the racket starts at ball height, there is no room to come down to it and you end up scooping.',
    how: [
      'Turn your shoulders sideways. The left hand on the throat takes the racket back.',
      'Racket head up by your left shoulder, right elbow bent and relaxed.',
      'On a low ball, bend your knees instead of dropping the racket head.',
    ],
    phase: 'load',
  },
  {
    id: 'grip',
    title: 'Continental grip',
    cue: 'Hammer grip.',
    why: 'The continental opens the strings slightly on the backhand side without any wrist work. With the eastern backhand grip of a topspin drive the face is too closed, and the ball goes into the net.',
    how: [
      'Index knuckle and heel pad on bevel 2.',
      'Switch during the turn: the left hand holds the throat while the right hand rotates.',
      'It is the same grip as for the volley, the drop shot and the serve.',
    ],
    phase: 'turn',
  },
  {
    id: 'path',
    title: 'Swing forward, only slightly down',
    cue: 'Through, not down.',
    why: 'The word "slice" makes people chop. A chop gives lots of spin and no depth, so the ball floats and sits up. Swinging mostly forward gives the ball weight and keeps it low.',
    how: [
      'The racket comes down to the ball, then levels out through it.',
      'Think of sliding the strings along a table top toward the net.',
      'The yellow trail shows it: down from the shoulder, then long and flat.',
    ],
    phase: 'finish',
  },
  {
    id: 'contact',
    title: 'Firm wrist, slightly open strings',
    cue: 'Firm and quiet.',
    why: 'A small tilt is enough to lift the ball over the net with backspin. More tilt makes it pop up, and a loose wrist changes the angle on every shot.',
    how: [
      'Meet the ball beside your front foot or just ahead of it, a little later than a topspin drive.',
      'Tilt the strings only slightly toward the sky. They still mostly face the target.',
      'Arm long but not locked. The swing comes from the shoulder, not from the wrist.',
    ],
    phase: 'contact',
  },
  {
    id: 'sideways',
    title: 'Stay sideways, left arm back',
    cue: 'Left arm stays behind.',
    why: 'If the chest opens toward the net, the racket cuts across the ball and it drifts wide with no depth. The left arm going back holds the shoulders in place.',
    how: [
      'As the right arm goes forward, let the left arm go back.',
      'Weight on the front foot at contact, head still.',
      'At the finish your chest still faces the side fence.',
    ],
    phase: 'finish',
  },
  {
    id: 'deep',
    title: 'Finish long, land it deep',
    cue: 'Send it deep.',
    why: 'A deep slice stays low, so the opponent has to hit up, and it travels slowly enough to give you time to recover. A short, high one is an easy ball to attack.',
    how: [
      'Reach out toward the target after contact, strings slightly open.',
      'Low over the net, landing past the service line.',
      'Use it when you are stretched, when the ball is low, or to change the rhythm.',
    ],
    phase: 'recover',
  },
];

const FIXES = [
  {
    symptom: 'Ball floats and sits up',
    cause: 'The strings are too open, or you are chopping down instead of swinging forward.',
    fix: 'Through, not down.',
    drill: 'Rally 10 slices through an imaginary window between the net tape and one racket length above it.',
  },
  {
    symptom: 'Slices going into the net',
    cause: 'The face is closed, usually from keeping the topspin grip, or the swing goes too steeply down.',
    fix: 'Hammer grip. Slightly open.',
    drill: 'Stop at contact and look at the strings. They should face the target with a small tilt toward the sky.',
  },
  {
    symptom: 'Landing short, no depth',
    cause: 'The swing stops at the ball, or your weight stays on the back foot.',
    fix: 'Step in. Finish long.',
    drill: 'Hit 10 slices and hold the finish for two seconds. Count only the ones that land past the service line.',
  },
  {
    symptom: 'Ball drifts off to the side',
    cause: 'The chest opens early and the racket cuts across the ball.',
    fix: 'Left arm stays behind.',
    drill: 'Shadow 5 swings and freeze: right arm toward the net, left arm toward the back fence.',
  },
  {
    symptom: 'Wrist feels floppy or sore',
    cause: 'You are making the spin with your wrist instead of with the path of the racket.',
    fix: 'Firm wrist, swing from the shoulder.',
    drill: 'Mini-tennis inside the service boxes, slices only, with the wrist angle unchanged from start to finish. If pain continues, stop and have it checked.',
  },
  {
    symptom: 'Low balls feel awkward',
    cause: 'You bend at the waist and drop the racket head instead of bending the knees.',
    fix: 'Get down with your legs.',
    drill: 'Have someone feed low balls. Try to have the back knee close to the ground at contact.',
  },
  {
    symptom: 'Tight, overthinking everything',
    cause: 'Focusing on your body (internal focus) disrupts automatic movement. This is well documented in motor-learning research.',
    fix: 'One cue, then think only about the ball.',
    drill: 'Say "bounce" when the ball lands and "through" when it meets your strings. Nothing else.',
  },
];

const GRIP_INFO = {
  continental: {
    tag: 'Use this',
    title: 'Continental: the hammer grip',
    bevel: 2,
    points: [
      'Index knuckle and heel pad on <b>bevel 2</b>, as if you were about to hammer with the edge of the frame.',
      'On the backhand side the strings open slightly by themselves, which is what a slice needs.',
      'Switch to it during the turn, with the left hand on the throat.',
    ],
    tip: 'The drop shot uses this same grip, so learning the slice is most of the way to learning the drop shot.',
  },
  eastern: {
    tag: 'Drives only',
    title: 'Eastern backhand: knuckle on top',
    bevel: 1,
    points: [
      'Index knuckle on <b>bevel 1</b>, the topspin drive grip.',
      'The face is square or closed, so a high-to-low swing sends the ball into the net.',
      'Opening the face from here takes a bent wrist, which is hard to repeat.',
    ],
    tip: 'If your slices keep finding the net, check the grip before you change the swing.',
  },
};

const CARD_CLIPS = {
  high: {
    range: [0.25, 1.02], speed: 0.45,
    view: { pos: [-3.4, 1.7, 1.6], target: [-0.2, 1.05, 0.05], fov: 32 },
    opts: { trail: false, bodyLines: true, ball: true },
  },
  grip: { kind: 'grip' },
  path: {
    range: [0.88, 1.65], speed: 0.4,
    view: { pos: [-3.8, 1.25, -0.6], target: [-0.4, 0.95, -0.3], fov: 36 },
    opts: { trail: true, bodyLines: false, ball: true },
  },
  contact: {
    range: [1.06, 1.36], speed: 0.25,
    view: { pos: [-2.5, 1.4, -2.9], target: [-0.6, 0.95, -0.4], fov: 30 },
    opts: { trail: false, bodyLines: false, ball: true },
  },
  sideways: {
    range: [1.0, 1.9], speed: 0.45,
    view: { pos: [-0.4, 4.6, 1.4], target: [-0.4, 0.6, -0.25], fov: 36 },
    opts: { trail: false, bodyLines: true, ball: true },
  },
  deep: {
    range: [1.1, 2.55], speed: 0.6,
    view: { pos: [2.6, 2.6, 5.5], target: [-1.2, 0.7, -9], fov: 34 },
    opts: { trail: false, bodyLines: false, ball: true },
  },
};

export default {
  id: 'slice',
  name: 'Slice',
  short: 'Slice',
  brand: 'Slice Zone',
  blurb: 'Backhand slice: start high, swing through, send it deep and low.',
  keys: KEYS,
  contact: 1.2,
  phases: PHASES,
  cameras: CAMERAS,
  court: { baseZ: 0.9, centerX: -1.2 },
  gripTwist: 72, // continental
  trail: [0.95, 1.6],
  holds: [1.2, 1.75],
  ball: [
    { t: 0, p: (c) => v(c.x - 0.8, 1.3, -14) },
    { t: 0.86, p: (c) => v(c.x - 0.15, 0.035, -4.2) },
    { t: 1.2, p: 'contact' },
    { t: 2.05, p: (c) => v(c.x + 0.6, 0.035, -20.5) }, // low over the net, deep
    { t: 2.5, p: (c) => v(c.x + 0.8, 0.035, -25.5) }, // stays low after the bounce
  ],
  look: { hold: [1.45, 1.85], release: [2.0, 2.4], after: (c) => v(c.x + 0.5, 0.5, -18), forward: v(-0.2, 1.1, -10) },
  fundamentalsTitle: 'The six things that matter',
  fundamentals: FUNDAMENTALS,
  fixes: FIXES,
  routineCues: ['Racket high.', 'Through, not down.', 'Firm and quiet.', 'Left arm stays behind.', 'Send it deep.', 'Low over the net.'],
  watchCues: ['Turn. Racket high.', 'Through, not down.', 'Finish long.'],
  shadow: { words: ['Turn', 'High', 'Through', 'Hold'], marks: [0.55, 0.92, 1.2, 1.7], start: 0.2, end: 1.95 },
  grips: ['continental', 'eastern'],
  grip: 'continental',
  gripClip: ['eastern', 'continental'],
  gripInfo: GRIP_INFO,
  clips: CARD_CLIPS,
};
