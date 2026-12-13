// Lantern Shoal game logic: cast, wait, read the bite, fight the fish,
// log the catch, spend the day's worth in the shop, and grade the day.

import { SPECIES, SPOTS, BAITS, SHOP, DAY_CASTS, speciesById } from './data.js';
import { drawScene, rodTip, W, H, PANEL_X, WATER_Y, SHOP_TOP, SHOP_ROW_H } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
let seed = Number(params.get('seed') || 20261213);
function rand() {
seed |= 0; seed = seed + 0x6D2B79F5 | 0;
let z = Math.imul(seed ^ seed >>> 15, 1 | seed);
z = z + Math.imul(z ^ z >>> 7, 61 | z) ^ z;
return ((z ^ z >>> 14) >>> 0) / 4294967296;
}
function pick(list) { return list[Math.floor(rand() * list.length)]; }

const state = {
spot: 1,
clockIdx: 4,
phase: 'idle',
aim: 0,
power: 0,
powerDir: 1,
holding: false,
bobber: { x: 640, y: WATER_Y },
castFrom: { x: 356, y: 264 },
castTo: { x: 640, y: WATER_Y },
castT: 0,
waitT: 0,
biteAt: 3,
nibbleAt: 1,
biteWindow: 0,
candidate: null,
hooked: null,
fightDist: 80,
fightStart: 80,
tension: 0,
tensionCap: 100,
surge: false,
surgeT: 2,
surgePhase: 'calm',
log: [],
coins: 40,
caught: 0,
dayValue: 0,
castsLeft: DAY_CASTS,
castsMade: 0,
baitIdx: 0,
gear: { rod: 0, line: 0, lantern: 0, charm: 0 },
shopOpen: false,
helpOpen: false,
message: 'Hold SPACE or mouse to cast',
subMessage: 'Far water holds older fish. Nibbles lie; wait for the plunge.',
messageT: 6,
catchCard: null,
cardT: 0,
collection: [],
best: null,
grade: '',
swim: [],
particles: [],
muted: false,
};

function say(message, sub, seconds) {
state.message = message;
state.subMessage = sub || '';
state.messageT = seconds || 3.2;
}

function splash(x, y, count, power) {
for (let i = 0; i < count; i++) {
state.particles.push({
x: x + (rand() - 0.5) * 26,
y: y,
vx: (rand() - 0.5) * 130 * (power || 1),
vy: -60 - rand() * 150 * (power || 1),
r: 1.6 + rand() * 2.8,
life: 0.9,
});
}
}

function spawnSwim() {
state.swim = [];
const pool = SPECIES.filter((s) => s.spots.includes(state.spot));
for (let i = 0; i < 7; i++) {
const sp = pick(pool.length ? pool : SPECIES);
state.swim.push({
sp,
x: 380 + rand() * 520,
y: WATER_Y + 52 + sp.depth * 170 + (rand() - 0.5) * 34,
dir: rand() < 0.5 ? -1 : 1,
speed: 14 + rand() * 26,
scale: 0.62 + rand() * 0.4,
alpha: 0.5 + rand() * 0.4,
phase: rand() * 9,
});
}
}

function chooseSpecies(castX) {
const zoneDepth = castX < 560 ? 0.3 : castX < 730 ? 0.55 : 0.82;
const bait = BAITS[state.baitIdx];
let total = 0;
const weights = SPECIES.map((sp) => {
let w = sp.spots.includes(state.spot) ? 3.2 : 0.22;
w *= Math.max(0.12, 1.25 - Math.abs(sp.depth - zoneDepth) * 1.5);
w *= Math.exp(-sp.rarity * Math.max(0.25, 1.55 - bait.rare - state.gear.lantern * 0.2));
if (sp.id === 'moonfish') w *= state.clockIdx >= 5 || state.spot === 2 ? 2.4 : 0.15;
if (sp.id === 'whale') w *= castX > 720 ? 0.5 : 0.05;
if (sp.id === 'trout' || sp.id === 'koi') w *= state.spot === 1 ? 1.5 : 0.6;
total += w;
return w;
});
let roll = rand() * total;
for (let i = 0; i < SPECIES.length; i++) {
roll -= weights[i];
if (roll <= 0) return SPECIES[i];
}
return SPECIES[0];
}

