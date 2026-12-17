# Tennis Zone

Pre-match primers for single strokes, one page each: an animated 3D player (Three.js), the six fundamentals with looping clips, a grip check, an off-day fixer and a short guided "get in the zone" routine.

| Page | Stroke |
| --- | --- |
| `backhand.html` | One-handed topspin backhand |
| `volley.html` | Forehand volley (continental grip) |
| `dropshot.html` | Backhand slice drop shot, disguised behind the slice preparation |
| `serve.html` | First serve, platform stance, deuce side |

`index.html` links them.

```bash
npm install
npm run dev      # http://localhost:5173 (also reachable from your phone on the same Wi-Fi)
npm run build    # static site in dist/, can be deployed anywhere
node scripts/check-poses.mjs   # reach check for every stroke's keyframes
node scripts/author-arm.mjs volley scripts/arm-specs/volley.json   # racket keys from arm angles (needs npm run dev)
```

## How a stroke is defined

Everything specific to a stroke lives in `src/strokes/<id>.js`, and each page selects one with `<body data-stroke="<id>">`:

- `keys`: keyframes in world space for a right-hander (metres; the net is toward -Z and the player's right is +X): pelvis position and yaw, chest yaw, spine lean, feet, the racket hand, the racket shaft direction and strings normal, and the left hand (`'throat'` or a position). Optionally `rPole`, the direction from the right shoulder to the elbow, which the arm then holds; `scripts/author-arm.mjs` derives the racket fields and `rPole` from elbow, forearm and wrist angles, so the arm is natural by construction (the volley is built this way). `src/pose.js` interpolates them and solves the limbs with IK.
- `phases`, `contact`, `holds`, `trail`: the timeline, the contact time, where the loop pauses and which part of the racket path is drawn.
- `ball`: points the ball passes through, ballistic in between (`'contact'` = racket head at contact, `'hand'` = held in the left hand until the toss).
- `court`, `cameras`, `look`: where the court sits around the player, the camera presets and where the head looks after contact.
- `gripTwist`: degrees the hand turns round the handle from the grip the model's hand was modelled with, which the backhand uses as is (72 = continental: the palm at 45° to the strings).
- Teaching content: `fundamentals`, `fixes`, `routineCues`, `watchCues`, `shadow`, `grips`, `gripInfo`, and the card `clips`.

The shared code: `src/shell.js` (page markup), `src/main.js` (UI, playback, zone routine), `src/scene.js` (scene, racket, court, ball, path), `src/player.js` (drives the rigged player from the pose), `src/grip.js` and `src/hand.js` (grip close-up).

Debug shortcut: `?t=1.2&view=behind` freezes the model at a given time and camera.

## The player model

`public/models/player.glb` comes from [backhand-zone](https://github.com/tomenden/backhand-zone), where its Blender source (`assets/src/player.blend`, MPFB with CC0 MakeHuman assets) and export scripts live. Its right hand is curled for an eastern backhand grip; the other grips turn the racket in the hand (`gripTwist`).

## Deploy

`npm run build`, then publish `dist/` to the `gh-pages` branch.
