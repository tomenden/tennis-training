// Flat/slice first serve, platform stance, deuce side (right-handed player).
// The chest faces the right side fence (+X) at the start; the target is the
// deuce service box, forward and to the left.
import * as THREE from 'three';
const v = (x, y, z) => new THREE.Vector3(x, y, z);

const STANCE = {
  pelvis: v(0.12, 0.95, 0.12), pelvisYaw: -70, chestYaw: -68, lean: 4,
  lf: v(-0.04, 0, -0.1), lfYaw: -40, rf: v(0.3, 0, 0.38), rfYaw: -100,
  arm: { elbow: [0.3, 0.05, -0.95], fore: [0.86, -0.51, -0.01], pro: -156, ext: -8, dev: -14 },
  lh: v(-0.02, 1.08, -0.32),
};

// Each key gives the right arm (key.arm in src/pose.js); the racket follows
// from the hand. Wrist angles found with scripts/author-arm.mjs.
const KEYS = [
  { t: 0, ...STANCE },
  { // down together: both arms drop, weight shifts back
    t: 0.35, pelvis: v(0.17, 0.94, 0.16), pelvisYaw: -72, chestYaw: -74, lean: 2,
    lf: v(-0.04, 0, -0.1), lfYaw: -40, rf: v(0.3, 0, 0.38), rfYaw: -100,
    arm: { elbow: [0.1, 0.1, -1], fore: [0.07, 0, -1], pro: 4, ext: -4, dev: -6 },
    lh: v(-0.02, 0.9, -0.28),
  },
  { // up together: toss arm straight up, racket swings up behind
    t: 0.75, pelvis: v(0.12, 0.9, 0.1), pelvisYaw: -72, chestYaw: -76, lean: -2,
    lf: v(-0.04, 0, -0.1), lfYaw: -40, rf: v(0.3, 0, 0.38), rfYaw: -100,
    arm: { elbow: [0, 0.6, -0.8], fore: [0, 0.85, -0.52], pro: -88, ext: 0, dev: -2 },
    lh: v(-0.06, 1.86, -0.22),
  },
  { // trophy: knees bent, hips toward the court, toss arm up, elbow up
    t: 1.05, pelvis: v(0.04, 0.8, -0.02), pelvisYaw: -70, chestYaw: -78, lean: -10,
    lf: v(-0.04, 0, -0.1), lfYaw: -40, rf: v(0.3, 0, 0.38), rfYaw: -100,
    arm: { elbow: [0.05, 0.95, 0.05], fore: [0.1, -0.23, 0.97], pro: 168, ext: -8, dev: -26 },
    lh: v(-0.1, 1.77, -0.24),
  },
  { // legs drive up, racket drops behind the back
    t: 1.27, pelvis: v(0.03, 0.9, -0.1), pelvisYaw: -48, chestYaw: -55, lean: -4,
    lf: v(-0.04, 0.02, -0.1), lfYaw: -40, rf: v(0.27, 0.06, 0.3), rfYaw: -90,
    arm: { elbow: [0, 0.6, 0.8], fore: [-0.53, 0.56, -0.64], pro: 96, ext: -8, dev: -22 },
    lh: v(-0.14, 1.42, -0.5), // toss arm comes down in front
  },
  { // contact: full reach up and in front, chest turning to the net
    t: 1.4, pelvis: v(0.0, 1.0, -0.22), pelvisYaw: -25, chestYaw: -15, lean: 6,
    lf: v(-0.04, 0.06, -0.12), lfYaw: -35, rf: v(0.22, 0.12, 0.22), rfYaw: -70,
    arm: { elbow: [0.2, 0.25, 0.95], fore: [0.1, 0.35, 0.93], pro: -32, ext: -8, dev: -26 },
    lh: v(-0.12, 1.12, -0.32), // tucked in front of the stomach
  },
  { // pronation: the forearm turns out, the racket head goes out and down
    t: 1.55, pelvis: v(-0.05, 0.94, -0.45), pelvisYaw: -5, chestYaw: 5, lean: 22,
    lf: v(-0.1, 0.02, -0.5), lfYaw: -20, rf: v(0.25, 0.35, 0.3), rfYaw: -60,
    arm: { elbow: [0.75, 0.45, 0.3], fore: [0.97, 0.2, 0.16], pro: 20, ext: 4, dev: -14 },
    lh: v(-0.12, 1.1, -0.3),
  },
  { // finish across the body, landing on the left foot inside the court
    t: 1.8, pelvis: v(-0.06, 0.86, -0.52), pelvisYaw: 10, chestYaw: 22, lean: 26,
    lf: v(-0.1, 0, -0.55), lfYaw: -15, rf: v(0.22, 0.2, 0.1), rfYaw: -40,
    arm: { elbow: [0.6, -0.3, -0.7], fore: [0.14, -0.94, -0.3], pro: 128, ext: 4, dev: 6 },
    lh: v(-0.15, 1.05, -0.3),
  },
  { // hold
    t: 2.1, pelvis: v(-0.06, 0.87, -0.52), pelvisYaw: 8, chestYaw: 18, lean: 22,
    lf: v(-0.1, 0, -0.55), lfYaw: -15, rf: v(0.2, 0, -0.2), rfYaw: -30,
    arm: { elbow: [0.6, -0.3, -0.7], fore: [0.14, -0.94, -0.3], pro: 128, ext: 4, dev: 6 },
    lh: v(-0.15, 1.05, -0.3),
  },
  { t: 2.9, ...STANCE },
];

