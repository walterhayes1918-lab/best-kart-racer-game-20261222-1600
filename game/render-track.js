// Full-bleed painted track, clay kart sprites sorted by depth, effects as
// light and smoke in the scene, HUD kept to one corner: lap, place, the
// nitro wallet and its two priced doors.
import { trackPoint } from './kart-physics.js';
import { BOOST_COST, FIX_COST, ITEM_BOX_AT, LAP_COUNT } from './tracks-data.js';

export const W = 1280, H = 720;
const sprites = {};
export function loadSprites(defs) {
  for (const d of defs) { const im = new Image(); im.src = d.sprite; sprites[d.id] = im; }
  return sprites;
}

function smoke(ctx, x, y, n, seed, dark) {
  for (let i = 0; i < n; i++) {
    const a = seed * 7 + i * 2.4, rad = 8 + i * 7;
    const gx = x + Math.cos(a) * rad * 0.7 - i * 9, gy = y - i * 8 + Math.sin(a) * 4;
    const g = ctx.createRadialGradient(gx, gy, 1, gx, gy, 16 + i * 5);
    const c = dark ? '70,62,58' : '252,248,238';
    g.addColorStop(0, `rgba(${c},${0.5 - i * 0.05})`);
    g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(gx, gy, 16 + i * 5, 0, 7); ctx.fill();
  }
}
function flames(ctx, x, y, dirx, t) {
  for (let i = 0; i < 5; i++) {
    const fx = x - dirx * (34 + i * 17), fy = y + Math.sin(t * 31 + i) * 4;
    const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, 26 - i * 4);
    g.addColorStop(0, 'rgba(255,214,120,0.85)');
    g.addColorStop(0.55, 'rgba(244,120,40,0.55)');
    g.addColorStop(1, 'rgba(70,140,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(fx, fy, 26 - i * 4, 0, 7); ctx.fill();
  }
}
function itemBox(ctx, x, y, t) {
  const s = 17 + Math.sin(t * 3 + x) * 2, bob = Math.sin(t * 2.4 + x * 0.1) * 4;
  ctx.save(); ctx.translate(x, y + bob - 26);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, s * 2.1);
  g.addColorStop(0, 'rgba(120,240,230,0.5)'); g.addColorStop(1, 'rgba(120,240,230,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s * 2.1, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(64,196,190,0.82)';
  ctx.strokeStyle = 'rgba(220,255,250,0.95)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-s / 1.4, -s / 1.4, s * 1.43, s * 1.43, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFCF0'; ctx.font = `bold ${s}px Georgia`; ctx.textAlign = 'center';
  ctx.fillText('★', 0, s * 0.42);
  ctx.restore();
}

