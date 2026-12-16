// The Lighthouse Keeper's Hurdle — a spot-the-difference game of three painted nights.
// Static files, no network, no libraries: one canvas, the scene definitions in ./scenes.js.
import { SCENES } from './scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280;
const H = 800;
canvas.width = W;
canvas.height = H;

const PANEL_Y = 128;
const PANEL_H = 616;
const PANEL_W = 600;
const LEFT_X = 30;
const RIGHT_X = 650;
const DESIGN_W = 600;
const DESIGN_H = 616;

const ROUND_SECONDS = 90;
const HINT_SECONDS = 8;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  screen: 'title',
  scene: 0,
  round: 0,
  found: [], // difference ids found in the current scene
  misses: 0,
  hints: 0,
  time: ROUND_SECONDS,
  running: false,
  marks: new Map(), // diff id -> { panel, t }
  shake: 0,
  toast: '',
  toastT: 0,
  totals: { found: 0, misses: 0, hints: 0, seconds: 0 },
  lastTick: 0,
};

function rectFor(panel) {
  return { x: panel === 0 ? LEFT_X : RIGHT_X, y: PANEL_Y, w: PANEL_W, h: PANEL_H };
}

function currentScene() {
  return SCENES[state.scene];
}

function resetRound(sceneIndex, keepTotals) {
  state.scene = sceneIndex;
  state.found = [];
  state.misses = 0;
  state.hints = 0;
  state.time = ROUND_SECONDS;
  state.running = true;
  state.marks = new Map();
  state.shake = 0;
  if (!keepTotals) {
    state.totals = { found: 0, misses: 0, hints: 0, seconds: 0 };
  }
}

function startGame() {
  state.totals = { found: 0, misses: 0, hints: 0, seconds: 0 };
  state.round = 0;
  resetRound(0, false);
  state.screen = 'play';
  state.lastTick = performance.now();
}

function endRound() {
  state.running = false;
  const scene = currentScene();
  const total = scene.diffs.length;
  const got = state.found.length;
  state.totals.found += got;
  state.totals.misses += state.misses;
  state.totals.hints += state.hints;
  state.totals.seconds += ROUND_SECONDS - state.time;
  if (state.scene >= SCENES.length - 1) {
    state.screen = 'result';
  } else {
    state.screen = 'roundover';
    state.pendingNext = true;
  }
}

function update(dt) {
  if (state.screen === 'play' && state.running) {
    state.time -= dt;
    if (state.time <= 0) {
      state.time = 0;
      endRound();
    }
  }
  for (const [id, mark] of state.marks) {
    mark.t += dt;
  }
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 3);
  if (state.toastT > 0) {
    state.toastT -= dt;
    if (state.toastT <= 0) state.toast = '';
  }
}

// ---------------------------------------------------------------- drawing helpers
function roundRect(x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function panelFrame(panel) {
  const r = rectFor(panel);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#0b0f18';
  roundRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12, 14);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  roundRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12, 14);
  ctx.stroke();
}

function drawScenePanel(panel, variant) {
  const r = rectFor(panel);
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();
  currentScene().draw(ctx, variant);
  ctx.restore();
}

function drawMarkers() {
  for (const [id, mark] of state.marks) {
    const diff = currentScene().diffs.find((d) => d.id === id);
    if (!diff) continue;
    const r = rectFor(mark.panel);
    const [dx, dy, dw, dh] = diff.box;
    const x = r.x + dx;
    const y = r.y + dy;
    const w = dw;
    const h = dh;
    const t = mark.t;
    const pulse = 1 + Math.sin(t * 6) * 0.06;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,236,150,0.95)';
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 10]);
    ctx.lineDashOffset = -t * 40;
    roundRect(x - 8, y - 8, w + 16, h + 16, 14);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    roundRect(x - 8, y - 8, w + 16, h + 16, 14);
    ctx.stroke();
    // check badge (kept inside the panel)
    const badgeX = Math.min(x + w + 26, r.x + r.w - 40);
    const cx = badgeX;
    const cy = y + 26;
    ctx.fillStyle = '#ffec6b';
    ctx.beginPath();
    ctx.arc(cx, cy, 17 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 1);
    ctx.lineTo(cx - 2, cy + 8);
    ctx.lineTo(cx + 9, cy - 8);
    ctx.stroke();
    ctx.restore();
  }
}

