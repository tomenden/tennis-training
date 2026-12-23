// One-handed backhand (topspin drive).
import * as THREE from 'three';
const v = (x, y, z) => new THREE.Vector3(x, y, z);

// Each key gives the right arm (key.arm in src/pose.js); the racket follows
// from the hand. Wrist angles found with scripts/author-arm.mjs.
const KEYS = [
  { // ready
    t: 0.0, pelvis: v(0, 0.92, 0), pelvisYaw: 0, chestYaw: 0, lean: 14,
    lf: v(-0.28, 0, 0), lfYaw: 0, rf: v(0.28, 0, 0), rfYaw: 0,
    arm: { elbow: [0.42, 0.1, -0.9], fore: [0.74, -0.66, 0.14], pro: -48, ext: -4, dev: -18 },
    lh: 'throat',
  },
  { // split step landing
    t: 0.3, pelvis: v(0, 0.85, 0), pelvisYaw: 0, chestYaw: 4, lean: 16,
    lf: v(-0.33, 0, 0), lfYaw: -5, rf: v(0.33, 0, 0), rfYaw: 5,
    arm: { elbow: [0.42, 0.1, -0.9], fore: [0.74, -0.66, 0.14], pro: -48, ext: -4, dev: -18 },
    lh: 'throat',
  },
  { // turn starts: the racket stays out in front of the chest as it goes back
    t: 0.45, pelvis: v(-0.02, 0.86, 0.03), pelvisYaw: 24, chestYaw: 47, lean: 15.4,
    lf: v(-0.28, 0, 0.08), lfYaw: 37, rf: v(0.30, 0, 0.01), rfYaw: 17,
    arm: { elbow: [0.4, -0.1, -0.9], fore: [0.75, -0.64, 0.14], pro: -92, ext: -4, dev: -10 },
    lh: 'throat',
  },
  { // unit turn: shoulders turn first, left hand takes the racket back
    t: 0.6, pelvis: v(-0.05, 0.87, 0.05), pelvisYaw: 50, chestYaw: 92, lean: 15,
    lf: v(-0.22, 0, 0.18), lfYaw: 80, rf: v(0.22, 0, 0.0), rfYaw: 30,
    arm: { elbow: [0.05, -0.27, -0.96], fore: [0.83, -0.54, 0.12], pro: -153, ext: 44, dev: 2 },
    lh: 'throat',
  },
  { // full coil, front foot stepping in
    t: 0.88, pelvis: v(-0.12, 0.86, 0.0), pelvisYaw: 68, chestYaw: 112, lean: 18,
    lf: v(-0.16, 0, 0.3), lfYaw: 88, rf: v(-0.12, 0.07, -0.2), rfYaw: 50,
    arm: { elbow: [0.6, -0.55, -0.58], fore: [0.87, -0.49, -0.05], pro: -156, ext: 44, dev: -6 },
    lh: 'throat',
  },
  { // front foot planted, racket drops below the ball
    t: 1.06, pelvis: v(-0.2, 0.84, -0.06), pelvisYaw: 74, chestYaw: 106, lean: 20,
    lf: v(-0.16, 0, 0.3), lfYaw: 88, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    arm: { elbow: [0.5, -0.55, -0.67], fore: [0.66, -0.71, -0.24], pro: 128, ext: 0, dev: -14 },
    lh: v(-0.34, 1.02, 0.5),
  },
  { // contact: out in front, arm straight, shoulders still sideways
    t: 1.2, pelvis: v(-0.24, 0.85, -0.12), pelvisYaw: 80, chestYaw: 90, lean: 18,
    lf: v(-0.16, 0.0, 0.3), lfYaw: 85, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    arm: { elbow: [0.73, 0.62, -0.29], fore: [0.46, 0.88, -0.09], pro: 172, ext: 28, dev: -14 },
    lh: v(-0.14, 1.05, 0.55),
  },
  { // extension toward target
    t: 1.33, pelvis: v(-0.26, 0.87, -0.14), pelvisYaw: 78, chestYaw: 80, lean: 15,
    lf: v(-0.16, 0.02, 0.3), lfYaw: 82, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    arm: { elbow: [0.75, 0.6, 0.25], fore: [0.85, 0.52, 0.07], pro: -76, ext: -4, dev: -18 },
    lh: v(-0.02, 1.15, 0.62),
  },
  { // finish: "airplane" arms, chest still mostly sideways
    t: 1.62, pelvis: v(-0.26, 0.9, -0.15), pelvisYaw: 74, chestYaw: 76, lean: 10,
    lf: v(-0.16, 0.05, 0.3), lfYaw: 78, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    arm: { elbow: [0.72, 0.33, 0.61], fore: [0.64, 0.3, 0.71], pro: -129, ext: 31, dev: -8 },
    lh: v(0.05, 1.3, 0.62),
  },
  { // hold
    t: 1.95, pelvis: v(-0.26, 0.9, -0.15), pelvisYaw: 74, chestYaw: 76, lean: 10,
    lf: v(-0.16, 0.05, 0.3), lfYaw: 78, rf: v(-0.3, 0, -0.45), rfYaw: 48,
    arm: { elbow: [0.72, 0.33, 0.61], fore: [0.64, 0.3, 0.71], pro: -129, ext: 31, dev: -8 },
    lh: v(0.05, 1.3, 0.62),
  },
  { // shoulders return first, then the left hand finds the throat
    t: 2.3, pelvis: v(-0.12, 0.9, -0.05), pelvisYaw: 25, chestYaw: 24, lean: 13,
    lf: v(-0.28, 0.04, 0.08), lfYaw: 28, rf: v(0.05, 0.05, -0.12), rfYaw: 16,
    arm: { elbow: [0.42, 0.1, -0.9], fore: [0.74, -0.66, 0.14], pro: -48, ext: -4, dev: -18 },
    lh: v(-0.32, 1.1, -0.36),
  },
  { // recover to ready
    t: 2.6, pelvis: v(-0.05, 0.92, 0), pelvisYaw: 0, chestYaw: 0, lean: 14,
    lf: v(-0.33, 0, 0), lfYaw: 0, rf: v(0.23, 0, 0), rfYaw: 0,
    arm: { elbow: [0.42, 0.1, -0.9], fore: [0.74, -0.66, 0.14], pro: -48, ext: -4, dev: -18 },
    lh: 'throat',
  },
];


