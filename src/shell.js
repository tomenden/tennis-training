// Page markup shared by every stroke page; the stroke fills in its names.
import { S, SIDES, STROKES } from './stroke.js';

document.title = `${S.brand}: ${S.name.toLowerCase()} fundamentals`;
document.body.innerHTML = `
    <header class="top">
      <div class="brand"><a href="./" class="home"><span class="dot"></span> ${S.brand}</a></div>
      <nav class="strokes">${Object.values(STROKES)
        .map((x) => `<a href="${x.id}.html" class="${x.id === document.body.dataset.stroke ? 'on' : ''}">${x.short}</a>`)
        .join('')}</nav>
      <nav>
        <a href="#model">Model</a>
        ${S.compare ? `<a href="#compare">vs ${S.compare.columns[0]}</a>` : ''}
        <a href="#fundamentals">Fundamentals</a>
        <a href="#grip">Grip</a>
        <a href="#fixer">Off-day fixer</a>
      </nav>
      <div class="top-actions">
        <label class="switch" title="Mirror everything for a left-handed player">
          <input type="checkbox" id="lefty" /> <span>Lefty</span>
        </label>
        <button class="primary" id="zoneBtn">Get in the zone</button>
      </div>
    </header>

    <main>
      <section id="model" class="viewer-section">
        ${SIDES.length ? `<nav class="sides" aria-label="Side">${SIDES
          .map((x) => `<a href="?side=${x.side}" ${x === S ? 'class="on" aria-current="page"' : ''}>${x.side}</a>`)
          .join('')}</nav>` : ''}
        <div class="viewer loading">
          <canvas id="stage"></canvas>
          <div class="cue-overlay">
            <div class="phase-name" id="phaseName"></div>
            <div class="phase-cue" id="phaseCue"></div>
          </div>
          <div class="view-buttons" id="viewButtons"></div>
          <div class="legend">
            <span><i style="background:#ff8a3d"></i>Shoulder line</span>
            <span><i style="background:#6fb6ff"></i>Hip line</span>
            <span><i style="background:#ffd34d"></i>Racket path</span>
          </div>
        </div>
        <div class="controls">
          <div class="ctrl-row">
            <button id="playBtn" class="icon" aria-label="Play/pause">❚❚</button>
            <div class="speeds" id="speeds"></div>
            <div class="toggles">
              <label class="chk"><input type="checkbox" id="trailChk" checked /> Path</label>
              <label class="chk"><input type="checkbox" id="linesChk" checked /> Body lines</label>
            </div>
          </div>
          <div class="timeline">
            <div class="phase-track" id="phaseTrack"></div>
            <input type="range" id="scrub" min="0" max="1000" value="0" aria-label="Timeline" />
          </div>
        </div>
      </section>

      ${S.compare ? `<section id="compare">
        <h2>${S.compare.title}</h2>
        <p class="lead">${S.compare.lead}</p>
        <table class="compare">
          <thead><tr><td></td>${S.compare.columns.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead>
          <tbody>${S.compare.rows.map(([h, ...cells]) => `<tr><th scope="row">${h}</th>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
        <p class="note">${S.compare.note}</p>
      </section>` : ''}

      <section id="fundamentals">
        <h2>${S.fundamentalsTitle}</h2>
        <p class="lead">Read them once. On court, pick <strong>one</strong>. Tap a card to see that moment on the big model.</p>
        <div class="cards" id="cards"></div>
      </section>

      <section id="grip" class="grip">
        <div class="grip-view">
          <div class="grip-stage" id="gripStage">
            <div class="grip-legend"><span><i class="kn"></i>Index knuckle</span><span><i class="hp"></i>Heel pad</span></div>
            <div class="view-buttons small" id="gripViews"></div>
          </div>
          <div class="grip-buttons" id="gripButtons"></div>
        </div>
        <div class="grip-text">
          <h2>Grip check</h2>
          <div id="gripInfo"></div>
          <p class="note">Hold the racket in front of you with the frame edge pointing up and look at the butt cap. The 8 flat sides are the <b>bevels</b>, numbered <span class="dir">clockwise</span> from the top. Drag the 3D view to look around.</p>
        </div>
      </section>

      <section id="fixer">
        <h2>Off-day fixer</h2>
        <p class="lead">What is going wrong? Pick a symptom and you get one cause, one cue and one drill. Nothing more.</p>
        <div class="symptoms" id="symptoms"></div>
        <div class="fix-card" id="fixCard" hidden></div>
      </section>

      <section class="mind">
        <h2>Why "less thinking" works</h2>
        <p>When you focus on your own movements ("rotate the shoulder, straighten the elbow") you take over control from the automatic system that already knows the stroke. Motor-learning research consistently finds that an <strong>external focus</strong> works better under pressure: the ball, the target, a rhythm word. So use this page <em>before</em> you play to load the picture into your head. On court, trust it and watch the ball.</p>
      </section>
    </main>

    <div class="zone" id="zone" hidden>
      <div class="zone-inner">
        <button class="close" id="zoneClose" aria-label="Close">✕</button>
        <div class="zone-steps" id="zoneSteps"></div>
        <div class="zone-body" id="zoneBody"></div>
        <div class="zone-footer">
          <label class="chk"><input type="checkbox" id="voiceChk" checked /> Voice</label>
          <button id="zoneSkip">Skip step →</button>
        </div>
      </div>
    </div>
`;