function drawHud() {
  ctx.save();
  ctx.fillStyle = 'rgba(8,11,18,0.9)';
  ctx.fillRect(0, 0, W, 112);
  ctx.textBaseline = 'alphabetic';
  // left: scene name, position, found
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffec6b';
  ctx.font = 'bold 32px system-ui, sans-serif';
  ctx.fillText(currentScene().name, 34, 48);
  ctx.fillStyle = 'rgba(232,236,245,0.72)';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText(`Scene ${state.scene + 1} of ${SCENES.length}`, 34, 76);
  ctx.fillStyle = '#e8ecf5';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText(`Found ${state.found.length}/${currentScene().diffs.length}`, 34, 106);
  // right: timer and its bar
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffec6b';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`${Math.ceil(state.time)}s`, W - 34, 48);
  const barW = 320;
  const barX = W - 34 - barW;
  const barY = 62;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(barX, barY, barW, 14, 7);
  ctx.fill();
  const ratio = Math.max(0, state.time / ROUND_SECONDS);
  ctx.fillStyle = ratio > 0.4 ? '#4fd18b' : ratio > 0.18 ? '#f0b34a' : '#e05a4a';
  roundRect(barX, barY, barW * ratio, 14, 7);
  ctx.fill();
  // misses and hints
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(232,236,245,0.8)';
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText(`misses ${state.misses}`, W / 2 - 150, 96);
  ctx.fillText(`hints ${state.hints}`, W / 2 + 150, 96);
  ctx.restore();

  if (state.toast) {
    ctx.save();
    ctx.fillStyle = 'rgba(8,11,18,0.88)';
    roundRect(W / 2 - 190, 676, 380, 58, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,107,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffec6b';
    ctx.font = '700 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.toast, W / 2, 705);
    ctx.restore();
  }
}

function drawTitle() {
  ctx.fillStyle = '#070a12';
  ctx.fillRect(0, 0, W, H);

  // hero banner: scene one, left panel
  const hx = 60;
  const hy = 110;
  const hw = 1160;
  const hh = 430;
  ctx.save();
  ctx.beginPath();
  ctx.rect(hx, hy, hw, hh);
  ctx.clip();
  ctx.translate(60, 110);
  currentScene().draw(ctx, 0);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 3;
  ctx.strokeRect(hx, hy, hw, hh);

  // scrim so the title stays legible over the painting
  const scrim = ctx.createLinearGradient(0, hy + hh - 210, 0, hy + hh);
  scrim.addColorStop(0, 'rgba(7,10,18,0)');
  scrim.addColorStop(1, 'rgba(7,10,18,0.94)');
  ctx.fillStyle = scrim;
  ctx.fillRect(hx, hy + hh - 210, hw, 210);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffec6b';
  ctx.font = '900 60px system-ui, sans-serif';
  ctx.fillText("The Lighthouse Keeper's Hurdle", W / 2, hy + hh - 120);
  ctx.fillStyle = 'rgba(232,236,245,0.92)';
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillText('Find the changes before the clock runs out.', W / 2, hy + hh - 74);
  ctx.restore();

  // play button
  const bx = W / 2 - 140;
  const by = 596;
  ctx.save();
  ctx.fillStyle = '#ffec6b';
  roundRect(bx, by, 280, 76, 18);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Play', W / 2, by + 40);
  ctx.restore();

  ctx.fillStyle = 'rgba(232,236,245,0.78)';
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click or press Space to start', W / 2, 716);

  // scene chips
  SCENES.forEach((s, i) => {
    const x = 170 + i * 360;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    roundRect(x, 742, 330, 70, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffec6b';
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`0${i + 1}`, x + 22, 780);
    ctx.fillStyle = '#e8ecf5';
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.fillText(s.name, x + 78, 780);
    ctx.fillStyle = 'rgba(232,236,245,0.72)';
    ctx.font = '600 19px system-ui, sans-serif';
    ctx.fillText(`${s.diffs.length} changes`, x + 24, 800);
    ctx.restore();
  });
}

function drawRoundOver() {
  ctx.fillStyle = 'rgba(7,10,18,0.82)';
  ctx.fillRect(0, 0, W, H);
  const scene = currentScene();
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffec6b';
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillText('Scene clear', W / 2, 250);
  ctx.fillStyle = '#e8ecf5';
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.fillText(`${state.found.length} of ${scene.diffs.length} found`, W / 2, 330);
  ctx.fillStyle = 'rgba(232,236,245,0.8)';
  ctx.font = '600 28px system-ui, sans-serif';
  ctx.fillText(`misses ${state.misses}   hints ${state.hints}`, W / 2, 386);
  const bx = W / 2 - 150;
  ctx.fillStyle = '#ffec6b';
  roundRect(bx, 470, 300, 76, 16);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.scene >= SCENES.length - 1 ? 'See results' : 'Next scene', W / 2, 508);
  ctx.restore();
}

