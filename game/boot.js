// Boot: input, race loop, deterministic ?shot=1..4 poses, ?autotest harness.
import { TRACKS, RACERS, ITEM_BOX_AT } from './tracks-data.js';
import { makeRng, newRacer, stepRacer, rankOf, lapOf } from './kart-physics.js';
import { spendBoost, spendFix, applyItemHit, rollItem, runBalanceHarness } from './nitro-choice.js';
import { aiInput } from './ai-racers.js';
import { W, H, loadSprites, drawRace } from './render-track.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = Number(params.get('shot') || 0);
const rng = makeRng(seed);
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const state = { track: TRACKS[0], trackImg: new Image(), racers: [], player: null, place: 8, lap: 1, shot: !!shot, done: false };
loadSprites(RACERS);

function startRace(trackIndex) {
  state.track = TRACKS[trackIndex];
  state.trackImg = new Image(); state.trackImg.src = state.track.img;
  state.racers = RACERS.map((def, i) => newRacer(def, i, i === 0));
  state.player = state.racers[0];
  state.done = false;
}

// Deterministic screenshot poses: real race states, frozen mid-action.
function poseShot(n) {
  startRace(n - 1);
  const P = state.player, R = state.racers;
  const set = (r, progress, lane, extra = {}) => Object.assign(r, { progress, lane, speed: 0.05 }, extra);
  if (n === 1) { // coast, lap 2, tire smoking, wallet forces the choice
    set(P, 1.5, -34, { nitro: 65, tire: 38, driftSmoke: 1 });
    set(R[1], 1.63, 30); set(R[4], 1.66, -34); set(R[6], 1.47, 30);
    set(R[2], 1.41, -8); set(R[3], 1.35, 18); set(R[5], 1.29, -26); set(R[7], 1.23, 6);
  } else if (n === 2) { // bamboo drift banking nitro
    set(P, 0.53, 10, { nitro: 52, tire: 88, driftSmoke: 1 });
    set(R[4], 0.62, -28); set(R[1], 0.46, 34); set(R[3], 0.4, -14);
    set(R[6], 0.34, 20); set(R[2], 0.28, -30); set(R[7], 0.22, 12); set(R[5], 0.16, -6);
  } else if (n === 3) { // snow: rocket just shredded the tire
    set(P, 1.53, 16, { nitro: 47, tire: 24, spinT: 0.4 });
    set(R[3], 1.62, -24, { item: null }); set(R[1], 1.68, 28); set(R[6], 1.46, -32);
    set(R[4], 1.4, 8); set(R[2], 1.34, -18); set(R[7], 1.28, 24); set(R[5], 1.22, -10);
  } else { // night: boost spent, flames out, overtaking
    set(P, 2.44, -22, { nitro: 18, tire: 71, boostT: 1.6 });
    set(R[6], 2.47, 24); set(R[1], 2.51, -30); set(R[4], 2.39, 30);
    set(R[3], 2.34, -12); set(R[2], 2.29, 16); set(R[7], 2.24, -28); set(R[5], 2.19, 4);
  }
  state.place = rankOf(state.racers, P);
  state.lap = lapOf(P);
}

const keys = {};
addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (['1', '2', '3', '4'].includes(e.key) && !shot) startRace(Number(e.key) - 1);
  if (e.key.toLowerCase() === 'q') spendBoost(state.player);
  if (e.key.toLowerCase() === 'f') spendFix(state.player);
  if (e.key.toLowerCase() === 'e') fireItem();
  if (e.key.toLowerCase() === 'r' && state.done) startRace(TRACKS.indexOf(state.track));
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('click', e => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (y > H - 78 && x > W - 352 && x < W - 192) spendBoost(state.player);
  else if (y > H - 78 && x >= W - 182) spendFix(state.player);
  else fireItem();
});

function fireItem() {
  const P = state.player;
  if (!P.item) return;
  const ahead = state.racers.filter(o => o !== P && o.progress > P.progress)
    .sort((a, b) => a.progress - b.progress)[0];
  if (ahead && ahead.progress - P.progress < P.item.reach + 0.04) applyItemHit(ahead, P.item);
  P.item = null;
}

let lastBox = -1;
function step(dt) {
  const P = state.player;
  const input = {
    throttle: keys['w'] || keys['arrowup'],
    steer: (keys['a'] || keys['arrowleft'] ? -1 : 0) + (keys['d'] || keys['arrowright'] ? 1 : 0),
    drift: keys['shift'],
    pace: 0.98,
  };
  stepRacer(P, input, dt, state.track);
  for (const r of state.racers.slice(1)) stepRacer(r, aiInput(r, state.racers, rng, dt), dt, state.track);
  // item box pickup when the player crosses one without an item
  const frac = ((P.progress % 1) + 1) % 1;
  ITEM_BOX_AT.forEach((u, i) => {
    if (Math.abs(frac - u) < 0.004 && lastBox !== i + Math.floor(P.progress) * 10) {
      lastBox = i + Math.floor(P.progress) * 10;
      if (!P.item) P.item = rollItem(rng);
    }
  });
  state.place = rankOf(state.racers, P);
  state.lap = lapOf(P);
  if (P.finished && !state.done) state.done = true;
}

function drawSettlement() {
  ctx.save();
  ctx.fillStyle = 'rgba(36,24,14,0.72)';
  ctx.beginPath(); ctx.roundRect(W / 2 - 260, H / 2 - 120, 520, 240, 18); ctx.fill();
  ctx.strokeStyle = '#E8C98A'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#FFFCF0'; ctx.textAlign = 'center';
  ctx.font = 'bold 44px Georgia';
  ctx.fillText(state.place <= 3 ? `PODIUM — ${state.place}${['st','nd','rd'][state.place - 1]}` : `FINISHED ${state.place}th`, W / 2, H / 2 - 40);
  ctx.font = '21px Georgia';
  ctx.fillText(`${state.track.name} · tire ${Math.round(state.player.tire)}% · nitro left ${Math.round(state.player.nitro)}`, W / 2, H / 2 + 4);
  ctx.fillText('Press R to race again · 1-4 for another track', W / 2, H / 2 + 48);
  ctx.restore();
}

if (params.has('autotest')) {
  const harness = runBalanceHarness(60);
  document.title = 'AUTOTEST ' + JSON.stringify(harness);
  startRace(0);
} else if (shot >= 1 && shot <= 4) {
  poseShot(shot);
} else {
  startRace(0);
}

let prev = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
  if (!shot) step(dt);
  drawRace(ctx, state, now / 1000);
  if (state.done && !shot) drawSettlement();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
