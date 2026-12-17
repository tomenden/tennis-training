// Forehand volley at the net (right-handed player, forehand side = +X).
import * as THREE from 'three';
const v = (x, y, z) => new THREE.Vector3(x, y, z);

const READY = {
  pelvis: v(0, 0.88, 0), pelvisYaw: 0, chestYaw: 0, lean: 16,
  lf: v(-0.3, 0, 0), lfYaw: 0, rf: v(0.3, 0, 0), rfYaw: 0,
  rh: v(0.091, 1.225, -0.427), racketDir: v(0.185, 0.58, -0.793), racketNormal: v(-0.955, -0.085, -0.284),
  rPole: v(0.151, -0.924, -0.352),
  lh: 'throat',
};

const KEYS = [
  { t: 0, ...READY },
  { // split step as the opponent hits
    t: 0.3, pelvis: v(0, 0.8, 0), pelvisYaw: 0, chestYaw: 0, lean: 18,
    lf: v(-0.36, 0, 0), lfYaw: -5, rf: v(0.36, 0, 0), rfYaw: 5,
    rh: v(0.091, 1.141, -0.439), racketDir: v(0.185, 0.58, -0.793), racketNormal: v(-0.955, -0.085, -0.284),
    rPole: v(0.151, -0.924, -0.352),
    lh: 'throat',
  },
  // The racket keys come from the arm (scripts/author-arm.mjs): elbow below
  // the shoulder and in front of the body, forearm forward and out, wrist laid
  // back, so the racket head is up and the forehand face (-normal) meets the ball.
  // rPole points from the shoulder to the elbow.
  { // shoulder turn only: racket set in front of the right shoulder, no backswing
    t: 0.52, pelvis: v(0.04, 0.84, -0.02), pelvisYaw: -22, chestYaw: -42, lean: 17,
    lf: v(-0.33, 0, 0), lfYaw: -10, rf: v(0.36, 0, 0.04), rfYaw: -40,
    rh: v(0.675, 1.198, -0.083), racketDir: v(0.047, 0.982, 0.181), racketNormal: v(0.387, -0.185, 0.903),
    rPole: v(0.464, -0.886, 0.011),
    lh: v(-0.05, 1.15, -0.62),
  },
  { // step forward with the left foot toward the ball
    t: 0.72, pelvis: v(0.08, 0.84, -0.13), pelvisYaw: -28, chestYaw: -40, lean: 18,
    lf: v(-0.02, 0.06, -0.36), lfYaw: -30, rf: v(0.36, 0, 0.04), rfYaw: -40,
    rh: v(0.74, 1.151, -0.268), racketDir: v(0.142, 0.986, 0.087), racketNormal: v(0.361, -0.134, 0.923),
    rPole: v(0.485, -0.867, -0.113),
    lh: v(-0.12, 1.14, -0.72),
  },
  { // contact: out in front, elbow bent and down, racket head up at about 45°
    t: 0.88, pelvis: v(0.12, 0.86, -0.27), pelvisYaw: -24, chestYaw: -30, lean: 18,
    lf: v(0.04, 0, -0.5), lfYaw: -25, rf: v(0.36, 0, 0.04), rfYaw: -40,
    rh: v(0.793, 1.121, -0.534), racketDir: v(0.268, 0.963, 0.014), racketNormal: v(0.412, -0.127, 0.902),
    rPole: v(0.515, -0.808, -0.286),
    lh: v(-0.2, 1.12, -0.8),
  },
  { // short punch toward the target, slightly high to low
    t: 1.0, pelvis: v(0.14, 0.87, -0.31), pelvisYaw: -22, chestYaw: -26, lean: 18,
    lf: v(0.04, 0, -0.5), lfYaw: -25, rf: v(0.34, 0.02, 0.0), rfYaw: -38,
    rh: v(0.764, 1.092, -0.694), racketDir: v(0.388, 0.919, -0.071), racketNormal: v(0.556, -0.172, 0.813),
    rPole: v(0.491, -0.756, -0.433),
    lh: v(-0.22, 1.1, -0.78),
  },
  { // hold
    t: 1.35, pelvis: v(0.14, 0.88, -0.31), pelvisYaw: -22, chestYaw: -26, lean: 17,
    lf: v(0.04, 0, -0.5), lfYaw: -25, rf: v(0.34, 0.02, 0.0), rfYaw: -38,
    rh: v(0.764, 1.102, -0.694), racketDir: v(0.388, 0.919, -0.071), racketNormal: v(0.556, -0.172, 0.813),
    rPole: v(0.491, -0.756, -0.433),
    lh: v(-0.22, 1.1, -0.78),
  },
  { t: 2.0, ...READY },
];

