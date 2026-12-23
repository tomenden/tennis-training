// Backhand drop shot (one-handed slice, right-handed player, backhand side = -X).
// Every key before contact is the slice's, so the shot is disguised until late.
import * as THREE from 'three';
import { PREPARATION, RETURNING, RECOVERED } from './slice.js';
const v = (x, y, z) => new THREE.Vector3(x, y, z);

// Each key gives the right arm (key.arm in src/pose.js); the racket follows
// from the hand. Wrist angles found with scripts/author-arm.mjs.
const KEYS = [
  ...PREPARATION,
  { // contact: face open, under the ball, soft hands
    t: 1.2, pelvis: v(-0.24, 0.8, -0.12), pelvisYaw: 80, chestYaw: 92, lean: 22,
    lf: v(-0.16, 0, 0.3), lfYaw: 85, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    arm: { elbow: [0.68, 0.5, -0.5], fore: [0.48, 0.85, -0.22], pro: -164, ext: 20, dev: -10 },
    lh: v(-0.16, 1.02, 0.5),
  },
  { // short cradle under the ball
    t: 1.34, pelvis: v(-0.25, 0.81, -0.13), pelvisYaw: 80, chestYaw: 88, lean: 20,
    lf: v(-0.16, 0, 0.3), lfYaw: 85, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    arm: { elbow: [0.62, 0.6, -0.45], fore: [0.37, 0.9, -0.21], pro: -172, ext: 24, dev: -14 },
    lh: v(-0.08, 1.05, 0.56),
  },
  { // finish: short, strings to the sky
    t: 1.55, pelvis: v(-0.25, 0.84, -0.14), pelvisYaw: 78, chestYaw: 86, lean: 18,
    lf: v(-0.16, 0.02, 0.3), lfYaw: 82, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    arm: { elbow: [0.56, 0.66, -0.45], fore: [0.28, 0.95, -0.11], pro: -168, ext: 24, dev: -18 },
    lh: v(-0.02, 1.1, 0.6),
  },
  { // hold
    t: 1.9, pelvis: v(-0.25, 0.85, -0.14), pelvisYaw: 78, chestYaw: 86, lean: 17,
    lf: v(-0.16, 0.02, 0.3), lfYaw: 82, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    arm: { elbow: [0.56, 0.66, -0.45], fore: [0.28, 0.95, -0.11], pro: -168, ext: 24, dev: -18 },
    lh: v(-0.02, 1.1, 0.6),
  },
  { t: 2.22, ...RETURNING },
  { t: 2.5, ...RECOVERED },
];

const PHASES = [
  { id: 'ready', name: 'Ready & split', short: 'Ready', from: 0, to: 0.42, jump: 0.3,
    cue: 'Split step. Look for the short ball.' },
  { id: 'turn', name: 'Same turn', short: 'Turn', from: 0.42, to: 0.8, jump: 0.62,
    cue: 'Same turn as your slice. Disguise it.' },
  { id: 'load', name: 'High take-back', short: 'High', from: 0.8, to: 1.1, jump: 0.95,
    cue: 'Racket high, face slightly open. Step in.' },
  { id: 'contact', name: 'Contact', short: 'Contact', from: 1.1, to: 1.27, jump: 1.2,
    cue: 'Open the face. Catch the ball, soft hands.' },
  { id: 'finish', name: 'Short finish', short: 'Finish', from: 1.27, to: 1.95, jump: 1.6,
    cue: 'Short and under. Strings to the sky.' },
  { id: 'recover', name: 'Close in', short: 'Close', from: 1.95, to: 2.51, jump: 2.3,
    cue: 'Move in. Expect the dig.' },
];

const CAMERAS = {
  side: { pos: [-4.0, 1.45, -0.7], target: [-0.3, 1.0, -0.2], label: 'Side' },
  behind: { pos: [0.6, 1.8, 4.0], target: [-0.35, 1.0, -0.3], label: 'Behind' },
  front: { pos: [-0.9, 1.6, -4.4], target: [-0.3, 1.0, 0], label: 'From the net' },
  top: { pos: [-0.4, 5.2, 1.6], target: [-0.4, 0.4, -0.3], label: 'Top' },
};