function startCharge() {
if (state.phase !== 'idle' || state.shopOpen || state.helpOpen) return;
state.phase = 'charging';
state.power = 0.04;
state.powerDir = 1;
say('', '');
}

function releaseCast() {
if (state.phase !== 'charging') return;
const bait = BAITS[state.baitIdx];
if (bait.price > 0) {
if (state.coins >= bait.price) {
state.coins -= bait.price;
} else {
state.baitIdx = 0;
say('No coins for ' + bait.name, 'Toast crumbs it is. Sell the day by catching more.', 3);
}
}
const tip = rodTip(state);
state.castFrom = { x: tip.x, y: tip.y };
const targetX = Math.max(430, Math.min(905, 438 + state.power * 452 + state.aim * 34));
state.castTo = { x: targetX, y: WATER_Y + 2 };
state.castT = 0;
state.phase = 'casting';
state.castsLeft -= 1;
state.castsMade += 1;
state.clockIdx = Math.min(7, 4 + Math.floor(state.castsMade / 4) + (state.spot === 2 ? 2 : 0));
sfx.cast();
}

function landCast() {
state.bobber = { x: state.castTo.x, y: WATER_Y + 2 };
state.phase = 'waiting';
state.waitT = 0;
const bait = BAITS[state.baitIdx];
state.biteAt = (2.1 + rand() * 3.1) / bait.bite;
state.nibbleAt = 0.7 + rand() * 1.1;
const sp = chooseSpecies(state.bobber.x);
state.candidate = {
sp,
x: state.bobber.x + (rand() < 0.5 ? -190 : 190),
y: WATER_Y + 46 + sp.depth * 150,
dir: 1,
};
splash(state.bobber.x, WATER_Y, 16, 0.8);
sfx.splash();
say('Wait for the plunge...', 'Small dips are nibbles. The real bite takes the bobber under.', 2.6);
}

function strike() {
if (state.phase === 'bite') {
const sp = state.candidate.sp;
state.hooked = { sp, x: state.bobber.x, y: WATER_Y + 58 + sp.depth * 110 };
state.phase = 'fighting';
state.fightDist = 52 + state.power * 46;
state.fightStart = state.fightDist;
state.tension = 24;
state.tensionCap = 100 + state.gear.line * 24;
state.surge = false;
state.surgePhase = 'calm';
state.surgeT = 1.5 + rand() * 1.2;
splash(state.bobber.x, WATER_Y, 26, 1.2);
sfx.hook();
say('Hooked! ' + sp.name + '!', 'Hold to reel. Let go the moment it surges.', 2.8);
} else if (state.phase === 'waiting') {
splash(state.bobber.x, WATER_Y, 12, 0.7);
sfx.escape();
endCast('Too soon - you scared it off', 'That was only a nibble. Wait for the bobber to plunge.');
}
}

function endCast(message, sub) {
state.candidate = null;
state.hooked = null;
state.power = 0;
if (state.castsLeft <= 0) {
finishDay();
} else {
state.phase = 'idle';
say(message, sub, 3.4);
}
}

function finishDay() {
state.phase = 'dayover';
const score = state.dayValue + state.collection.length * 45 + state.caught * 12;
state.grade = score >= 950 ? 'S - Lantern Legend' : score >= 720 ? 'A - Shoal Keeper' : score >= 480 ? 'B - Fine Angler' : score >= 260 ? 'C - Pier Regular' : 'D - The fish thank you';
say('', '');
}

function landFish() {
const sp = state.hooked.sp;
const kgNorm = Math.pow(rand(), 1.6);
const kg = sp.kg[0] + kgNorm * (sp.kg[1] - sp.kg[0]);
const value = Math.max(2, Math.round(sp.value * (0.72 + kgNorm * 0.95) * (1 + state.gear.charm * 0.25)));
const entry = { sp, kg, value };
const isNew = !state.collection.includes(sp.id);
if (isNew) state.collection.push(sp.id);
state.log.push(entry);
state.caught += 1;
state.dayValue += value;
state.coins += value;
if (!state.best || value > state.best.value) state.best = entry;
state.catchCard = { sp, kg, value, isNew };
state.cardT = 3.0;
state.phase = 'caught';
state.hooked = null;
state.candidate = null;
state.power = 0;
splash(372, WATER_Y, 34, 1.3);
sfx.catchFish(sp.rarity);
setTimeout(() => sfx.coin(), 420);
say('', '');
}

