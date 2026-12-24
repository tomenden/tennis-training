// The page picks its stroke with <body data-stroke="...">. The volley page has
// two sides: ?side=backhand loads the backhand one.
import backhand from './strokes/backhand.js';
import volley from './strokes/volley.js';
import volleyBackhand from './strokes/volley-backhand.js';
import slice from './strokes/slice.js';
import dropshot from './strokes/dropshot.js';
import serve from './strokes/serve.js';

export const STROKES = { backhand, volley, slice, dropshot, serve };

const page = globalThis.document?.body.dataset.stroke;
const side = new URLSearchParams(globalThis.location?.search).get('side');
// Scripts set globalThis.STROKE; 'volley-backhand' is the volley's other side.
const id = globalThis.STROKE ?? (page === 'volley' && side === 'backhand' ? 'volley-backhand' : page);
export const S = { ...STROKES, 'volley-backhand': volleyBackhand }[id] ?? backhand;
export const SIDES = S.side ? [volley, volleyBackhand] : [];