const FUNDAMENTALS = [
  {
    id: 'disguise',
    title: 'Same preparation as your slice',
    cue: 'Disguise it.',
    why: 'A drop shot works because the opponent expects a drive or a slice and stays back. If your preparation looks different, they start running before you hit and the drop shot becomes a gift.',
    how: [
      'Same split step, same unit turn, same high take-back as your slice.',
      'Decide late. The only change happens in the last moment before contact.',
      'Do not slow your feet or your preparation down. Slow only the racket, at contact.',
    ],
    phase: 'turn',
  },
  {
    id: 'grip',
    title: 'Continental grip',
    cue: 'Hammer grip.',
    why: 'The continental opens the racket face on the backhand side, which lets you slide under the ball and add backspin. With your eastern drive grip the face is too closed to lift a soft ball over the net.',
    how: [
      'Index knuckle on bevel 2.',
      'Make the switch with the left hand on the throat during the turn, as you do for the slice.',
      'Hold it loosely, about 3 out of 10.',
    ],
    phase: 'turn',
  },
  {
    id: 'open',
    title: 'Open the face, go under',
    cue: 'Open and under.',
    why: 'Backspin makes the ball check up and stay low after the bounce, or even spin back toward the net. Without it the ball keeps rolling toward the opponent.',
    how: [
      'From the high take-back, the racket travels down and forward under the ball.',
      'Open the face just before contact, so the strings face up and forward, about halfway to the sky.',
      'The yellow trail shows the path: high, down, then under and slightly up.',
    ],
    phase: 'load',
  },
  {
    id: 'soft',
    title: 'Soft hands',
    cue: 'Catch the ball.',
    why: 'A drop shot takes pace off the ball instead of adding it. A relaxed grip and a decelerating racket absorb the incoming speed, like catching an egg.',
    how: [
      'Grip pressure low at contact. Let the racket give a little.',
      'Much shorter swing than a slice. The racket slows down through contact.',
      'Keep your head still and watch the ball onto the strings.',
    ],
    phase: 'contact',
  },
  {
    id: 'arc',
    title: 'Arc over the net, land short',
    cue: 'Over the net, not at the tape.',
    why: 'A drop shot aimed at the tape ends up in the net. Give it a gentle arc that peaks on your side, so it drops steeply and bounces two or three times before the service line.',
    how: [
      'The ball rises off the strings and peaks before the net.',
      'Aim for the first bounce 1 to 2 metres past the net.',
      'Cross-court is the safer target: the ball crosses the lower middle of the net and the angle pulls them wide.',
    ],
    phase: 'finish',
  },
  {
    id: 'moment',
    title: 'Pick the moment, then close in',
    cue: 'Short ball, inside the baseline.',
    why: 'From the baseline the ball travels so far that the opponent has time to reach it. From inside the baseline, with the opponent deep, it wins the point or draws a weak reply.',
    how: [
      'Use it on a short, slow ball when you are inside the baseline and they are behind theirs.',
      'Best against opponents who stand far back or move badly forward.',
      'After the shot move in a few steps: their best reply is a short dig or a lob.',
    ],
    phase: 'recover',
  },
];

const FIXES = [
  {
    symptom: 'Drop shots going into the net',
    cause: 'The face is not open enough, or you are aiming at the tape. The ball has no upward arc.',
    fix: 'Open the face. Lift it over.',
    drill: 'Hit 10 drop shots aiming 1 metre above the net. The ball should peak before it crosses.',
  },
  {
    symptom: 'Sitting up or landing too deep',
    cause: 'Too much pace: the swing is too long or the grip too tight, so the ball does not slow down.',
    fix: 'Shorter swing. Soft hands.',
    drill: 'Have someone feed you 10 balls and try to make each one bounce three times before the service line.',
  },
  {
    symptom: 'Opponent reads it early',
    cause: 'Your preparation gives it away: a different take-back, slowing down, or an early grip change.',
    fix: 'Same turn as the slice.',
    drill: 'Alternate slice and drop shot at random from the same take-back. Ask your partner to call which one before you hit.',
  },
  {
    symptom: 'Ball bounces forward, no check',
    cause: 'You are pushing the ball flat instead of going under it, so it has no backspin.',
    fix: 'Open and under.',
    drill: 'Shadow the swing slowly and finish with the strings facing the sky.',
  },
  {
    symptom: 'They always get to it',
    cause: 'You play it from too deep, or the opponent is already near the net.',
    fix: 'Inside the baseline only.',
    drill: 'For one set, only play a drop shot when both feet are inside the baseline and the opponent is behind theirs.',
  },
  {
    symptom: 'Nerves on the big point',
    cause: 'Doubt during the swing makes you decelerate too much or too early.',
    fix: 'Decide early, commit fully.',
    drill: 'Pick the target spot before you turn. Once you have chosen the drop shot, finish it.',
  },
  {
    symptom: 'Tight, overthinking everything',
    cause: 'Focusing on your body (internal focus) disrupts automatic movement. This is well documented in motor-learning research.',
    fix: 'One cue, then think only about the ball.',
    drill: 'Say "bounce" when the ball lands and "soft" when it meets your strings. Nothing else.',
  },
];

const ROUTINE_CUES = [
  'Disguise it.',
  'Open and under.',
  'Catch the ball.',
  'Soft hands.',
  'Arc over the net.',
  'Hit it, then close in.',
];

