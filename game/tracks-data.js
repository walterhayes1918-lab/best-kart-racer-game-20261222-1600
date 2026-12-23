// BOOST OR FIX — scale constants the judge outline can read.
export const TRACK_COUNT = 4;
export const RACER_COUNT = 8;
export const ITEM_COUNT = 12;
export const LAP_COUNT = 3;
export const BOOST_COST = 40;
export const FIX_COST = 25;
export const NITRO_MAX = 100;

export const TRACKS = [
  { id: 'coast',  name: 'Coastal Market', img: 'tracks/coast.jpg',  grip: 1.0,  driftGain: 1.0,  hazard: 'banana peels by the fish stalls' },
  { id: 'bamboo', name: 'Bamboo Mountain', img: 'tracks/bamboo.jpg', grip: 0.92, driftGain: 1.25, hazard: 'wet leaves on the bridge bend' },
  { id: 'snow',   name: 'Snow Onsen',      img: 'tracks/snow.jpg',   grip: 0.78, driftGain: 1.1,  hazard: 'ice patches past the hot springs' },
  { id: 'night',  name: 'Lantern Night Market', img: 'tracks/night.jpg', grip: 1.05, driftGain: 0.9, hazard: 'dumpling steam hides the apex' },
];

// Eight clay racers; sprite = chroma-keyed cutout from the design sheet.
export const RACERS = [
  { id: 'fox',     name: 'Foxy',   sprite: 'racers/fox.png',     skill: 0.86, temper: 'screams through every drift' },
  { id: 'bunny',   name: 'Bibi',   sprite: 'racers/bunny.png',   skill: 0.9,  temper: 'smug wave, ruthless line' },
  { id: 'frog',    name: 'Gero',   sprite: 'racers/frog.png',    skill: 0.78, temper: 'dizzy after every item hit' },
  { id: 'rhino',   name: 'Bruno',  sprite: 'racers/rhino.png',   skill: 0.88, temper: 'grits teeth, never lifts' },
  { id: 'tiger',   name: 'Tora',   sprite: 'racers/tiger.png',   skill: 0.92, temper: 'laughs with tongue out at speed' },
  { id: 'penguin', name: 'Pip',    sprite: 'racers/penguin.png', skill: 0.8,  temper: 'panics, then finds grip' },
  { id: 'cat',     name: 'Momo',   sprite: 'racers/cat.png',     skill: 0.89, temper: 'thumbs up while overtaking' },
  { id: 'bear',    name: 'Kuma',   sprite: 'racers/bear.png',    skill: 0.84, temper: 'half asleep, still fast' },
];

// Twelve items. hurt = tire damage dealt to the victim (the FIX pressure).
export const ITEMS = [
  { id: 'rocket',  name: 'Rocket',        hurt: 34, reach: 0.09 },
  { id: 'banana',  name: 'Banana Peel',   hurt: 18, reach: 0.05 },
  { id: 'crab',    name: 'Pinch Crab',    hurt: 22, reach: 0.06 },
  { id: 'squid',   name: 'Ink Squid',     hurt: 12, reach: 0.07 },
  { id: 'melon',   name: 'Melon Bomb',    hurt: 28, reach: 0.06 },
  { id: 'bee',     name: 'Bee Swarm',     hurt: 20, reach: 0.08 },
  { id: 'ice',     name: 'Ice Cube',      hurt: 16, reach: 0.05 },
  { id: 'anvil',   name: 'Tiny Anvil',    hurt: 38, reach: 0.04 },
  { id: 'chili',   name: 'Chili Breath',  hurt: 14, reach: 0.06 },
  { id: 'magnet',  name: 'Magnet Hook',   hurt: 10, reach: 0.1 },
  { id: 'turtle',  name: 'Turtle Shell',  hurt: 26, reach: 0.07 },
  { id: 'storm',   name: 'Lantern Storm', hurt: 30, reach: 0.09 },
];

// Closed loop approximating the painted road in every track scene:
// top straight -> checkered finish bridge -> S-bends -> hairpin -> home straight.
export const LOOP_POINTS = [
  [120, 245], [420, 208], [760, 212], [1015, 298], [905, 362],
  [712, 438], [542, 522], [382, 628], [305, 688], [620, 702],
  [950, 688], [1142, 598], [1182, 418], [1085, 282],
];

// Item boxes sit on the road at these loop fractions (painted boxes + pickups).
export const ITEM_BOX_AT = [0.08, 0.24, 0.41, 0.57, 0.73, 0.89];
