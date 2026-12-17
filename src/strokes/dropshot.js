// Backhand drop shot (one-handed slice, right-handed player, backhand side = -X).
// The preparation matches the backhand's, so the shot is disguised until late.
import * as THREE from 'three';
const v = (x, y, z) => new THREE.Vector3(x, y, z);

const READY = {
  pelvis: v(0, 0.92, 0), pelvisYaw: 0, chestYaw: 0, lean: 14,
  lf: v(-0.28, 0, 0), lfYaw: 0, rf: v(0.28, 0, 0), rfYaw: 0,
  rh: v(0.03, 1.04, -0.44), racketDir: v(-0.1, 0.55, -0.83), racketNormal: v(1, 0, 0),
  lh: 'throat',
};

const KEYS = [
  { t: 0, ...READY },
  { // split step landing
    t: 0.3, pelvis: v(0, 0.85, 0), pelvisYaw: 0, chestYaw: 4, lean: 16,
    lf: v(-0.33, 0, 0), lfYaw: -5, rf: v(0.33, 0, 0), rfYaw: 5,
    rh: v(0.0, 1.0, -0.44), racketDir: v(-0.15, 0.55, -0.82), racketNormal: v(1, 0, 0),
    lh: 'throat',
  },
  { // turn starts, exactly like the backhand
    t: 0.45, pelvis: v(-0.02, 0.86, 0.03), pelvisYaw: 24, chestYaw: 47, lean: 15.4,
    lf: v(-0.28, 0, 0.08), lfYaw: 37, rf: v(0.30, 0, 0.01), rfYaw: 17,
    rh: v(-0.30, 1.1, -0.23), racketDir: v(-0.45, 0.87, -0.05), racketNormal: v(0.14, 0.22, 0.97),
    lh: 'throat',
  },
  { // unit turn, racket a little higher than for the drive
    t: 0.6, pelvis: v(-0.05, 0.87, 0.05), pelvisYaw: 50, chestYaw: 92, lean: 15,
    lf: v(-0.22, 0, 0.18), lfYaw: 80, rf: v(0.22, 0, 0.0), rfYaw: 30,
    rh: v(-0.4, 1.16, 0.12), racketDir: v(0.15, 0.85, 0.5), racketNormal: v(-1, 0.1, 0.2),
    lh: 'throat',
  },
  { // high, slightly open take-back (the slice set-up), front foot stepping in
    t: 0.88, pelvis: v(-0.12, 0.85, 0.0), pelvisYaw: 68, chestYaw: 108, lean: 18,
    lf: v(-0.16, 0, 0.3), lfYaw: 88, rf: v(-0.12, 0.07, -0.2), rfYaw: 50,
    rh: v(-0.44, 1.3, 0.3), racketDir: v(0.3, 0.8, 0.5), racketNormal: v(-0.9, 0.3, 0.3),
    lh: 'throat',
  },
  { // front foot planted, knees bend, racket starts high to low
    t: 1.06, pelvis: v(-0.2, 0.8, -0.06), pelvisYaw: 74, chestYaw: 102, lean: 22,
    lf: v(-0.16, 0, 0.3), lfYaw: 88, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    rh: v(-0.6, 1.12, 0.02), racketDir: v(0.05, 0.75, 0.65), racketNormal: v(-0.85, 0.45, -0.1),
    lh: v(-0.36, 1.08, 0.45),
  },
  { // contact: face open, under the ball, soft hands
    t: 1.2, pelvis: v(-0.24, 0.8, -0.12), pelvisYaw: 80, chestYaw: 92, lean: 22,
    lf: v(-0.16, 0, 0.3), lfYaw: 85, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    rh: v(-0.72, 0.93, -0.6), racketDir: v(-0.85, 0.25, -0.45), racketNormal: v(-0.1, 0.65, -0.75),
    lh: v(-0.16, 1.02, 0.5),
  },
  { // short cradle under the ball
    t: 1.34, pelvis: v(-0.25, 0.81, -0.13), pelvisYaw: 80, chestYaw: 88, lean: 20,
    lf: v(-0.16, 0, 0.3), lfYaw: 85, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    rh: v(-0.74, 0.9, -0.74), racketDir: v(-0.7, 0.2, -0.68), racketNormal: v(0.05, 0.85, -0.5),
    lh: v(-0.08, 1.05, 0.56),
  },
  { // finish: short, strings to the sky
    t: 1.55, pelvis: v(-0.25, 0.84, -0.14), pelvisYaw: 78, chestYaw: 86, lean: 18,
    lf: v(-0.16, 0.02, 0.3), lfYaw: 82, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    rh: v(-0.72, 0.95, -0.8), racketDir: v(-0.55, 0.35, -0.75), racketNormal: v(0.1, 0.92, -0.35),
    lh: v(-0.02, 1.1, 0.6),
  },
  { // hold
    t: 1.9, pelvis: v(-0.25, 0.85, -0.14), pelvisYaw: 78, chestYaw: 86, lean: 17,
    lf: v(-0.16, 0.02, 0.3), lfYaw: 82, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    rh: v(-0.72, 0.96, -0.8), racketDir: v(-0.55, 0.35, -0.75), racketNormal: v(0.1, 0.92, -0.35),
    lh: v(-0.02, 1.1, 0.6),
  },
  { t: 2.5, ...READY, pelvis: v(-0.05, 0.92, 0), lf: v(-0.33, 0, 0), rf: v(0.23, 0, 0), rh: v(-0.02, 1.04, -0.44) },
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