function drawResult() {
  ctx.fillStyle = '#070a12';
  ctx.fillRect(0, 0, W, H);
  const total = SCENES.reduce((n, s) => n + s.diffs.length, 0);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffec6b';
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillText('The pass is yours', W / 2, 230);
  ctx.fillStyle = '#e8ecf5';
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.fillText(`${state.totals.found} of ${total} changes found`, W / 2, 310);
  ctx.fillStyle = 'rgba(232,236,245,0.8)';
  ctx.font = '600 28px system-ui, sans-serif';
  ctx.fillText(`misses ${state.totals.misses}   hints ${state.totals.hints}   time ${state.totals.seconds}s`, W / 2, 366);

  // a summary row of the three scenes
  SCENES.forEach((s, i) => {
    const x = 210 + i * 340;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    roundRect(x, 440, 300, 170, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffec6b';
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`0${i + 1}`, x + 24, 492);
    ctx.fillStyle = '#e8ecf5';
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.fillText(s.name, x + 82, 492);
    ctx.fillStyle = 'rgba(232,236,245,0.75)';
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText(`${s.diffs.length} changes`, x + 26, 536);
    ctx.restore();
  });

  ctx.fillStyle = '#ffec6b';
  roundRect(W / 2 - 150, 680, 300, 76, 16);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Play again', W / 2, 718);
  ctx.restore();
}

// ---------------------------------------------------------------- rendering
function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (state.screen === 'title') {
    drawTitle();
    return;
  }
  if (state.screen === 'result') {
    drawResult();
    return;
  }
  if (state.screen === 'roundover') {
    drawRoundOver();
    return;
  }

  // play
  ctx.fillStyle = '#0b0f18';
  ctx.fillRect(0, 0, W, H);
  const sx = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 10 : 0;
  ctx.save();
  ctx.translate(sx, 0);
  for (let p = 0; p < 2; p++) {
    panelFrame(p);
    drawScenePanel(p, p);
  }
  ctx.restore();

  // divider
  ctx.save();
  ctx.strokeStyle = 'rgba(255,236,107,0.35)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 12]);
  ctx.beginPath();
  ctx.moveTo(W / 2, PANEL_Y - 14);
  ctx.lineTo(W / 2, PANEL_Y + PANEL_H + 14);
  ctx.stroke();
  ctx.restore();

  drawMarkers();
  drawHud();
}