function updateFight(dt) {
const sp = state.hooked.sp;
// surge cycle: calm, telegraph shake, surge
state.surgeT -= dt;
if (state.surgeT <= 0) {
if (state.surgePhase === 'calm') {
state.surgePhase = 'warn';
state.surgeT = 0.48;
} else if (state.surgePhase === 'warn') {
state.surgePhase = 'surge';
state.surge = true;
state.surgeT = 0.95 + rand() * 0.65;
sfx.surge();
splash(state.hooked.x, WATER_Y, 18, 1.1);
} else {
state.surgePhase = 'calm';
state.surge = false;
state.surgeT = 1.5 + rand() * 1.5;
}
}
const reeling = state.holding;
if (reeling) {
state.tension += (state.surge ? 62 : 27) * (0.75 + sp.fight * 0.45) * dt;
state.fightDist -= (state.surge ? 2.5 : 12.5 + state.gear.rod * 3.2) * dt;
} else {
state.tension -= 38 * dt;
state.fightDist += (state.surge ? 7.5 : 4.2) * dt;
}
state.tension = Math.max(0, state.tension);
if (state.tension >= state.tensionCap) {
sfx.snap();
endCast('The line snapped!', 'Ease off during a surge, or buy silk line in the shop (B).');
return;
}
if (state.fightDist > state.fightStart + 26) {
sfx.escape();
endCast('It shook the hook', 'Keep some pressure on - slack line lets it rest and run.');
return;
}
if (state.fightDist <= 0) {
landFish();
return;
}
const frac = Math.min(1, state.fightDist / 100);
state.hooked.x = 378 + frac * (state.castTo.x - 378);
const jump = state.fightDist < 26 ? Math.abs(Math.sin(performance.now() / 190)) * 46 : 0;
state.hooked.y = WATER_Y + 42 + sp.depth * 118 - jump + Math.sin(performance.now() / 260) * 7;
state.bobber = { x: state.hooked.x + 34 * sp.size, y: state.hooked.y - 8 };
if (rand() < dt * 7) splash(state.hooked.x, WATER_Y, 3, 0.55);
}

function update(dt, t) {
for (const p of state.particles) {
p.x += p.vx * dt;
p.y += p.vy * dt;
p.vy += 520 * dt;
p.life -= dt * 1.15;
}
state.particles = state.particles.filter((p) => p.life > 0 && p.y < WATER_Y + 30);
for (const f of state.swim) {
f.x += f.dir * f.speed * dt;
f.y += Math.sin(t * 1.6 + f.phase) * 6 * dt;
if (f.x > 925) f.dir = -1;
if (f.x < 372) f.dir = 1;
}
if (shotMode) return;
if (state.messageT > 0) {
state.messageT -= dt;
if (state.messageT <= 0) { state.message = ''; state.subMessage = ''; }
}
if (state.phase === 'charging') {
state.power += state.powerDir * dt * 0.85;
if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
if (state.power <= 0.02 && state.powerDir < 0) { state.power = 0.02; state.powerDir = 1; }
} else if (state.phase === 'casting') {
state.castT += dt / 0.72;
const k = Math.min(1, state.castT);
state.bobber.x = state.castFrom.x + (state.castTo.x - state.castFrom.x) * k;
state.bobber.y = state.castFrom.y + (state.castTo.y - state.castFrom.y) * k - Math.sin(k * Math.PI) * 150;
if (k >= 1) landCast();
} else if (state.phase === 'waiting') {
state.waitT += dt;
const c = state.candidate;
if (c) {
const targetX = state.bobber.x + Math.sin(t * 1.3) * 44;
c.dir = targetX >= c.x ? 1 : -1;
c.x += Math.sign(targetX - c.x) * Math.min(Math.abs(targetX - c.x), 62 * dt);
c.y += ((WATER_Y + 44 + c.sp.depth * 140) - c.y) * dt * 1.6;
}
if (state.waitT >= state.nibbleAt && state.waitT < state.biteAt) {
state.nibbleAt = state.waitT + 0.65 + rand() * 0.9;
state.bobber.y = WATER_Y + 7;
sfx.nibble();
splash(state.bobber.x, WATER_Y, 4, 0.4);
setTimeout(() => { if (state.phase === 'waiting') state.bobber.y = WATER_Y + 2; }, 190);
}
if (state.waitT >= state.biteAt) {
state.phase = 'bite';
state.biteWindow = 0.88 + state.gear.rod * 0.2;
state.bobber.y = WATER_Y + 17;
splash(state.bobber.x, WATER_Y, 20, 1.05);
sfx.bite();
say('NOW! Strike!', '', 1.1);
}
} else if (state.phase === 'bite') {
state.biteWindow -= dt;
state.bobber.y = WATER_Y + 17 + Math.sin(t * 22) * 3;
if (state.biteWindow <= 0) {
sfx.escape();
endCast('It spat the hook', 'Strike the instant the bobber plunges. A bamboo rod widens the window.');
}
} else if (state.phase === 'fighting') {
updateFight(dt);
} else if (state.phase === 'caught') {
state.cardT -= dt;
if (state.cardT <= 0) {
state.catchCard = null;
if (state.castsLeft <= 0) finishDay();
else {
state.phase = 'idle';
say('Cast again, or press B for the shop', state.castsLeft + ' casts left today. Spots: keys 1, 2, 3.', 3);
}
}
}
}