const PHASES = [
  { id: 'stance', name: 'Stance', short: 'Stance', from: 0, to: 0.3, jump: 0.1,
    cue: 'Sideways. Ball and racket together.' },
  { id: 'down', name: 'Down together', short: 'Down', from: 0.3, to: 0.6, jump: 0.4,
    cue: 'Both arms drop together. Slow start.' },
  { id: 'toss', name: 'Up together', short: 'Toss', from: 0.6, to: 0.95, jump: 0.78,
    cue: "Lift the ball with a straight arm. Don't throw it." },
  { id: 'trophy', name: 'Trophy', short: 'Trophy', from: 0.95, to: 1.2, jump: 1.05,
    cue: 'Knees bent, toss arm up, elbow up.' },
  { id: 'drive', name: 'Drop & drive', short: 'Drive', from: 1.2, to: 1.36, jump: 1.27,
    cue: 'Push up from the legs. The racket drops behind you.' },
  { id: 'contact', name: 'Contact', short: 'Hit', from: 1.36, to: 1.47, jump: 1.4,
    cue: 'Reach up and hit up. Head up.' },
  { id: 'finish', name: 'Pronate & land', short: 'Land', from: 1.47, to: 2.15, jump: 1.8,
    cue: 'Racket out, down and across. Land in the court.' },
  { id: 'recover', name: 'Recover', short: 'Reset', from: 2.15, to: 2.91, jump: 2.5,
    cue: 'Same routine, next serve.' },
];

const CAMERAS = {
  side: { pos: [4.3, 1.55, -0.4], target: [0.1, 1.3, -0.2], label: 'Side' },
  behind: { pos: [0.9, 2.0, 4.4], target: [0.0, 1.3, -0.4], label: 'Behind' },
  front: { pos: [-0.8, 1.8, -4.8], target: [0.05, 1.3, 0], label: 'From the net' },
  top: { pos: [0.3, 6.0, 1.8], target: [0.0, 0.5, -0.4], label: 'Top' },
};