// Choice-focus: when the tire is shredded and the wallet can pay for
// either door, the world mutes and blurs except the hero kart and the
// finish line — the decision gets the frame, in game and on the cover.
let focusLayer = null;
function drawTrack(ctx, state) {
  const { trackImg, player } = state;
  const focus = player.tire < 45 && player.nitro >= FIX_COST;
  if (!focus) { ctx.drawImage(trackImg, 0, 0, W, H); return; }
  ctx.save();
  ctx.filter = 'blur(2px) saturate(0.48) brightness(1.02) contrast(1.18)';
  ctx.drawImage(trackImg, -6, -6, W + 12, H + 12);
  ctx.restore();
  if (!focusLayer) { focusLayer = document.createElement('canvas'); focusLayer.width = W; focusLayer.height = H; }
  const fx = focusLayer.getContext('2d');
  fx.clearRect(0, 0, W, H);
  fx.filter = 'brightness(1.1) contrast(1.3) saturate(1.14)';
  fx.drawImage(trackImg, 0, 0, W, H);
  fx.filter = 'none';
  fx.globalCompositeOperation = 'destination-in';
  const hero = trackPoint(player.progress, player.lane);
  for (const [cx, cy, r] of [[hero.x, hero.y - 60, 500], [1040, 280, 320]]) {
    const g = fx.createRadialGradient(cx, cy, r * 0.35, cx, cy, r);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    fx.fillStyle = g; fx.fillRect(0, 0, W, H);
  }
  fx.globalCompositeOperation = 'source-over';
  ctx.drawImage(focusLayer, 0, 0);
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vig.addColorStop(0, 'rgba(24,14,8,0)'); vig.addColorStop(1, 'rgba(24,14,8,0.16)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
}

export function drawRace(ctx, state, t) {
  const { racers, player, shot } = state;
  drawTrack(ctx, state);
  for (const u of ITEM_BOX_AT) { const p = trackPoint(u, 0); itemBox(ctx, p.x, p.y, t); }

  const placed = racers.map(r => ({ r, p: trackPoint(r.progress, r.lane) }))
    .sort((a, b) => a.p.y - b.p.y);
  for (const { r, p } of placed) {
    const scale = 0.34 + (p.y / H) * 0.66;         // painted perspective
    const w = 150 * scale, im = sprites[r.def.id];
    const h = im && im.width ? w * im.height / im.width : w;
    // contact shadow first: nobody floats
    ctx.fillStyle = 'rgba(40,26,16,0.34)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, w * 0.42, w * 0.11, 0, 0, 7); ctx.fill();
    if (r.boostT > 0) flames(ctx, p.x, p.y - h * 0.18, p.dx >= 0 ? 1 : -1, t + r.index);
    if (r.driftSmoke) smoke(ctx, p.x - p.dx * w * 0.3, p.y - 6, 7, r.progress * 40, false);
    if (r.tire < 62) smoke(ctx, p.x + w * 0.3, p.y - h * 0.22, 9, r.progress * 55, true);
    if (im && im.complete && im.width) {
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.dx < -0.15) ctx.scale(-1, 1);           // face travel direction
      if (r.spinT > 0) ctx.rotate(Math.sin(t * 26) * 0.16);
      ctx.drawImage(im, -w / 2, -h + 8, w, h);
      ctx.restore();
    }
    if (r.isPlayer) { // hero ring + pennant so the eye finds the player kart
      ctx.strokeStyle = 'rgba(255,214,110,0.95)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, w * 0.5, w * 0.14, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = '#D14D41';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - h - 26); ctx.lineTo(p.x + 30, p.y - h - 15); ctx.lineTo(p.x, p.y - h - 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(60,40,20,0.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(p.x, p.y - h - 26); ctx.lineTo(p.x, p.y - h + 6); ctx.stroke();
    }
  }
  drawHud(ctx, state);
  if (!shot) drawHelp(ctx, state);
}

function chip(ctx, x, y, w, label, active, danger) {
  ctx.save();
  ctx.shadowColor = 'rgba(40,20,8,0.45)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  ctx.fillStyle = danger ? '#8C2F26' : active ? '#B5532A' : 'rgba(74,52,34,0.88)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 44, 10); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,236,200,0.85)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#FFFCF0'; ctx.font = 'bold 21px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 29);
  ctx.restore();
}

export function drawHud(ctx, state) {
  const { player, place, lap } = state;
  ctx.save();
  ctx.font = 'bold 26px Georgia'; ctx.textAlign = 'left';
  ctx.shadowColor = 'rgba(30,16,6,0.75)'; ctx.shadowBlur = 5;
  ctx.fillStyle = '#FFFCF0';
  ctx.fillText(`LAP ${lap}/${LAP_COUNT}`, 22, 40);
  ctx.fillText(`${place}${['st','nd','rd'][place - 1] || 'th'}`, 22, 74);
  ctx.shadowBlur = 0;
  // nitro wallet + the two priced doors, bottom right, one glance
  const x = W - 352, y = H - 118;
  ctx.fillStyle = 'rgba(52,36,22,0.82)';
  ctx.beginPath(); ctx.roundRect(x, y, 330, 30, 9); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + 330, 0);
  grad.addColorStop(0, '#3AA99E'); grad.addColorStop(1, '#E8A13C');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x + 4, y + 4, 322 * player.nitro / 100, 22, 7); ctx.fill();
  ctx.fillStyle = '#FFFCF0'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(`NITRO ${Math.round(player.nitro)}`, x + 165, y + 21);
  chip(ctx, x, y + 40, 160, `BOOST -${BOOST_COST}`, player.nitro >= BOOST_COST, false);
  chip(ctx, x + 170, y + 40, 160, `FIX -${FIX_COST}`, player.nitro >= FIX_COST && player.tire < 96,
    player.tire < 45);
  ctx.restore();
}

function drawHelp(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(40,28,16,0.78)';
  ctx.beginPath(); ctx.roundRect(14, H - 46, 760, 34, 9); ctx.fill();
  ctx.fillStyle = '#F4E8D2'; ctx.font = '16px Georgia'; ctx.textAlign = 'left';
  const item = state.player.item ? `E: ${state.player.item.name}` : 'grab a ★ box';
  ctx.fillText(`W/↑ drive · A D steer · SHIFT drift = nitro · Q boost · F fix tire · ${item} · 1-4 track`, 28, H - 24);
  ctx.restore();
}
