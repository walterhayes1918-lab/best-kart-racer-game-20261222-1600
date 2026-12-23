// The deciding rule: drift nitro is one wallet with two doors.
// BOOST -40 buys an overtake; FIX -25 buys back a tire an item shredded.
// Spending on one door is refusing the other — that refusal is the game.
import { BOOST_COST, FIX_COST, ITEMS } from './tracks-data.js';
import { makeRng } from './kart-physics.js';

export function canBoost(r) { return r.nitro >= BOOST_COST; }
export function canFix(r) { return r.nitro >= FIX_COST && r.tire < 96; }

export function spendBoost(r) {
  if (!canBoost(r)) return false;
  r.nitro -= BOOST_COST; r.boostT = 2.2; return true;
}
export function spendFix(r) {
  if (!canFix(r)) return false;
  r.nitro -= FIX_COST; r.tire = Math.min(100, r.tire + 55); return true;
}

// Item hit: tire damage + a spin. Damage is what makes FIX tempting.
export function applyItemHit(victim, item) {
  victim.tire = Math.max(0, victim.tire - item.hurt);
  victim.spinT = Math.max(victim.spinT, 0.7);
  return item.hurt;
}
export function rollItem(rng) { return ITEMS[Math.floor(rng() * ITEMS.length)]; }

// ---- balance harness (also ?autotest): policy simulation + ablation ----
// One racer vs a fixed field pace over 3 laps. Policies decide how nitro
// is spent; 'no-choice' is the ablation: nitro auto-boosts, FIX does not
// exist, so item damage is permanent.
export function simulateRace(policy, seed) {
  const rng = makeRng(seed);
  let progress = 0, nitro = 30, tire = 100, t = 0, boosts = 0, fixes = 0;
  const dt = 0.1;
  while (progress < 3 && t < 400) {
    t += dt;
    const bend = 0.5 + 0.5 * Math.sin(progress * 22 + seed);
    if (bend > 0.55) nitro = Math.min(100, nitro + 9 * dt * bend * 2);
    if (rng() < 0.011) tire = Math.max(0, tire - (14 + rng() * 24)); // item hit
    const hurt = 1 - tire / 100;
    if (policy === 'boost-only' && nitro >= BOOST_COST) { nitro -= BOOST_COST; boosts++; progress += 0.011; }
    if (policy === 'fix-first' && tire < 70 && nitro >= FIX_COST) { nitro -= FIX_COST; tire = Math.min(100, tire + 55); fixes++; }
    else if (policy === 'fix-first' && nitro >= 85) { nitro -= BOOST_COST; boosts++; progress += 0.011; }
    if (policy === 'balanced') {
      if (tire < 72 && nitro >= FIX_COST) { nitro -= FIX_COST; tire = Math.min(100, tire + 55); fixes++; }
      else if (nitro >= 70) { nitro -= BOOST_COST; boosts++; progress += 0.011; }
    }
    if (policy === 'no-choice' && nitro >= BOOST_COST) { nitro -= BOOST_COST; boosts++; progress += 0.011; }
    progress += 0.052 * (1 - 0.45 * hurt) * dt;
  }
  return { time: +t.toFixed(1), boosts, fixes, tire: Math.round(tire) };
}

export function runBalanceHarness(seeds = 60) {
  const out = {};
  for (const policy of ['boost-only', 'fix-first', 'balanced', 'no-choice']) {
    let time = 0, boosts = 0, fixes = 0;
    for (let s = 1; s <= seeds; s++) {
      const r = simulateRace(policy, s * 7919);
      time += r.time; boosts += r.boosts; fixes += r.fixes;
    }
    out[policy] = { avgTime: +(time / seeds).toFixed(1),
      avgBoosts: +(boosts / seeds).toFixed(1), avgFixes: +(fixes / seeds).toFixed(1) };
  }
  out.ablationDelta = +(out['no-choice'].avgTime - out['balanced'].avgTime).toFixed(1);
  return out;
}
