// Spline track + kart stepping. Progress is in laps (1.0 = one full loop).
import { LOOP_POINTS, LAP_COUNT, NITRO_MAX } from './tracks-data.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return [0, 1].map(i => 0.5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t +
    (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 +
    (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3));
}

// Point + heading at loop fraction u (wraps), offset sideways by lane px.
export function trackPoint(u, lane = 0) {
  const n = LOOP_POINTS.length;
  const f = ((u % 1) + 1) % 1 * n;
  const i = Math.floor(f), t = f - i;
  const p = catmull(LOOP_POINTS[(i - 1 + n) % n], LOOP_POINTS[i % n],
    LOOP_POINTS[(i + 1) % n], LOOP_POINTS[(i + 2) % n], t);
  const q = catmull(LOOP_POINTS[(i - 1 + n) % n], LOOP_POINTS[i % n],
    LOOP_POINTS[(i + 1) % n], LOOP_POINTS[(i + 2) % n], Math.min(1, t + 0.02));
  const dx = q[0] - p[0], dy = q[1] - p[1];
  const len = Math.hypot(dx, dy) || 1;
  return { x: p[0] - dy / len * lane, y: p[1] + dx / len * lane, dx: dx / len, dy: dy / len };
}

// Curvature proxy: heading change over a short step, drives drift value.
export function bendAt(u) {
  const a = trackPoint(u), b = trackPoint(u + 0.02);
  return Math.abs(Math.atan2(b.dy, b.dx) - Math.atan2(a.dy, a.dx));
}

export function newRacer(def, index, isPlayer) {
  return {
    def, index, isPlayer,
    progress: -index * 0.006,      // staggered grid behind the finish line
    lane: (index % 2 ? 30 : -30),
    speed: 0, nitro: 30, tire: 100, // tire 100 = healthy, 0 = shredded
    boostT: 0, spinT: 0, item: null, finished: 0, driftSmoke: 0,
  };
}

const BASE = 0.052; // laps per second at full throttle, healthy tire

export function stepRacer(r, input, dt, track) {
  if (r.finished) { r.speed *= 0.98; r.progress += r.speed * dt; return; }
  const hurt = 1 - r.tire / 100;
  const top = BASE * (input.pace || 1) * (1 - 0.45 * hurt) * (r.boostT > 0 ? 1.55 : 1);
  const target = input.throttle ? top : top * 0.35;
  r.speed += (target - r.speed) * Math.min(1, dt * (input.throttle ? 1.6 : 2.6));
  if (r.spinT > 0) { r.spinT -= dt; r.speed *= 0.94; }
  r.boostT = Math.max(0, r.boostT - dt);

  // Steering moves the lane; drifting through a bend banks nitro,
  // a shredded tire wobbles the lane and bleeds speed.
  r.lane += (input.steer || 0) * 130 * dt * track.grip;
  r.lane += Math.sin(r.progress * 260) * hurt * 26 * dt;
  r.lane = Math.max(-52, Math.min(52, r.lane));
  const bend = bendAt(r.progress);
  r.driftSmoke = 0;
  if (input.drift && r.speed > BASE * 0.55 && bend > 0.012) {
    r.nitro = Math.min(NITRO_MAX, r.nitro + bend * 900 * track.driftGain * dt * 10);
    r.speed *= 1 - 0.10 * dt;
    r.driftSmoke = 1;
  }
  r.progress += r.speed * dt;
  if (r.progress >= LAP_COUNT) r.finished = 1;
}

export function rankOf(racers, me) {
  return 1 + racers.filter(r => r !== me && r.progress > me.progress).length;
}
export function lapOf(r) {
  return Math.max(1, Math.min(LAP_COUNT, Math.floor(r.progress) + 1));
}
