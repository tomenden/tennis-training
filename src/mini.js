// One offscreen WebGL renderer that draws small looping clips into many 2D
// canvases (the fundamentals cards). Only cards on screen are drawn, at
// ~30fps, so phones stay cool.
import * as THREE from 'three';
import { setupRenderer } from './scene.js';
import { createGripScene, GRIP_VIEWS } from './grip.js';
import { S } from './stroke.js';

export function createMiniClips(stage) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  setupRenderer(renderer);

  const grip = createGripScene();
  const gripCam = grip.camera;
  const clips = [];
  let gripTimer = 0;

  function add(canvas, clip) {
    const c = { canvas, ctx: canvas.getContext('2d'), clip, t: clip.range?.[0] ?? 0, hold: 0, visible: false };
    new IntersectionObserver(([e]) => (c.visible = e.isIntersecting), { rootMargin: '80px' }).observe(canvas);
    clips.push(c);
  }

  let acc = 0;
  let lefty = false;
  function setLefty(l) {
    lefty = l;
    grip.setLefty(l);
  }

  // Returns true if it drew anything (the caller then restores the main pose).
  function tick(dt) {
    acc += dt;
    if (acc < 1 / 30) return false;
    const step = acc;
    acc = 0;
    let drew = false;
    for (const c of clips) {
      const { clip } = c;
      if (!c.visible) continue;
      const w = c.canvas.clientWidth, h = c.canvas.clientHeight;
      if (!w || !h) continue;
      const pr = renderer.getPixelRatio();
      if (c.canvas.width !== Math.round(w * pr)) {
        c.canvas.width = Math.round(w * pr);
        c.canvas.height = Math.round(h * pr);
      }
      const rs = renderer.getSize(new THREE.Vector2());
      if (rs.x !== w || rs.y !== h) renderer.setSize(w, h, false);

      if (clip.kind === 'grip') {
        gripTimer += step;
        // Alternate between two grips to show the change of bevel.
        const phase = Math.floor(gripTimer / 1.8) % 2;
        grip.setGrip(S.gripClip[phase]);
        grip.tick(step);
        const v = GRIP_VIEWS.three;
        gripCam.position.set(v.pos[0] * (lefty ? -1 : 1) * 1.1, v.pos[1] * 1.1, v.pos[2] * 1.1);
        gripCam.lookAt(...v.target);
        gripCam.aspect = w / h;
        gripCam.updateProjectionMatrix();
        renderer.render(grip.scene, gripCam);
      } else {
        if (c.hold > 0) c.hold -= step;
        else {
          c.t += step * (clip.speed ?? 0.5);
          if (c.t >= clip.range[1]) {
            c.t = clip.range[1];
            c.hold = 0.8;
          }
        }
        if (c.hold <= 0 && c.t >= clip.range[1]) c.t = clip.range[0];
        stage.renderTo(renderer, clip.view, c.t, clip.opts, w / h);
      }
      c.ctx.drawImage(renderer.domElement, 0, 0, c.canvas.width, c.canvas.height);
      drew = true;
    }
    return drew;
  }

  return { add, tick, setLefty };
}

export const CARD_CLIPS = S.clips;