function buyBait(index) {
state.baitIdx = index;
sfx.buy();
say(BAITS[index].name + ' on the hook', BAITS[index].price ? 'Paid per cast from your purse.' : 'Free and cheerful.', 2.2);
}

function buyGear(index) {
const item = SHOP[index];
if (state.gear[item.id] >= item.max) {
say(item.name + ' is maxed', 'The shoal approves of your gear.', 2);
return;
}
if (state.coins < item.price) {
say('Not enough coins for ' + item.name, 'Catch more fish; the log shows what the day was worth.', 2.4);
return;
}
state.coins -= item.price;
state.gear[item.id] += 1;
sfx.buy();
say(item.name + ' bought', item.note + '.', 2.4);
}

function press() {
if (state.helpOpen) { state.helpOpen = false; return; }
if (state.phase === 'idle') startCharge();
else if (state.phase === 'waiting' || state.phase === 'bite') strike();
else if (state.phase === 'caught') state.cardT = Math.min(state.cardT, 0.05);
}

function release() {
if (state.phase === 'charging') releaseCast();
}

window.addEventListener('keydown', (e) => {
if (e.code === 'Space') {
e.preventDefault();
if (!e.repeat) { state.holding = true; press(); }
return;
}
if (e.repeat) return;
const key = e.key.toLowerCase();
if (key === 'arrowup') state.aim = Math.max(-1, state.aim - 0.18);
else if (key === 'arrowdown') state.aim = Math.min(1, state.aim + 0.18);
else if (key === 'b' && state.phase !== 'fighting' && state.phase !== 'casting') state.shopOpen = !state.shopOpen;
else if (key === 'h') state.helpOpen = !state.helpOpen;
else if (key === 'm') { state.muted = !isMuted(); setMuted(state.muted); }
else if (key === 'r' && state.phase === 'dayover') newDay();
else if (['1', '2', '3'].includes(key) && state.phase === 'idle') {
state.spot = Number(key) - 1;
state.clockIdx = state.spot === 2 ? Math.max(state.clockIdx, 6) : state.clockIdx;
spawnSwim();
say(SPOTS[state.spot].name, SPOTS[state.spot].tag + '.', 2.6);
} else if (state.shopOpen && ['4', '5', '6'].includes(key)) buyBait(Number(key) - 4);
else if (state.shopOpen && ['7', '8', '9', '0'].includes(key)) buyGear(key === '0' ? 3 : Number(key) - 7);
});
window.addEventListener('keyup', (e) => {
if (e.code === 'Space') {
state.holding = false;
release();
}
});