const FUNDAMENTALS = [
  {
    id: 'grip',
    title: 'Continental grip',
    cue: 'Hammer grip.',
    why: 'Only the continental lets the forearm turn over (pronate) through contact, which is where serve speed and spin come from. With a frying-pan grip the serve becomes a push: slow, flat and unreliable.',
    how: [
      'Index knuckle and heel pad on bevel 2, as if you were holding a hammer.',
      'It feels like you are going to hit the ball with the edge of the racket. That is right: the pronation squares the face at the last moment.',
      'At first the ball may slice off to the right. Keep the grip and let the pronation square the face.',
    ],
    phase: 'stance',
  },
  {
    id: 'rhythm',
    title: 'Stance and rhythm',
    cue: 'Down together, up together.',
    why: 'A serve is one smooth chain. When the tossing arm and the racket arm move together, the toss and the swing are in time and the arm never has to wait or rush.',
    how: [
      'Sideways stance: front foot pointing at the right net post, back foot parallel to the baseline.',
      'Both arms drop together, then both rise together.',
      'Slow start, fast finish. Never rush the toss.',
    ],
    phase: 'down',
  },
  {
    id: 'toss',
    title: 'Lift the toss',
    cue: "Lift, don't throw.",
    why: 'Most serve problems start with the toss. A consistent toss means you can swing the same way every time.',
    how: [
      'Straight arm, no wrist and no elbow bend. Lift from the shoulder.',
      'Let go at about head height, with the fingers opening, not flicking.',
      'The ball should peak just above your full reach, in front and slightly to the right. If the toss is bad, catch it and start again.',
    ],
    phase: 'toss',
  },
  {
    id: 'trophy',
    title: 'Trophy and leg drive',
    cue: 'Bend and push up.',
    why: 'Most of the serve\'s power comes from the ground up. The knee bend loads the legs, and pushing up drives the whole body toward the ball.',
    how: [
      'Knees bend and the hips move toward the court, so the body forms a gentle bow.',
      'Toss arm stays up, pointing at the ball. Racket elbow at about shoulder height.',
      'Then push up from the ground. The legs start the swing, not the arm.',
    ],
    phase: 'trophy',
  },
  {
    id: 'reach',
    title: 'Racket drop, reach up',
    cue: 'Reach up. Hit up.',
    why: 'A loose arm lets the racket drop behind your back, which gives it the longest path to accelerate. Hitting up at full reach gives the ball a high, safe window over the net.',
    how: [
      'Keep the arm loose so the racket head drops behind your back as the legs drive up.',
      'Throw the racket edge up at the ball and meet it at full reach, in front of you.',
      'Head up: keep looking at the contact point until after the ball has gone.',
    ],
    phase: 'contact',
  },
  {
    id: 'finish',
    title: 'Pronate and land in',
    cue: 'Out, down and across.',
    why: 'Pronation is the forearm turning out through contact. It squares the face and adds speed. Letting the swing finish across the body protects the shoulder.',
    how: [
      'After contact the racket head turns out and down (the yellow trail).',
      'Let the racket finish on the left side of your body. Do not stop the swing.',
      'Land on the left foot inside the court, balanced and ready for the return.',
    ],
    phase: 'finish',
  },
];

const FIXES = [
  {
    symptom: 'Serves going into the net',
    cause: 'The toss is too far in front or too low, or your head drops before contact so the swing goes down.',
    fix: 'Hit up. Head up.',
    drill: 'Keep your chin up until the ball has left the strings. Toss a little higher, so you hit at full reach.',
  },
  {
    symptom: 'Serves going long',
    cause: 'The toss drifts behind your head or to the left, so you hit with an open face from under the ball.',
    fix: 'Toss in front.',
    drill: 'Put a racket on the ground in front of your front foot and slightly to the right. Toss without hitting: the ball should land on it.',
  },
  {
    symptom: 'Toss all over the place',
    cause: 'Throwing with the wrist or bending the elbow during the toss.',
    fix: "Lift, don't throw.",
    drill: 'Toss 10 times with a straight arm and catch each ball at full reach without hitting it.',
  },
  {
    symptom: 'No power',
    cause: 'Arm-only serve: no leg drive, a tight arm, or a frying-pan grip that blocks pronation.',
    fix: 'Legs up, loose arm.',
    drill: 'Serve at 60% with grip pressure at 3/10, thinking only about pushing up from the ground.',
  },
  {
    symptom: 'Double faults under pressure',
    cause: 'A second serve that slows the arm down to be careful. A slow arm gives less spin, and less spin gives less margin.',
    fix: 'Same swing. More spin. Higher.',
    drill: 'Hit second serves aiming 1 metre over the net with a full, relaxed swing and more brush up the back of the ball.',
  },
  {
    symptom: 'Tight, rushed serve',
    cause: 'No routine: you start before you are ready, and the toss and the swing come out of rhythm.',
    fix: 'Same routine every time.',
    drill: 'Same number of bounces, one breath, pick the target, then "down together, up together".',
  },
  {
    symptom: 'Shoulder discomfort',
    cause: 'Serving with the arm only, or a toss behind the head that forces the back to arch and the shoulder to work too hard.',
    fix: 'Toss in front. Legs do the work.',
    drill: 'Lower the pace and focus on the leg drive. If it hurts, stop and get it looked at.',
  },
  {
    symptom: 'Tight, overthinking everything',
    cause: 'Focusing on your body (internal focus) disrupts automatic movement. This is well documented in motor-learning research.',
    fix: 'One cue, then think only about the target.',
    drill: 'Pick a target spot in the box and say "up" at the toss and "hit" at contact. Nothing else.',
  },
];

const ROUTINE_CUES = [
  'Down together, up together.',
  "Lift, don't throw.",
  'Bend and push up.',
  'Reach up. Hit up.',
  'Loose arm.',
  'Same routine every time.',
];