const GRIP_INFO = {
  continental: {
    tag: 'Use this',
    title: 'Continental: the hammer grip',
    bevel: 2,
    points: [
      'Index knuckle and heel pad on <b>bevel 2</b>, the same grip as for a slice or a volley.',
      'On the backhand side it opens the face, so you can slide under the ball and add backspin.',
      'Switch to it during the turn, with the left hand on the throat, exactly as for the slice.',
    ],
    tip: 'If your slice and your drop shot use the same grip and the same take-back, the opponent cannot tell them apart.',
  },
  eastern: {
    tag: 'Drives only',
    title: 'Eastern backhand: knuckle on top',
    bevel: 1,
    points: [
      'Index knuckle on <b>bevel 1</b>, your topspin drive grip.',
      'The face is square or closed, so a soft ball goes into the net.',
      'Keeping this grip forces a wristy scoop to open the face.',
    ],
    tip: 'If your drop shots keep finding the net, check that you actually switched to continental.',
  },
};

const CARD_CLIPS = {
  disguise: {
    range: [0.25, 1.0], speed: 0.45,
    view: { pos: [1.4, 2.4, 3.0], target: [-0.25, 1.0, 0.05], fov: 30 },
    opts: { trail: false, bodyLines: true, ball: true },
  },
  grip: { kind: 'grip' },
  open: {
    range: [0.85, 1.55], speed: 0.4,
    view: { pos: [-3.6, 1.25, -0.5], target: [-0.4, 0.95, -0.15], fov: 34 },
    opts: { trail: true, bodyLines: false, ball: true },
  },
  soft: {
    range: [1.05, 1.42], speed: 0.25,
    view: { pos: [-2.5, 1.4, -2.9], target: [-0.6, 0.95, -0.4], fov: 30 },
    opts: { trail: false, bodyLines: false, ball: true },
  },
  arc: {
    range: [1.1, 2.7], speed: 0.6,
    view: { pos: [-9.5, 2.2, -4.6], target: [-1.0, 0.7, -4.6], fov: 62 },
    opts: { trail: false, bodyLines: false, ball: true },
  },
  moment: {
    range: [0.0, 2.6], speed: 0.7,
    view: { pos: [-0.4, 9.0, 5.0], target: [-0.8, 0, -4.5], fov: 50 },
    opts: { trail: false, bodyLines: false, ball: true },
  },
};

const COMPARE = {
  title: 'Drop shot or slice?',
  lead: 'A drop shot is a <a href="slice.html">slice</a> with the pace taken out. The grip, the turn and the high take-back are identical. Everything that differs happens around contact.',
  columns: ['Slice', 'Drop shot'],
  rows: [
    ['Goal', 'Push the ball deep and keep it low', 'Land it just over the net, so it bounces twice before they arrive'],
    ['Strings at contact', 'Slightly open, mostly facing the target', 'Much more open, about halfway to the sky'],
    ['Racket path', 'Through the ball, long and flat', 'Under the ball'],
    ['Racket speed', 'Smooth and committed', 'Slows down to absorb the pace'],
    ['Hand', 'Firm wrist, normal grip pressure', 'Soft grip, as if catching an egg'],
    ['Finish', 'Long, out toward the target', 'Short, almost stopping after contact'],
    ['Ball flight', 'Low over the net, lands past the service line', 'Small arc that peaks before the net, then drops'],
    ['When', 'From almost anywhere, also when stretched', 'From inside the baseline, with the opponent deep'],
  ],
  note: '<b>Learn the slice first.</b> Then keep the same preparation and aim for the service line with a softer hand and a shorter finish. Once that works, open the strings more and aim just past the net.',
};

export default {
  id: 'dropshot',
  name: 'Drop shot',
  short: 'Drop shot',
  brand: 'Drop Shot Zone',
  blurb: 'Backhand drop shot: disguise it, open the face, catch the ball.',
  keys: KEYS,
  contact: 1.2,
  phases: PHASES,
  cameras: CAMERAS,
  court: { baseZ: 2.5, centerX: -1.2 }, // about 2.5 m inside the baseline
  gripTwist: 72, // continental
  trail: [1.02, 1.6],
  holds: [1.2, 1.6],
  ball: [
    { t: 0, p: (c) => v(c.x - 0.8, 1.2, -19) },
    { t: 0.86, p: (c) => v(c.x - 0.1, 0.035, -4.5) },
    { t: 1.2, p: 'contact' },
    { t: 2.35, p: (c) => v(c.x - 1.0, 0.035, -11.2) },
    { t: 2.8, p: (c) => v(c.x - 1.15, 0.035, -11.9) },
  ],
  look: { hold: [1.45, 1.85], release: [2.0, 2.4], after: (c) => v(c.x - 1.0, 0.5, -11), forward: v(-0.2, 1.1, -10) },
  compare: COMPARE,
  fundamentalsTitle: 'The six things that matter',
  fundamentals: FUNDAMENTALS,
  fixes: FIXES,
  routineCues: ROUTINE_CUES,
  watchCues: ['Same turn. Disguise it.', 'High, then open and under.', 'Soft hands. Catch it.'],
  shadow: { words: ['Turn', 'High', 'Soft', 'Hold'], marks: [0.55, 0.92, 1.2, 1.6], start: 0.2, end: 1.95 },
  grips: ['continental', 'eastern'],
  grip: 'continental',
  gripClip: ['eastern', 'continental'],
  gripInfo: GRIP_INFO,
  clips: CARD_CLIPS,
};
