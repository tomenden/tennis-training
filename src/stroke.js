// The page picks its stroke with <body data-stroke="...">.
import backhand from './strokes/backhand.js';
import volley from './strokes/volley.js';
import slice from './strokes/slice.js';
import dropshot from './strokes/dropshot.js';
import serve from './strokes/serve.js';

export const STROKES = { backhand, volley, slice, dropshot, serve };
export const S = STROKES[globalThis.STROKE ?? globalThis.document?.body.dataset.stroke] ?? backhand;