const GRIP_INFO = {
  continental: {
    tag: 'Use this',
    title: 'Continental: the hammer grip',
    bevel: 2,
    points: [
      'Index knuckle and heel pad on <b>bevel 2</b>.',
      'Lets the forearm pronate through contact: that turn is where serve speed and spin come from.',
      'The same grip works for flat, slice and, with a little more brush, kick serves.',
    ],
    tip: 'If it feels like you will hit the ball with the edge of the racket, the grip is right.',
  },
  easternFh: {
    tag: 'Avoid',
    title: 'Eastern forehand: the frying-pan grip',
    bevel: 3,
    points: [
      'Index knuckle on <b>bevel 3</b>, palm flat behind the handle.',
      'Feels safe because the face is square to the target, but there is no pronation, so the serve is pushed.',
      'Caps power and spin. Very hard to hit a reliable second serve with it.',
    ],
    tip: 'If your serve feels like a push, this is the most likely cause.',
  },
  eastern: {
    tag: 'Advanced',
    title: 'Eastern backhand',
    bevel: 1,
    points: [
      'Index knuckle on <b>bevel 1</b>, one bevel past continental, toward the backhand side.',
      'Some advanced players use it for kick serves: it makes brushing up the back of the ball easier.',
      'Not for a first serve, and not until the continental serve is solid.',
    ],
    tip: 'Master the continental first. This is a later refinement.',
  },
};

const CARD_CLIPS = {
  grip: { kind: 'grip' },
  rhythm: {
    range: [0.0, 1.1], speed: 0.45,
    view: { pos: [3.6, 1.6, -0.6], target: [0.1, 1.2, -0.1], fov: 40 },
    opts: { trail: false, bodyLines: false, ball: true },
  },
  toss: {
    range: [0.5, 1.4], speed: 0.4,
    view: { pos: [-1.2, 1.8, -4.2], target: [0.0, 1.6, -0.2], fov: 42 },
    opts: { trail: false, bodyLines: false, ball: true },
  },
  trophy: {
    range: [0.8, 1.3], speed: 0.3,
    view: { pos: [3.4, 1.4, 0.4], target: [0.1, 1.3, 0], fov: 42 },
    opts: { trail: false, bodyLines: true, ball: true },
  },
  reach: {
    range: [1.1, 1.5], speed: 0.22,
    view: { pos: [2.4, 1.5, 2.8], target: [0.1, 1.6, -0.2], fov: 44 },
    opts: { trail: true, bodyLines: false, ball: true },
  },
  finish: {
    range: [1.25, 2.1], speed: 0.4,
    view: { pos: [-1.4, 1.8, -4.0], target: [0.0, 1.3, -0.4], fov: 42 },
    opts: { trail: true, bodyLines: true, ball: true },
  },
};

export default {
  id: 'serve',
  name: 'Serve',
  short: 'Serve',
  brand: 'Serve Zone',
  blurb: 'Down together, up together, reach up and pronate.',
  keys: KEYS,
  contact: 1.4,
  phases: PHASES,
  cameras: CAMERAS,
  court: { baseZ: -0.25, centerX: -0.5 }, // deuce side, just behind the baseline
  gripTwist: 72, // continental
  trail: [1.15, 1.8],
  holds: [1.05, 1.4, 1.8],
  ball: [
    { t: 0.75, p: 'hand' },
    { t: 1.4, p: 'contact' },
    { t: 2.02, p: v(-2.4, 0.035, -17.2) },
    { t: 2.5, p: v(-2.9, 0.035, -21) },
  ],
  look: { hold: [1.5, 1.7], release: [1.75, 2.1], after: () => v(-2.4, 0.4, -17), forward: v(-0.5, 1.2, -12) },
  fundamentalsTitle: 'The six things that matter',
  fundamentals: FUNDAMENTALS,
  fixes: FIXES,
  routineCues: ROUTINE_CUES,
  watchCues: ['Down together, up together.', 'Bend, and push up.', 'Reach up. Hit up.'],
  shadow: { words: ['Down', 'Up', 'Hit', 'Land'], marks: [0.35, 0.75, 1.4, 1.75], start: 0, end: 2.1 },
  grips: ['continental', 'easternFh', 'eastern'],
  grip: 'continental',
  gripClip: ['easternFh', 'continental'],
  gripInfo: GRIP_INFO,
  clips: CARD_CLIPS,
};
