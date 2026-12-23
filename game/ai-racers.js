// AI rivals: pace by skill, drift on bends, spend nitro by temperament,
// fire items at whoever is just ahead. They obey the same BOOST/FIX wallet.
import { bendAt } from './kart-physics.js';
import { canBoost, canFix, spendBoost, spendFix, applyItemHit, rollItem } from './nitro-choice.js';

export function aiInput(r, racers, rng, dt) {
  const bend = bendAt(r.progress);
  const ahead = racers.filter(o => o !== r && o.progress > r.progress)
    .sort((a, b) => a.progress - b.progress)[0];
  const gap = ahead ? ahead.progress - r.progress : 9;

  // Rubber-band gently so the pack stays in frame and items keep mattering.
  const leader = Math.max(...racers.map(o => o.progress));
  const pace = r.def.skill + 0.1 + Math.max(-0.05, Math.min(0.09, (leader - r.progress) * 0.35));

  // The same choice the player faces, decided by tire state and gap.
  if (canFix(r) && r.tire < 58) spendFix(r);
  else if (canBoost(r) && gap < 0.05 && r.tire > 55 && rng() < dt * 0.8) spendBoost(r);

  if (r.item && ahead && gap < r.item.reach && rng() < dt * 1.4) {
    applyItemHit(ahead, r.item);
    r.lastHit = { victim: ahead, item: r.item, at: performance.now() };
    r.item = null;
  }
  if (!r.item && rng() < dt * 0.05) r.item = rollItem(rng); // box pickup cadence

  return {
    throttle: true,
    steer: Math.sin(r.progress * 40 + r.index * 2.1) * 0.55,
    drift: bend > 0.02,
    pace,
  };
}