const PHASES = [
  { id: 'ready', name: 'Ready & split', short: 'Split', from: 0, to: 0.42, jump: 0.3,
    cue: 'Split step as they hit. Racket up in front.' },
  { id: 'turn', name: 'Shoulder turn', short: 'Turn', from: 0.42, to: 0.64, jump: 0.55,
    cue: 'Turn the shoulders. No backswing.' },
  { id: 'step', name: 'Step in', short: 'Step', from: 0.64, to: 0.82, jump: 0.74,
    cue: 'Step forward with the left foot.' },
  { id: 'contact', name: 'Contact', short: 'Contact', from: 0.82, to: 0.94, jump: 0.88,
    cue: 'Catch it in front. Firm wrist, racket head up.' },
  { id: 'finish', name: 'Punch & hold', short: 'Punch', from: 0.94, to: 1.5, jump: 1.15,
    cue: 'Short punch. Hold it.' },
  { id: 'recover', name: 'Recover', short: 'Recover', from: 1.5, to: 2.01, jump: 1.8,
    cue: 'Racket back up. Split for the next one.' },
];

const CAMERAS = {
  side: { pos: [4.0, 1.45, -0.9], target: [0.3, 1.0, -0.3], label: 'Side' },
  behind: { pos: [-0.6, 1.8, 4.0], target: [0.3, 1.0, -0.35], label: 'Behind' },
  front: { pos: [0.9, 1.6, -4.4], target: [0.2, 1.0, -0.1], label: 'From the net' },
  top: { pos: [0.4, 5.2, 1.6], target: [0.3, 0.4, -0.35], label: 'Top' },
};

const FUNDAMENTALS = [
  {
    id: 'grip',
    title: 'Continental grip',
    cue: 'Hammer grip.',
    why: 'At the net there is no time to change grips. The continental works for forehand and backhand volleys, and its slightly open face gives the ball a little underspin, which keeps it low and controlled.',
    how: [
      'Index knuckle and heel pad on bevel 2, as if you were holding a hammer.',
      'Keep it for both sides. Never switch to a forehand grip at the net.',
      'Hold it loosely between shots and firm it up just before contact.',
    ],
    phase: 'ready',
  },
  {
    id: 'split',
    title: 'Split step, racket up',
    cue: 'Split as they hit.',
    why: 'Volleys are about time. A small hop as the opponent hits lands you balanced and ready to push off either way. A racket held up in front is already halfway to any volley.',
    how: [
      'Hop lightly as they swing, so you land just as the ball leaves their racket.',
      'Racket head up, in front of your chest, left hand on the throat.',
      'Weight on the balls of your feet, knees bent.',
    ],
    phase: 'ready',
  },
  {
    id: 'turn',
    title: 'Turn the shoulders, not the racket',
    cue: "Turn, don't swing.",
    why: 'A backswing is the number one volley fault. The ball already has pace, so you only need to redirect it. A short shoulder turn puts the strings behind the ball without any swing.',
    how: [
      'A small turn of the shoulders, about half a groundstroke turn. The racket comes with them.',
      'The racket stays in front of your body: you should always see it out of the corner of your eye.',
      'Wrist laid back, racket head above the hand.',
    ],
    phase: 'turn',
  },
  {
    id: 'step',
    title: 'Step into the ball',
    cue: 'Step with the opposite foot.',
    why: 'Pace on a volley comes from your body moving forward, not from the arm. The step also moves the contact point in front of you.',
    how: [
      'Forehand volley: step forward with the left foot. Backhand volley: with the right foot.',
      'Step toward the ball at a slight angle, so you meet it, not wait for it.',
      'Low ball: bend the knees to get down to it and open the face a little. Get low with the legs, not by reaching down with the arm.',
    ],
    phase: 'step',
  },
  {
    id: 'contact',
    title: 'Contact out front, firm wrist',
    cue: 'Catch it in front.',
    why: 'Out in front you can see the ball onto the strings and the face stays stable. Late contact means the ball pushes the racket back and the volley floats or goes wide.',
    how: [
      'Meet the ball in front of the front foot, with the racket head above the wrist.',
      'Firm the grip and wrist at contact. Hold the racket face steady, like a wall.',
      'Face slightly open: a little underspin keeps the volley low.',
    ],
    phase: 'contact',
  },
  {
    id: 'finish',
    title: 'Short punch, then recover',
    cue: 'Punch and hold.',
    why: 'A short, firm forward movement directs the ball. A long follow-through adds errors and leaves you unready for the next ball, which at the net comes back quickly.',
    how: [
      'Move the racket forward about a forearm length toward the target. That is all.',
      'Finish with the strings facing where the ball went.',
      'Racket straight back up in front, and split step again.',
    ],
    phase: 'finish',
  },
];