const PHASES = [
  { id: 'ready', name: 'Ready & split', short: 'Ready', from: 0, to: 0.42, jump: 0.3,
    cue: 'Split step as they hit. Light feet.' },
  { id: 'turn', name: 'Unit turn', short: 'Turn', from: 0.42, to: 0.8, jump: 0.62,
    cue: 'Turn early — left hand takes it back. Chin to shoulder.' },
  { id: 'load', name: 'Coil & step', short: 'Step', from: 0.8, to: 1.08, jump: 0.97,
    cue: 'Step in toward the ball. Racket drops below it.' },
  { id: 'contact', name: 'Contact', short: 'Contact', from: 1.08, to: 1.27, jump: 1.2,
    cue: 'Out in front. Arm straight. Stay sideways.' },
  { id: 'finish', name: 'Extend & finish', short: 'Finish', from: 1.27, to: 1.98, jump: 1.75,
    cue: 'Through, then up. Hold the airplane.' },
  { id: 'recover', name: 'Recover', short: 'Recover', from: 1.98, to: 2.61, jump: 2.4,
    cue: 'Back to ready. Next ball.' },
];


const CAMERAS = {
  side: { pos: [-4.0, 1.45, -0.7], target: [-0.3, 1.0, -0.2], label: 'Side' },
  behind: { pos: [0.6, 1.8, 4.0], target: [-0.35, 1.0, -0.3], label: 'Behind' },
  front: { pos: [-0.9, 1.6, -4.4], target: [-0.3, 1.0, 0], label: 'From the net' },
  top: { pos: [-0.4, 5.2, 1.6], target: [-0.4, 0.4, -0.3], label: 'Top' },
};