// ---------------------------------------------------------------- input
function toDesign(ev) {
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (W / rect.width);
  const y = (ev.clientY - rect.top) * (H / rect.height);
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
  const panel = x < W / 2 ? 0 : 1;
  const rx = panel === 0 ? LEFT_X : RIGHT_X;
  return { panel, dx: x - rx, dy: y - PANEL_Y };
}

function click(ev) {
  if (state.screen === 'title') {
    startGame();
    return;
  }
  if (state.screen === 'roundover') {
    if (state.scene >= SCENES.length - 1) state.screen = 'result';
    else resetRound(state.scene + 1, true);
    return;
  }
  if (state.screen === 'result') {
    startGame();
    return;
  }
  if (!state.running) return;
  const p = toDesign(ev);
  if (!p) return;
  const scene = currentScene();
  const hit = scene.diffs.find(
    (d) => !state.found.includes(d.id) && p.dx >= d.box[0] - 12 && p.dx <= d.box[0] + d.box[2] + 12 && p.dy >= d.box[1] - 12 && p.dy <= d.box[1] + d.box[3] + 12,
  );
  if (hit) {
    if (!state.marks.has(hit.id)) {
      state.found.push(hit.id);
      state.marks.set(hit.id, { panel: p.panel, t: 0 });
      state.toast = 'Found one';
      state.toastT = 0.9;
    }
  } else {
    state.misses += 1;
    state.shake = 1;
    state.toast = 'Not it — look again';
    state.toastT = 0.9;
  }
}

function key(ev) {
  if (ev.code === 'Space') {
    ev.preventDefault();
    if (state.screen === 'title') startGame();
    else if (state.screen === 'result') startGame();
    else if (state.screen === 'roundover') {
      if (state.scene >= SCENES.length - 1) state.screen = 'result';
      else resetRound(state.scene + 1, true);
    }
    return;
  }
  if (ev.key === 'h' || ev.key === 'H') {
    if (state.screen === 'play' && state.running && state.time > HINT_SECONDS + 5) {
      const unfound = currentScene().diffs.filter((d) => !state.found.includes(d.id));
      if (unfound.length) {
        const pick = unfound[Math.floor(Math.random() * unfound.length)];
        state.found.push(pick.id);
        state.marks.set(pick.id, { panel: 0, t: 0, hint: true });
        state.hints += 1;
        state.time = Math.max(0, state.time - HINT_SECONDS);
        state.toast = 'Hint spent 8 seconds';
        state.toastT = 1.6;
      }
    }
  }
}

// ---------------------------------------------------------------- boot
function bootShot() {
  if (shot === 'play') {
    state.totals = { found: 0, misses: 0, hints: 0, seconds: 0 };
    resetRound(0, false);
    state.found = ['beam', 'flag', 'boat-left'];
    for (const id of state.found) {
      const d = currentScene().diffs.find((x) => x.id === id);
      if (d) state.marks.set(id, { panel: 0, t: 2 });
    }
    state.time = 38;
    state.running = true;
    state.screen = 'play';
  } else if (shot === 'play2') {
    state.totals = { found: 0, misses: 1, hints: 0, seconds: 0 };
    resetRound(1, false);
    state.found = ['cat'];
    state.marks.set('cat', { panel: 0, t: 2 });
    state.time = 14;
    state.running = true;
    state.screen = 'play';
  } else if (shot === 'result') {
    state.totals = { found: 18, misses: 4, hints: 2, seconds: 248 };
    state.screen = 'result';
  } else if (shot === 'roundover') {
    resetRound(0, false);
    state.found = ['beam', 'flag', 'boat-left', 'window', 'gull'];
    state.misses = 1;
    state.time = 0;
    state.running = false;
    state.screen = 'roundover';
  } else {
    state.screen = 'title';
  }
  state.lastTick = performance.now();
}

bootShot();
state.lastTick = performance.now();
let prev = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - prev) / 1000);
  prev = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

canvas.addEventListener('pointerdown', click);
window.addEventListener('keydown', key);