const FIXES = [
  {
    symptom: 'Volleys going into the net',
    cause: 'Reaching for low balls with the arm, so the racket head drops and the face closes. Or chopping down at the ball.',
    fix: 'Knees down, racket head up.',
    drill: 'Have someone feed you 10 low balls. Bend until your eyes are at ball height on every one, and open the face slightly.',
  },
  {
    symptom: 'Volleys flying long',
    cause: 'A backswing or a swing at the ball. The incoming pace plus your swing is too much.',
    fix: "No backswing. Catch it.",
    drill: 'Shadow volleys with your back almost touching the fence, so there is no room to swing back.',
  },
  {
    symptom: 'Late or jammed',
    cause: 'No split step, or the racket is down by your side, so every volley starts from too far away.',
    fix: 'Split as they hit. Racket up.',
    drill: 'Say "split" out loud the moment the opponent hits. Check that your racket head is above your hands after every volley.',
  },
  {
    symptom: 'Ball straight at the body',
    cause: 'Trying to hit a forehand volley from the middle of your body.',
    fix: 'Backhand volley. Elbow out.',
    drill: 'Have someone feed balls straight at your chest. Block them with the backhand face, the racket in front of you and the elbow up and forward.',
  },
  {
    symptom: 'Backhand volley feels weak',
    cause: 'Pushing with the arm alone. The backhand volley needs the shoulder turn and the step more than the forehand does.',
    fix: 'Left hand takes it back.',
    drill: 'Turn with the left hand on the throat, step with the right foot, and let the left arm go back as the racket goes forward.',
  },
  {
    symptom: 'No pace, the volleys float',
    cause: 'Weight on the back foot and a loose wrist at contact. The racket gives way to the ball.',
    fix: 'Step and firm up.',
    drill: 'Play 10 volleys where the only goal is that your front foot lands as you make contact.',
  },
  {
    symptom: 'Framing or mishits',
    cause: 'Your eyes leave the ball to look at the opponent or the target before contact.',
    fix: 'Watch it onto the strings.',
    drill: 'Keep your head still and look at the contact point until you feel the ball leave the strings.',
  },
  {
    symptom: 'Tight, overthinking everything',
    cause: 'Focusing on your body (internal focus) disrupts automatic movement. This is well documented in motor-learning research.',
    fix: 'One cue, then think only about the ball.',
    drill: 'Say "split" when the opponent hits and "hit" when the ball meets your strings. Nothing else.',
  },
];

const ROUTINE_CUES = [
  'Split as they hit.',
  'Racket up in front.',
  "Turn, don't swing.",
  'Step and catch.',
  'Firm wrist. Head up.',
  'Punch and hold.',
];