const FUNDAMENTALS = [
  {
    id: 'grip',
    title: 'Eastern backhand grip',
    cue: 'Knuckle on top.',
    why: 'Puts the racket face square and the wrist behind the handle at contact, so you can drive through the ball instead of pushing it. Keeping a continental grip for drives is the classic cause of late, floating backhands.',
    how: [
      'Index knuckle and heel pad on the top bevel (bevel 1).',
      'Make the switch with your left hand on the throat: it turns the racket while your right hand stays loose.',
      'Use continental (bevel 2) for slices only.',
    ],
    phase: 'turn',
  },
  {
    id: 'turn',
    title: 'Early unit turn',
    cue: 'Turn early. Chin to shoulder.',
    why: 'A one-hander needs more time than a two-hander. Turning the shoulders first, as soon as you read the backhand, does most of the preparation before your feet even move.',
    how: [
      'Turn as soon as the ball leaves their racket, not when it bounces.',
      'Left hand on the throat takes the racket back. Turn the shoulders past the hips (orange line further round than the blue).',
      'You should see the ball over your right shoulder.',
    ],
    phase: 'turn',
  },
  {
    id: 'step',
    title: 'Step in, give it room',
    cue: 'Step to the ball. Leave space.',
    why: 'You hit with a straight arm, out to the side and in front, so the ball has to be further from your body than on the forehand. Getting jammed is the most common fault.',
    how: [
      'Load on the back (left) foot, then step in with the right foot at about 45°.',
      'Neutral or slightly closed stance. Move your weight forward through the shot.',
      'Small adjusting steps before you step in, so the step lands at the right distance.',
    ],
    phase: 'load',
  },
  {
    id: 'drop',
    title: 'Drop, then swing low to high',
    cue: 'Drop and lift.',
    why: 'Topspin comes from the racket head travelling up through the ball. If the racket never gets below the ball, the shot goes flat into the net, or you open the face and it sails.',
    how: [
      'From the high take-back, let the racket head drop below the ball.',
      'Swing from the shoulder with the arm long. It is not a wrist flick.',
      'The yellow trail shows the path: under the ball, up through it, then up and out.',
    ],
    phase: 'load',
  },
  {
    id: 'contact',
    title: 'Contact out front, stay sideways',
    cue: 'Out front. Stay sideways.',
    why: 'A one-hander makes contact further in front than any other groundstroke. With a straight arm the shoulder is the hinge, so opening the chest early throws the swing off line.',
    how: [
      'Contact in front of the right foot, arm straight, wrist firm, face square.',
      'The left arm goes back as the right goes forward, and the shoulder blades squeeze together.',
      'Head still. Keep watching the contact point after the ball has gone.',
    ],
    phase: 'contact',
  },
  {
    id: 'finish',
    title: 'Extend and hold the finish',
    cue: 'Hold the airplane.',
    why: 'A long extension toward the target, then up, gives depth and spin. Holding the finish for a beat stops you rushing and pulling off the ball.',
    how: [
      'Hit through toward the target first, then up.',
      'Finish with the arms spread wide like airplane wings and the chest still mostly sideways.',
      'Hold it for a beat, then recover.',
    ],
    phase: 'finish',
  },
];

const FIXES = [
  {
    symptom: 'Balls going into the net',
    cause: 'Late contact, or the racket never gets below the ball, so the swing goes flat or downward.',
    fix: 'Drop and lift.',
    drill: 'Do 5 slow shadow swings. Exaggerate the drop and finish with the racket pointing at the sky.',
  },
  {
    symptom: 'Balls sailing long',
    cause: 'The shoulders open too early, or late contact with the body leaning back opens the face.',
    fix: 'Stay sideways. Finish high.',
    drill: 'Hit 10 rally balls at 60% pace with only one goal: your chest still faces the side fence at the finish.',
  },
  {
    symptom: 'Late or jammed',
    cause: 'The turn starts too late or you are too close to the ball. A one-hander has to be early.',
    fix: 'Turn when it leaves their racket.',
    drill: 'Say "turn" out loud the moment the opponent hits. Your shoulders should be turned before the bounce.',
  },
  {
    symptom: 'Framing or mishits',
    cause: 'The head moves before contact and your eyes leave the ball too soon.',
    fix: 'Watch the contact point.',
    drill: 'Keep your head still at contact until the ball crosses the net. Federer-style.',
  },
  {
    symptom: 'No power, just pushing',
    cause: 'You are swinging with the arm only: bent elbow at contact and no weight transfer.',
    fix: 'Step in. Throw the left arm back.',
    drill: 'Do shadow swings where the left hand goes back as fast as the racket goes forward.',
  },
  {
    symptom: 'High balls eat me up',
    cause: 'You are meeting the ball at shoulder height in a neutral position. That is the weakest zone for a one-hander.',
    fix: 'Take it early or let it drop.',
    drill: 'Step in and take it on the rise, or step back and hit it at waist height. When in doubt, slice it.',
  },
  {
    symptom: 'Tight, overthinking everything',
    cause: 'Focusing on your body (internal focus) disrupts automatic movement. This is well documented in motor-learning research.',
    fix: 'One cue, then think only about the ball.',
    drill: 'Bounce, hit: say "bounce" when the ball lands and "hit" when it meets the strings. Nothing else.',
  },
  {
    symptom: 'Elbow or wrist discomfort',
    cause: 'A bent arm at contact, late contact, or gripping too tight. These are the classic one-hander tennis-elbow patterns.',
    fix: 'Loose grip. Contact out front.',
    drill: 'Hold the grip at 3/10 pressure between shots. If it hurts, stop and get it looked at.',
  },
];

const ROUTINE_CUES = [
  'Turn early.',
  'Drop and lift.',
  'Out front. Stay sideways.',
  'Hold the airplane.',
  'Step in. Leave space.',
  'Watch the contact point.',
];

