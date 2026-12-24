# Tennis Zone

Pre-match primers for single strokes, one page each: an animated 3D player (Three.js), the six fundamentals with looping clips, a grip check, an off-day fixer and a short guided "get in the zone" routine.

| Page | Stroke |
| --- | --- |
| `backhand.html` | One-handed topspin backhand |
| `volley.html` | Volley, forehand and one-handed backhand side (continental grip), with a switch between them |
| `slice.html` | One-handed backhand slice |
| `dropshot.html` | Backhand drop shot, disguised behind the slice preparation, with a comparison to the slice |
| `serve.html` | First serve, platform stance, deuce side |

`index.html` links them.

```bash
npm install
npm run dev      # http://localhost:5173 (also reachable from your phone on the same Wi-Fi)
npm run build    # static site in dist/, can be deployed anywhere
node scripts/check-poses.mjs   # reach check for every stroke's keyframes
node scripts/audit-joints.mjs  # elbow, wrist and knee angles of the rendered player (needs npm run dev)
node scripts/author-arm.mjs volley scripts/arm-specs/volley.json   # wrist angles for a racket position
node scripts/export-rig.mjs    # refresh src/rig.json from the model (needs npm run dev)
```

## How a stroke is defined

Everything specific to a stroke lives in `src/strokes/<id>.js`, and each page selects one with `<body data-stroke="<id>">`. The volley page has two: `volley.js` and, with `?side=backhand`, `volley-backhand.js`. The Forehand / Backhand switch reloads the page with the other side, and the scripts call the second one `volley-backhand`.

Each file has:

- `keys`: keyframes in world space for a right-hander (metres; the net is toward -Z and the player's right is +X): pelvis position and yaw, chest yaw, spine lean, feet, the right arm and the left hand (`'throat'` or a position). The right arm is `arm: { elbow, fore, pro, ext, dev }`: the upper-arm and forearm directions in the chest's frame `[fwd, right, up]`, the forearm roll and the wrist's extension and deviation in degrees. The racket follows from the hand through the grip, so the arm stays within its natural range and in-between frames interpolate the arm, not the racket. `scripts/author-arm.mjs` finds the wrist angles that put the racket where a phase needs it; `scripts/arm-specs/` holds the inputs used. `src/pose.js` interpolates the keys and solves the legs and left arm with IK.
- `phases`, `contact`, `holds`, `trail`: the timeline, the contact time, where the loop pauses and which part of the racket path is drawn.
- `ball`: points the ball passes through, ballistic in between (`'contact'` = racket head at contact, `'hand'` = held in the left hand until the toss).
- `court`, `cameras`, `look`: where the court sits around the player, the camera presets and where the head looks after contact.
- `gripTwist`: degrees the hand turns round the handle from the grip the model's hand was modelled with, which the backhand uses as is (72 = continental: the palm at 45° to the strings).
- `compare` (optional): a table that sets the stroke against a related one.
- `side` (volley only): which side the file shows, for the switch.
- `rhythm` (optional): what to say on court, for strokes where the ball does not bounce first.
- Teaching content, written for a right-hander (left and right are swapped for the Lefty toggle): `fundamentals`, `fixes`, `routineCues`, `watchCues`, `shadow`, `grips`, `gripInfo`, and the card `clips`.

The shared code: `src/shell.js` (page markup), `src/main.js` (UI, playback, zone routine), `src/scene.js` (scene, racket, court, ball, path), `src/player.js` (drives the rigged player from the pose), `src/grip.js` and `src/hand.js` (grip close-up).

Debug shortcut: `?t=1.2&view=behind` freezes the model at a given time and camera.

## The player model

`public/models/player.glb` comes from [backhand-zone](https://github.com/tomenden/backhand-zone), where its Blender source (`assets/src/player.blend`, MPFB with CC0 MakeHuman assets) and export scripts live. Its right hand is curled for an eastern backhand grip; the other grips turn the racket in the hand (`gripTwist`).

## Deploy

`npm run build`, then publish `dist/` to the `gh-pages` branch.