const GRIP_INFO = {
  continental: {
    tag: 'Use this',
    title: 'Continental: the hammer grip',
    bevel: 2,
    points: [
      'Index knuckle and heel pad on <b>bevel 2</b>, as if you were holding a hammer.',
      'One grip for the forehand and the backhand volley, so you never have to switch at the net.',
      'The face is slightly open on both sides, which gives a little underspin and a low, controlled ball.',
    ],
    tip: 'It can feel weak on the forehand at first. Firm the wrist at contact and let the step add the pace.',
  },
  easternFh: {
    tag: 'Avoid at the net',
    title: 'Eastern forehand: the frying-pan grip',
    bevel: 3,
    points: [
      'Index knuckle on <b>bevel 3</b>, the palm flat behind the handle.',
      'Feels natural on the forehand volley, but the backhand volley is weak and awkward, with no support behind the handle.',
      'Switching grips between volleys takes time you do not have at the net.',
    ],
    tip: 'If your backhand volleys are weak, check that you are not holding this grip.',
  },
  eastern: {
    tag: 'Drives only',
    title: 'Eastern backhand',
    bevel: 1,
    points: [
      'Index knuckle on <b>bevel 1</b>, your one-handed drive grip.',
      'On the forehand volley it tilts the face too far open, so the ball floats up and is hard to control.',
      'Leave it at the baseline. Switch to continental as you come in.',
    ],
    tip: 'Use the approach shot to make the switch: hit the approach, change the grip as you move in.',
  },
};

const CARD_CLIPS = {
  grip: { kind: 'grip' },
  split: {
    range: [0.0, 0.5], speed: 0.45,
    view: { pos: [0.8, 1.5, -3.8], target: [0.05, 0.8, 0], fov: 32 },
    opts: { trail: false, bodyLines: false, ball: true },
  },
  turn: {
    range: [0.3, 0.8], speed: 0.4,
    view: { pos: [-1.2, 2.4, 2.8], target: [0.25, 1.0, -0.2], fov: 30 },
    opts: { trail: false, bodyLines: true, ball: true },
  },
  step: {
    range: [0.5, 1.0], speed: 0.4,
    view: { pos: [2.8, 1.4, -2.2], target: [0.15, 0.5, -0.3], fov: 32 },
    opts: { trail: false, bodyLines: false, ball: true },
  },
  contact: {
    range: [0.7, 1.05], speed: 0.25,
    view: { pos: [2.6, 1.5, -2.8], target: [0.45, 1.1, -0.5], fov: 30 },
    opts: { trail: true, bodyLines: false, ball: true },
  },
  finish: {
    range: [0.72, 1.4], speed: 0.4,
    view: { pos: [3.8, 1.5, -1.0], target: [0.3, 1.1, -0.4], fov: 34 },
    opts: { trail: true, bodyLines: true, ball: true },
  },
};

export default {
  id: 'volley',
  name: 'Volley',
  short: 'Volley',
  brand: 'Volley Zone',
  blurb: 'Split, turn, step and catch it in front. No backswing.',
  keys: KEYS,
  contact: 0.88,
  phases: PHASES,
  cameras: CAMERAS,
  court: { baseZ: 9.3, centerX: -0.6 }, // about 2.6 m from the net
  gripTwist: 72, // continental
  trail: [0.5, 1.05],
  holds: [0.88, 1.15],
  ball: [
    { t: 0, p: (c) => v(c.x - 1.4, 1.1, -16) },
    { t: 0.88, p: 'contact' },
    { t: 1.8, p: (c) => v(c.x - 2.4, 0.035, -10.5) },
    { t: 2.35, p: (c) => v(c.x - 2.8, 0.035, -14) },
  ],
  look: { hold: [1.05, 1.35], release: [1.5, 1.9], after: (c) => v(c.x - 1.5, 1.0, -10), forward: v(0, 1.1, -10) },
  fundamentalsTitle: 'The six things that matter',
  fundamentals: FUNDAMENTALS,
  fixes: FIXES,
  routineCues: ROUTINE_CUES,
  watchCues: ['Split. Turn the shoulders.', 'Racket in front. Step.', 'Catch it in front.'],
  shadow: { words: ['Split', 'Turn', 'Step', 'Punch'], marks: [0.3, 0.52, 0.72, 0.88], start: 0.1, end: 1.3 },
  grips: ['continental', 'easternFh', 'eastern'],
  grip: 'continental',
  gripClip: ['easternFh', 'continental'],
  gripInfo: GRIP_INFO,
  clips: CARD_CLIPS,
};