const SHADOW_WORDS = ['Turn', 'Drop', 'Hit', 'Hold'];

const GRIP_INFO = {
  eastern: {
    tag: 'Use this',
    title: 'Eastern backhand: knuckle on top',
    bevel: 1,
    points: [
      'Index knuckle and heel pad both on the <b>top bevel (1)</b>.',
      'From continental, slide your hand <b>one bevel over the top</b> of the handle.',
      'At contact the wrist sits on top of and behind the handle, so the arm supports the racket instead of the wrist.',
    ],
    tip: 'Let your left hand on the throat turn the racket during the unit turn. Keep the right hand loose.',
  },
  continental: {
    tag: 'Slice only',
    title: 'Continental: the hammer grip',
    bevel: 2,
    points: [
      'Index knuckle on <b>bevel 2</b>, the same grip as for a serve or volley.',
      'Great for slice, volleys and defensive blocks.',
      'For a topspin drive it leaves the face open and the wrist weak. That is a common hidden cause of late, floating backhands.',
    ],
    tip: 'If your backhands float, check you actually switched from continental.',
  },
  semiwestern: {
    tag: 'Optional',
    title: 'Semi-western backhand',
    bevel: 8,
    points: [
      'Index knuckle on <b>bevel 8</b>, one more bevel past eastern.',
      'More topspin, and easier to handle high balls.',
      'Harder on low balls and slower to switch to slice.',
    ],
    tip: 'Only if it feels natural. Eastern is the default.',
  },
};

const CARD_CLIPS = {
  grip: { kind: 'grip' },
  turn: {
    range: [0.25, 0.95], speed: 0.45,
    view: { pos: [1.4, 2.4, 3.0], target: [-0.25, 1.0, 0.05], fov: 30 },
    opts: { trail: false, bodyLines: true, ball: true },
  },
  step: {
    range: [0.55, 1.3], speed: 0.45,
    view: { pos: [-2.4, 1.6, 2.6], target: [-0.25, 0.55, -0.1], fov: 32 },
    opts: { trail: false, bodyLines: false, ball: true },
  },
  drop: {
    range: [0.8, 1.55], speed: 0.4,
    view: { pos: [-3.6, 1.25, -0.5], target: [-0.4, 0.95, -0.15], fov: 34 },
    opts: { trail: true, bodyLines: false, ball: true },
  },
  contact: {
    range: [1.0, 1.42], speed: 0.25,
    view: { pos: [-2.5, 1.4, -2.9], target: [-0.5, 1.0, -0.35], fov: 30 },
    opts: { trail: false, bodyLines: true, ball: true },
  },
  finish: {
    range: [1.1, 2.0], speed: 0.45,
    view: { pos: [-3.8, 1.5, -1.2], target: [-0.35, 1.15, -0.2], fov: 36 },
    opts: { trail: true, bodyLines: true, ball: false },
  },
};

export default {
  id: 'backhand',
  name: 'One-handed backhand',
  short: 'Backhand',
  brand: 'Backhand Zone',
  blurb: 'Topspin drive: unit turn, drop and lift, hold the airplane.',
  keys: KEYS,
  contact: 1.2,
  phases: PHASES,
  cameras: CAMERAS,
  court: { baseZ: 0.9, centerX: -1.2 },
  gripTwist: 0, // the model's hand holds an eastern backhand grip
  trail: [0.98, 1.66],
  holds: [1.2, 1.7],
  ball: [
    { t: 0, p: (c) => v(c.x - 0.8, 1.3, -14) },
    { t: 0.86, p: (c) => v(c.x - 0.15, 0.035, -4.2) },
    { t: 1.2, p: 'contact' },
    { t: 2.2, p: (c) => v(c.x - 3.2, 0.035, -17) },
  ],
  look: { hold: [1.55, 1.95], release: [2.1, 2.5], after: (c) => v(c.x - 2.5, 1.0, -10), forward: v(-0.2, 1.1, -10) },
  fundamentalsTitle: 'The six things that matter',
  fundamentals: FUNDAMENTALS,
  fixes: FIXES,
  routineCues: ROUTINE_CUES,
  watchCues: ['Turn early.', 'Drop, and lift.', 'Out front. Hold.'],
  shadow: { words: SHADOW_WORDS, marks: [0.55, 0.98, 1.2, 1.7], start: 0.2, end: 2.0 },
  grips: ['continental', 'eastern', 'semiwestern'],
  grip: 'eastern',
  gripClip: ['continental', 'eastern'],
  gripInfo: GRIP_INFO,
  clips: CARD_CLIPS,
};