function canvasPos(e) {
const rect = canvas.getBoundingClientRect();
return {
x: (e.clientX - rect.left) * W / rect.width,
y: (e.clientY - rect.top) * H / rect.height,
};
}
canvas.addEventListener('mousemove', (e) => {
const p = canvasPos(e);
if (p.x < PANEL_X) state.aim = Math.max(-1, Math.min(1, (p.y - 330) / 230));
});
canvas.addEventListener('mousedown', (e) => {
const p = canvasPos(e);
if (state.shopOpen && p.x > PANEL_X) {
const row = Math.floor((p.y - (SHOP_TOP - 17)) / SHOP_ROW_H);
if (row >= 0 && row < 3) buyBait(row);
else if (row >= 3 && row < 7) buyGear(row - 3);
return;
}
if (p.x > PANEL_X && p.y > 268 && p.y < 298 && state.phase === 'idle') {
const idx = Math.floor((p.x - PANEL_X - 22) / 102);
if (idx >= 0 && idx < 3) {
state.spot = idx;
spawnSwim();
say(SPOTS[idx].name, SPOTS[idx].tag + '.', 2.6);
}
return;
}
state.holding = true;
press();
});
window.addEventListener('mouseup', () => {
if (state.holding) {
state.holding = false;
release();
}
});

function newDay() {
state.log = [];
state.caught = 0;
state.dayValue = 0;
state.castsLeft = DAY_CASTS;
state.castsMade = 0;
state.clockIdx = 0;
state.best = null;
state.catchCard = null;
state.phase = 'idle';
spawnSwim();
say('A new day on the Shoal', 'Gear, purse and collection carry over. Reach 650 coins of catch.', 3.6);
}

function seedLog(ids) {
state.log = ids.map((id, i) => {
const sp = speciesById(id);
const kg = sp.kg[0] + (0.35 + i * 0.13) * (sp.kg[1] - sp.kg[0]);
const value = Math.round(sp.value * (0.9 + i * 0.12));
return { sp, kg, value };
});
state.caught = state.log.length;
state.dayValue = state.log.reduce((sum, e) => sum + e.value, 0);
state.collection = [...new Set(ids)];
state.best = state.log.reduce((a, b) => (b.value > a.value ? b : a), state.log[0]);
}

function poseShot(name) {
spawnSwim();
if (name === 'cover') {
state.spot = 1; state.clockIdx = 5; spawnSwim();
seedLog(['perch', 'dace', 'carp', 'koi', 'trout']);
state.coins = 186; state.castsLeft = 11;
const sp = speciesById('bass');
state.phase = 'fighting';
state.hooked = { sp, x: 648, y: WATER_Y + 96 };
state.bobber = { x: 692, y: WATER_Y + 88 };
state.castTo = { x: 812, y: WATER_Y };
state.fightDist = 46; state.tension = 58; state.tensionCap = 100;
say('Hooked! Dusk Bass!', 'Hold to reel. Let go the moment it surges.', 99);
} else if (name === 'bite') {
state.spot = 0; state.clockIdx = 2; spawnSwim();
seedLog(['minnow', 'perch', 'carp']);
state.coins = 92; state.castsLeft = 14;
state.phase = 'bite';
state.bobber = { x: 716, y: WATER_Y + 17 };
state.candidate = { sp: speciesById('carp'), x: 668, y: WATER_Y + 92, dir: 1 };
state.swim.push({ sp: state.candidate.sp, x: 668, y: WATER_Y + 92, dir: 1, speed: 0, scale: 1.15, alpha: 1, phase: 1 });
say('NOW! Strike!', 'The bobber plunged - this one is real.', 99);
} else if (name === 'shop') {
state.spot = 1; state.clockIdx = 5; spawnSwim();
seedLog(['dace', 'trout', 'koi', 'bass']);
state.coins = 264; state.castsLeft = 9;
state.baitIdx = 1;
state.gear = { rod: 1, line: 1, lantern: 1, charm: 0 };
state.shopOpen = true;
say('The day so far: ' + state.dayValue + ' coins', 'Spend it on gear, or save for tomorrow.', 99);
} else if (name === 'night') {
state.spot = 2; state.clockIdx = 7; spawnSwim();
seedLog(['catfish', 'eel', 'bass', 'moonfish']);
state.coins = 388; state.castsLeft = 6;
const sp = speciesById('moonfish');
const entry = state.log[state.log.length - 1];
state.phase = 'caught';
state.catchCard = { sp, kg: entry.kg, value: entry.value, isNew: true };
say('', '');
}
}

spawnSwim();
if (shotMode) poseShot(shotMode);

let last = performance.now();
function frame(now) {
const dt = Math.min(0.05, (now - last) / 1000);
last = now;
update(dt, now / 1000);
drawScene(ctx, state, now / 1000);
requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__shoal = { state, press, release, strike };
