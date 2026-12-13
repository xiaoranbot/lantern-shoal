// All drawing for Lantern Shoal: sky, pier, fisher, cutaway water, fish,
// line and bobber, HUD meters, catch card, and the log / shop panel.

import { SPOTS, SPECIES, RARITY, BAITS, SHOP, CLOCK, DAY_GOAL_VALUE } from './data.js';

export const W = 1280;
export const H = 720;
export const PANEL_X = 940;
export const WATER_Y = 428;
export const DECK_Y = 402;
export const FISHER_X = 238;

export function rodTip(state) {
const bend = state.phase === 'fighting' ? Math.min(46, state.tension * 0.42) : state.power * 26;
const lift = state.phase === 'charging' ? -state.power * 34 : 0;
return { x: FISHER_X + 118 + state.aim * 26, y: DECK_Y - 138 + lift + bend * 0.35, bend };
}

function rr(ctx, x, y, w, h, r) {
ctx.beginPath();
ctx.moveTo(x + r, y);
ctx.arcTo(x + w, y, x + w, y + h, r);
ctx.arcTo(x + w, y + h, x, y + h, r);
ctx.arcTo(x, y + h, x, y, r);
ctx.arcTo(x, y, x + w, y, r);
ctx.closePath();
}

function text(ctx, str, x, y, size, color, align, weight) {
ctx.font = (weight || 600) + ' ' + size + 'px Georgia, "Times New Roman", serif';
ctx.fillStyle = color;
ctx.textAlign = align || 'left';
ctx.textBaseline = 'middle';
ctx.fillText(str, x, y);
}

export function drawFish(ctx, sp, x, y, len, dir, wag, alpha) {
ctx.save();
ctx.translate(x, y);
ctx.scale(dir, 1);
ctx.globalAlpha = alpha == null ? 1 : alpha;
const h = len * 0.42;
const tailSwing = Math.sin(wag) * len * 0.12;
// tail
ctx.fillStyle = sp.fin;
ctx.beginPath();
ctx.moveTo(-len * 0.42, 0);
ctx.lineTo(-len * 0.72, -h * 0.62 + tailSwing);
ctx.lineTo(-len * 0.66, 0);
ctx.lineTo(-len * 0.72, h * 0.62 + tailSwing);
ctx.closePath();
ctx.fill();
// body
const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
grad.addColorStop(0, sp.body);
grad.addColorStop(0.62, sp.body);
grad.addColorStop(1, sp.belly);
ctx.fillStyle = grad;
ctx.beginPath();
ctx.moveTo(-len * 0.48, 0);
ctx.quadraticCurveTo(-len * 0.1, -h * 0.62, len * 0.34, -h * 0.34);
ctx.quadraticCurveTo(len * 0.56, 0, len * 0.34, h * 0.34);
ctx.quadraticCurveTo(-len * 0.1, h * 0.62, -len * 0.48, 0);
ctx.fill();
// dorsal fin
ctx.fillStyle = sp.fin;
ctx.beginPath();
ctx.moveTo(-len * 0.12, -h * 0.44);
ctx.quadraticCurveTo(len * 0.08, -h * 0.86, len * 0.24, -h * 0.4);
ctx.quadraticCurveTo(len * 0.02, -h * 0.3, -len * 0.12, -h * 0.44);
ctx.fill();
// patterns, clipped to the body
ctx.save();
ctx.clip();
ctx.globalAlpha *= 0.55;
if (sp.pattern === 'bars' || sp.pattern === 'stripe') {
ctx.fillStyle = sp.fin;
for (let i = 0; i < 4; i++) ctx.fillRect(-len * 0.3 + i * len * 0.17, -h / 2, len * 0.07, h);
} else if (sp.pattern === 'spots') {
ctx.fillStyle = '#ffffff';
for (let i = 0; i < 9; i++) {
const px = -len * 0.35 + (i % 5) * len * 0.16;
const py = -h * 0.25 + Math.floor(i / 5) * h * 0.42;
ctx.beginPath(); ctx.arc(px, py, len * 0.045, 0, 7); ctx.fill();
}
} else if (sp.pattern === 'scales') {
ctx.strokeStyle = sp.fin;
ctx.lineWidth = 1.6;
for (let rI = 0; rI < 3; rI++) for (let cI = 0; cI < 5; cI++) {
ctx.beginPath();
ctx.arc(-len * 0.32 + cI * len * 0.15, -h * 0.24 + rI * h * 0.24, len * 0.08, 0.2, 2.9);
ctx.stroke();
}
} else if (sp.pattern === 'patch') {
ctx.fillStyle = sp.fin;
ctx.beginPath(); ctx.ellipse(-len * 0.12, -h * 0.12, len * 0.2, h * 0.3, 0.4, 0, 7); ctx.fill();
ctx.beginPath(); ctx.ellipse(len * 0.26, h * 0.16, len * 0.13, h * 0.22, -0.3, 0, 7); ctx.fill();
}
ctx.restore();
// pectoral fin and eye
ctx.fillStyle = sp.fin;
ctx.beginPath();
ctx.ellipse(len * 0.12, h * 0.18, len * 0.13, h * 0.16, 0.7 + Math.sin(wag * 1.3) * 0.25, 0, 7);
ctx.fill();
ctx.fillStyle = '#14213d';
ctx.beginPath(); ctx.arc(len * 0.38, -h * 0.1, Math.max(2.2, len * 0.035), 0, 7); ctx.fill();
ctx.fillStyle = '#ffffff';
ctx.beginPath(); ctx.arc(len * 0.395, -h * 0.14, Math.max(0.9, len * 0.013), 0, 7); ctx.fill();
ctx.restore();
}

function drawSky(ctx, state, t) {
const spot = SPOTS[state.spot];
const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
grad.addColorStop(0, spot.sky[2]);
grad.addColorStop(0.55, spot.sky[1]);
grad.addColorStop(1, spot.sky[0]);
ctx.fillStyle = grad;
ctx.fillRect(0, 0, PANEL_X, WATER_Y + 2);
if (state.spot === 2) {
ctx.fillStyle = '#ffffff';
for (let i = 0; i < 90; i++) {
const sx = (i * 137.5) % PANEL_X;
const sy = (i * 61.3) % 300;
ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 0.7 + i));
ctx.fillRect(sx, sy, 2, 2);
}
ctx.globalAlpha = 1;
}
// sun or moon with a halo
const orbX = state.spot === 2 ? 742 : 688;
const orbY = state.spot === 0 ? 150 : state.spot === 1 ? 252 : 118;
const halo = ctx.createRadialGradient(orbX, orbY, 8, orbX, orbY, 150);
halo.addColorStop(0, state.spot === 2 ? 'rgba(230,225,255,0.85)' : 'rgba(255,214,140,0.9)');
halo.addColorStop(1, 'rgba(255,214,140,0)');
ctx.fillStyle = halo;
ctx.fillRect(orbX - 160, orbY - 160, 320, 320);
ctx.fillStyle = state.spot === 2 ? '#f4f1de' : '#ffd98e';
ctx.beginPath(); ctx.arc(orbX, orbY, state.spot === 2 ? 34 : 44, 0, 7); ctx.fill();
if (state.spot === 2) {
ctx.fillStyle = 'rgba(180,175,210,0.5)';
ctx.beginPath(); ctx.arc(orbX - 12, orbY - 6, 7, 0, 7); ctx.fill();
ctx.beginPath(); ctx.arc(orbX + 10, orbY + 14, 5, 0, 7); ctx.fill();
}
// clouds
ctx.fillStyle = state.spot === 2 ? 'rgba(70,75,120,0.55)' : 'rgba(255,240,220,0.75)';
for (let i = 0; i < 5; i++) {
const cx = ((i * 230 + t * (4 + i)) % (PANEL_X + 240)) - 120;
const cy = 58 + i * 34;
ctx.beginPath();
ctx.ellipse(cx, cy, 74, 17, 0, 0, 7);
ctx.ellipse(cx + 44, cy + 5, 52, 13, 0, 0, 7);
ctx.ellipse(cx - 48, cy + 6, 46, 12, 0, 0, 7);
ctx.fill();
}
// hills, two layers
for (const layer of [0, 1]) {
ctx.fillStyle = layer === 0 ? spot.hillFar : spot.hill;
ctx.globalAlpha = layer === 0 ? 0.65 : 0.92;
ctx.beginPath();
ctx.moveTo(0, WATER_Y);
for (let x = 0; x <= PANEL_X; x += 47) {
const y = WATER_Y - (layer === 0 ? 118 : 66) - Math.sin(x * 0.006 + layer * 2.4 + state.spot) * 34 - Math.sin(x * 0.017 + layer) * 12;
ctx.lineTo(x, y);
}
ctx.lineTo(PANEL_X, WATER_Y);
ctx.closePath();
ctx.fill();
}
ctx.globalAlpha = 1;
// birds
ctx.strokeStyle = state.spot === 2 ? 'rgba(200,205,240,0.7)' : 'rgba(60,50,80,0.75)';
ctx.lineWidth = 2.4;
for (let i = 0; i < 4; i++) {
const bx = 470 + i * 86 + Math.sin(t * 0.4 + i * 2) * 16;
const by = 96 + i * 22 + Math.cos(t * 0.9 + i) * 5;
const flap = Math.sin(t * 6 + i * 1.7) * 5;
ctx.beginPath();
ctx.moveTo(bx - 13, by + flap);
ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
ctx.stroke();
}
}

function drawWater(ctx, state, t) {
const spot = SPOTS[state.spot];
const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
grad.addColorStop(0, spot.water[0]);
grad.addColorStop(0.4, spot.water[1]);
grad.addColorStop(1, spot.water[2]);
ctx.fillStyle = grad;
ctx.fillRect(0, WATER_Y, PANEL_X, H - WATER_Y);
// sun / moon glitter path
ctx.fillStyle = state.spot === 2 ? 'rgba(220,225,255,0.2)' : 'rgba(255,205,120,0.24)';
for (let i = 0; i < 22; i++) {
const gy = WATER_Y + 10 + i * 12;
const gw = 18 + i * 3.4 + Math.sin(t * 2.2 + i * 1.9) * 22;
const gx = (state.spot === 2 ? 742 : 688) + Math.sin(i * 2.7 + t * 0.8) * 26;
ctx.fillRect(gx - gw / 2, gy, gw, 3);
}
// light rays under the surface
ctx.fillStyle = 'rgba(255,255,235,0.07)';
for (let i = 0; i < 5; i++) {
const rx = 360 + i * 130 + Math.sin(t * 0.3 + i) * 12;
ctx.beginPath();
ctx.moveTo(rx, WATER_Y);
ctx.lineTo(rx + 42, WATER_Y);
ctx.lineTo(rx + 120, H);
ctx.lineTo(rx + 30, H);
ctx.closePath();
ctx.fill();
}
// lake bed, rocks and weed
ctx.fillStyle = 'rgba(8,30,40,0.55)';
ctx.beginPath();
ctx.moveTo(0, H);
for (let x = 0; x <= PANEL_X; x += 59) ctx.lineTo(x, H - 26 - Math.sin(x * 0.011 + 2) * 13);
ctx.lineTo(PANEL_X, H);
ctx.closePath();
ctx.fill();
for (let i = 0; i < 9; i++) {
const rx = 70 + i * 103;
ctx.fillStyle = 'rgba(20,48,58,0.8)';
ctx.beginPath(); ctx.ellipse(rx, H - 30 - (i % 3) * 7, 34, 15, 0, 0, 7); ctx.fill();
ctx.strokeStyle = state.spot === 0 ? 'rgba(90,180,120,0.75)' : 'rgba(70,150,140,0.7)';
ctx.lineWidth = 4;
for (let b = 0; b < 4; b++) {
ctx.beginPath();
ctx.moveTo(rx - 16 + b * 10, H - 34);
ctx.quadraticCurveTo(rx - 22 + b * 11 + Math.sin(t * 1.4 + i + b) * 7, H - 84, rx - 14 + b * 10 + Math.sin(t * 1.1 + b * 2) * 11, H - 122 - (b % 2) * 22);
ctx.stroke();
}
}
// bubbles
ctx.strokeStyle = 'rgba(220,245,255,0.55)';
ctx.lineWidth = 1.4;
for (let i = 0; i < 18; i++) {
const bx = 330 + ((i * 173) % 560);
const by = H - 20 - ((t * (14 + i % 5 * 4) + i * 47) % 240);
ctx.beginPath(); ctx.arc(bx + Math.sin(t * 2 + i) * 4, by, 2 + (i % 3), 0, 7); ctx.stroke();
}
// surface waves
ctx.strokeStyle = 'rgba(255,255,255,0.65)';
ctx.lineWidth = 2.4;
ctx.beginPath();
for (let x = 0; x <= PANEL_X; x += 14) {
const y = WATER_Y + Math.sin(x * 0.045 + t * 2.4) * 2.6;
if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
}
ctx.stroke();
ctx.strokeStyle = 'rgba(255,255,255,0.28)';
for (const off of [13, 27]) {
ctx.beginPath();
for (let x = 0; x <= PANEL_X; x += 18) {
const y = WATER_Y + off + Math.sin(x * 0.03 + t * 1.7 + off) * 2;
if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
}
ctx.stroke();
}
}

function drawPier(ctx, state, t) {
const spot = SPOTS[state.spot];
// posts into the water
ctx.fillStyle = '#4a3220';
for (const px of [36, 150, 264, 318]) ctx.fillRect(px, DECK_Y, 15, 128);
// deck planks
ctx.fillStyle = spot.deck;
ctx.fillRect(0, DECK_Y, 348, 17);
ctx.fillStyle = 'rgba(0,0,0,0.22)';
for (let x = 12; x < 348; x += 42) ctx.fillRect(x, DECK_Y, 3, 17);
ctx.fillStyle = 'rgba(255,220,170,0.35)';
ctx.fillRect(0, DECK_Y, 348, 3);
// lantern posts
for (const lx of [52, 322]) {
ctx.fillStyle = '#3a2818';
ctx.fillRect(lx, DECK_Y - 118, 7, 118);
const glow = ctx.createRadialGradient(lx + 3, DECK_Y - 128, 2, lx + 3, DECK_Y - 128, 58 + state.gear.lantern * 22);
glow.addColorStop(0, 'rgba(255,205,100,0.95)');
glow.addColorStop(1, 'rgba(255,205,100,0)');
ctx.fillStyle = glow;
ctx.fillRect(lx - 70, DECK_Y - 200, 146, 146);
ctx.fillStyle = '#2b1d10';
rr(ctx, lx - 9, DECK_Y - 146, 25, 34, 5); ctx.fill();
ctx.fillStyle = '#ffd98e';
rr(ctx, lx - 5, DECK_Y - 141, 17, 24, 4); ctx.fill();
ctx.fillStyle = '#fff3cf';
ctx.beginPath(); ctx.ellipse(lx + 3, DECK_Y - 129 + Math.sin(t * 7 + lx) * 1.2, 4.5, 8, 0, 0, 7); ctx.fill();
}
// crate, bucket of the day, coiled rope
ctx.fillStyle = '#7a5230';
ctx.fillRect(96, DECK_Y - 42, 52, 42);
ctx.strokeStyle = 'rgba(0,0,0,0.35)';
ctx.lineWidth = 3;
ctx.strokeRect(96, DECK_Y - 42, 52, 42);
ctx.beginPath(); ctx.moveTo(96, DECK_Y - 42); ctx.lineTo(148, DECK_Y); ctx.stroke();
ctx.fillStyle = '#5b7a8c';
ctx.beginPath();
ctx.moveTo(286, DECK_Y - 34); ctx.lineTo(326, DECK_Y - 34); ctx.lineTo(320, DECK_Y); ctx.lineTo(292, DECK_Y);
ctx.closePath(); ctx.fill();
if (state.caught > 0) {
const last = state.log[state.log.length - 1];
if (last) drawFish(ctx, last.sp, 306, DECK_Y - 38, 44, 1, t * 9, 1);
}
ctx.strokeStyle = '#c9a86a';
ctx.lineWidth = 4;
ctx.beginPath(); ctx.ellipse(196, DECK_Y - 5, 24, 7, 0, 0, 7); ctx.stroke();
ctx.beginPath(); ctx.ellipse(196, DECK_Y - 10, 17, 5, 0, 0, 7); ctx.stroke();
// reeds at the pier foot
ctx.strokeStyle = state.spot === 0 ? '#4c7a45' : '#3a5f4a';
ctx.lineWidth = 4;
for (let i = 0; i < 12; i++) {
const rx = 356 + i * 13;
ctx.beginPath();
ctx.moveTo(rx, WATER_Y + 26);
ctx.quadraticCurveTo(rx + Math.sin(t * 1.3 + i) * 6, WATER_Y - 34, rx + 8 + Math.sin(t + i * 2) * 8, WATER_Y - 66 - (i % 4) * 13);
ctx.stroke();
}
}

function drawFisher(ctx, state, t) {
const x = FISHER_X;
const y = DECK_Y;
const lean = state.phase === 'fighting' ? -0.1 - state.tension * 0.0012 : state.power * 0.12;
ctx.save();
ctx.translate(x, y);
ctx.rotate(lean);
// legs and boots
ctx.fillStyle = '#31435c';
ctx.fillRect(-13, -58, 11, 54);
ctx.fillRect(4, -58, 11, 54);
ctx.fillStyle = '#24303f';
ctx.fillRect(-16, -8, 17, 8);
ctx.fillRect(3, -8, 17, 8);
// coat
ctx.fillStyle = '#c75146';
ctx.beginPath();
ctx.moveTo(-19, -58);
ctx.quadraticCurveTo(-23, -112, -8, -124);
ctx.lineTo(14, -124);
ctx.quadraticCurveTo(25, -104, 20, -56);
ctx.closePath();
ctx.fill();
ctx.fillStyle = '#a63d34';
ctx.fillRect(-2, -124, 5, 66);
ctx.fillStyle = '#ffd98e';
for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, -112 + i * 17, 2.6, 0, 7); ctx.fill(); }
// scarf
ctx.fillStyle = '#f2c14e';
ctx.beginPath(); ctx.ellipse(2, -126, 15, 7, 0.15, 0, 7); ctx.fill();
ctx.beginPath();
ctx.moveTo(-8, -122);
ctx.quadraticCurveTo(-30, -108 + Math.sin(t * 2.6) * 4, -36, -92 + Math.sin(t * 3.1) * 5);
ctx.lineTo(-22, -88);
ctx.quadraticCurveTo(-16, -104, -2, -114);
ctx.closePath(); ctx.fill();
// head and hat
ctx.fillStyle = '#f2c49b';
ctx.beginPath(); ctx.arc(3, -142, 15, 0, 7); ctx.fill();
ctx.fillStyle = '#31435c';
ctx.beginPath(); ctx.arc(11, -144, 2.2, 0, 7); ctx.fill();
ctx.strokeStyle = '#31435c';
ctx.lineWidth = 2;
ctx.beginPath(); ctx.arc(9, -135, 5, 0.2, 1.5); ctx.stroke();
ctx.fillStyle = '#e9c46a';
ctx.beginPath(); ctx.ellipse(2, -154, 27, 7, -0.06, 0, 7); ctx.fill();
ctx.beginPath();
ctx.moveTo(-14, -154);
ctx.quadraticCurveTo(0, -176, 17, -154);
ctx.closePath(); ctx.fill();
ctx.fillStyle = '#c75146';
ctx.fillRect(-14, -158, 31, 5);
// arms to the rod handle
const tip = rodTip(state);
const handX = 42;
const handY = -104 + (state.phase === 'charging' ? -state.power * 16 : 0);
ctx.strokeStyle = '#c75146';
ctx.lineWidth = 11;
ctx.lineCap = 'round';
ctx.beginPath(); ctx.moveTo(10, -116); ctx.quadraticCurveTo(30, -106, handX, handY); ctx.stroke();
ctx.beginPath(); ctx.moveTo(6, -110); ctx.quadraticCurveTo(24, -94, handX - 8, handY + 12); ctx.stroke();
ctx.fillStyle = '#f2c49b';
ctx.beginPath(); ctx.arc(handX, handY, 6.5, 0, 7); ctx.fill();
ctx.beginPath(); ctx.arc(handX - 8, handY + 12, 6, 0, 7); ctx.fill();
ctx.restore();
// the rod itself, bending under load
const handle = { x: x + 34, y: y - 92 + (state.phase === 'charging' ? -state.power * 16 : 0) };
ctx.strokeStyle = '#5b3a1e';
ctx.lineWidth = 5;
ctx.lineCap = 'round';
ctx.beginPath();
ctx.moveTo(handle.x - 22, handle.y + 16);
ctx.quadraticCurveTo(handle.x + 58, handle.y - 34 + tip.bend * 0.5, tip.x, tip.y);
ctx.stroke();
ctx.strokeStyle = '#8a5a3b';
ctx.lineWidth = 2.4;
ctx.beginPath();
ctx.moveTo(handle.x + 30, handle.y - 18 + tip.bend * 0.3);
ctx.quadraticCurveTo(handle.x + 72, handle.y - 40 + tip.bend * 0.5, tip.x, tip.y);
ctx.stroke();
// reel
ctx.fillStyle = '#c9a86a';
ctx.beginPath(); ctx.arc(handle.x + 4, handle.y + 8, 8, 0, 7); ctx.fill();
ctx.fillStyle = '#31435c';
ctx.beginPath(); ctx.arc(handle.x + 4, handle.y + 8, 3.4, 0, 7); ctx.fill();
return tip;
}

function drawLineAndBobber(ctx, state, tip, t) {
const phase = state.phase;
if (phase === 'idle' || phase === 'charging' || phase === 'dayover') {
const lureX = tip.x + 4;
const lureY = tip.y + 34 + Math.sin(t * 2.2) * 4;
ctx.strokeStyle = 'rgba(255,255,255,0.85)';
ctx.lineWidth = 1.6;
ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(lureX, lureY); ctx.stroke();
ctx.fillStyle = '#e63946';
ctx.beginPath(); ctx.arc(lureX, lureY + 4, 5, 0, 7); ctx.fill();
ctx.fillStyle = '#ffffff';
ctx.beginPath(); ctx.arc(lureX, lureY + 1, 5, Math.PI, 0); ctx.fill();
return;
}
const b = state.bobber;
const taut = phase === 'fighting' || phase === 'bite';
ctx.strokeStyle = taut ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.75)';
ctx.lineWidth = taut ? 2.2 : 1.6;
ctx.beginPath();
ctx.moveTo(tip.x, tip.y);
if (taut) ctx.lineTo(b.x, b.y);
else ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, b.y) + 46, b.x, b.y);
ctx.stroke();
if (phase === 'casting' || phase === 'waiting' || phase === 'bite') {
// ripples under a floating bobber
if (phase !== 'casting') {
for (let i = 0; i < 3; i++) {
const rr2 = 12 + ((t * 26 + i * 17) % 46);
ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 - rr2 / 130) + ')';
ctx.lineWidth = 2;
ctx.beginPath(); ctx.ellipse(b.x, WATER_Y + 4, rr2, rr2 * 0.24, 0, 0, 7); ctx.stroke();
}
}
ctx.fillStyle = '#e63946';
ctx.beginPath(); ctx.arc(b.x, b.y + 3, 7, 0, 7); ctx.fill();
ctx.fillStyle = '#ffffff';
ctx.beginPath(); ctx.arc(b.x, b.y, 7, Math.PI, 0); ctx.fill();
ctx.fillStyle = '#ffd166';
ctx.fillRect(b.x - 1.6, b.y - 15, 3.2, 9);
}
if (phase === 'bite') {
const pop = 1 + Math.sin(t * 18) * 0.14;
ctx.save();
ctx.translate(b.x + 26, b.y - 58);
ctx.scale(pop, pop);
ctx.fillStyle = '#ffb703';
ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.fill();
ctx.strokeStyle = '#9c4a2f'; ctx.lineWidth = 3; ctx.stroke();
text(ctx, '!', 0, 2, 30, '#7a2e1d', 'center', 900);
ctx.restore();
}
}

function drawMeters(ctx, state) {
if (state.phase === 'charging') {
const x = 356, y = 156, w = 250, h = 20;
ctx.fillStyle = 'rgba(10,24,40,0.55)';
rr(ctx, x - 12, y - 34, w + 24, 76, 12); ctx.fill();
text(ctx, 'CAST POWER', x, y - 18, 14, '#ffe8c2', 'left', 800);
ctx.fillStyle = 'rgba(255,255,255,0.22)';
rr(ctx, x, y, w, h, 9); ctx.fill();
const grad = ctx.createLinearGradient(x, 0, x + w, 0);
grad.addColorStop(0, '#7fb069'); grad.addColorStop(0.65, '#ffb703'); grad.addColorStop(1, '#e63946');
ctx.fillStyle = grad;
if (state.power > 0.01) { rr(ctx, x, y, w * state.power, h, 9); ctx.fill(); }
// sweet-spot band: far water holds older fish
ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
ctx.strokeRect(x + w * 0.72, y - 3, w * 0.2, h + 6);
text(ctx, 'far water: older fish', x + w * 0.82, y + h + 15, 12.5, '#ffffff', 'center', 600);
}
if (state.phase === 'fighting') {
const x = 356, y = 152, w = 300, h = 22;
ctx.fillStyle = 'rgba(10,24,40,0.6)';
rr(ctx, x - 12, y - 36, w + 24, 96, 12); ctx.fill();
text(ctx, state.surge ? 'SURGE - LET GO!' : 'LINE TENSION - hold to reel', x, y - 19, 15, state.surge ? '#ff8fa3' : '#ffe8c2', 'left', 800);
ctx.fillStyle = 'rgba(255,255,255,0.22)';
rr(ctx, x, y, w, h, 10); ctx.fill();
const frac = Math.min(1, state.tension / state.tensionCap);
ctx.fillStyle = frac > 0.8 ? '#e63946' : frac > 0.55 ? '#ffb703' : '#7fb069';
if (frac > 0.01) { rr(ctx, x, y, w * frac, h, 10); ctx.fill(); }
ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
ctx.beginPath(); ctx.moveTo(x + w * 0.82, y - 4); ctx.lineTo(x + w * 0.82, y + h + 4); ctx.stroke();
text(ctx, 'fish distance', x, y + h + 17, 13, '#ffffff', 'left', 600);
ctx.fillStyle = 'rgba(255,255,255,0.22)';
rr(ctx, x + 96, y + h + 9, w - 96, 11, 5); ctx.fill();
ctx.fillStyle = '#5aa9e6';
rr(ctx, x + 96, y + h + 9, (w - 96) * Math.min(1, state.fightDist / 100), 11, 5); ctx.fill();
}
}

function drawBanner(ctx, state) {
if (!state.message) return;
ctx.font = '800 27px Georgia, serif';
let w = ctx.measureText(state.message).width + 56;
if (state.subMessage) {
ctx.font = '600 15.5px Georgia, serif';
w = Math.max(w, ctx.measureText(state.subMessage).width + 48);
}
w = Math.min(820, w);
ctx.fillStyle = 'rgba(10,24,40,0.62)';
rr(ctx, (PANEL_X - w) / 2, 26, w, state.subMessage ? 74 : 52, 16); ctx.fill();
ctx.strokeStyle = 'rgba(255,209,102,0.65)'; ctx.lineWidth = 1.6;
rr(ctx, (PANEL_X - w) / 2, 26, w, state.subMessage ? 74 : 52, 16); ctx.stroke();
text(ctx, state.message, PANEL_X / 2, state.subMessage ? 50 : 53, 27, '#fff3cf', 'center', 800);
if (state.subMessage) text(ctx, state.subMessage, PANEL_X / 2, 79, 15.5, '#dbeafe', 'center', 600);
}

function drawCatchCard(ctx, state, t) {
const c = state.catchCard;
if (!c) return;
const x = 470, y = 168, w = 400, h = 236;
ctx.fillStyle = 'rgba(8,20,36,0.88)';
rr(ctx, x, y, w, h, 20); ctx.fill();
ctx.strokeStyle = RARITY[c.sp.rarity].color; ctx.lineWidth = 3;
rr(ctx, x, y, w, h, 20); ctx.stroke();
text(ctx, c.isNew ? 'NEW SPECIES!' : 'CAUGHT!', x + w / 2, y + 32, 21, RARITY[c.sp.rarity].color, 'center', 900);
drawFish(ctx, c.sp, x + w / 2, y + 96, 168, 1, t * 7, 1);
text(ctx, c.sp.name, x + w / 2, y + 152, 27, '#ffffff', 'center', 800);
text(ctx, RARITY[c.sp.rarity].label + '  ·  ' + c.kg.toFixed(2) + ' kg  ·  worth ' + c.value + ' coins', x + w / 2, y + 182, 16.5, '#ffe8c2', 'center', 700);
text(ctx, c.sp.blurb, x + w / 2, y + 208, 14.5, '#bcd6ea', 'center', 500);
}

function drawPanel(ctx, state, t) {
const spot = SPOTS[state.spot];
ctx.fillStyle = '#10233a';
ctx.fillRect(PANEL_X, 0, W - PANEL_X, H);
ctx.fillStyle = 'rgba(255,209,102,0.14)';
ctx.fillRect(PANEL_X, 0, 3, H);
const px = PANEL_X + 22;
text(ctx, 'LANTERN SHOAL', px, 34, 25, '#ffd166', 'left', 900);
text(ctx, 'one day, three waters', px, 60, 14, '#9fb8cc', 'left', 500);
// day stats
const stats = [
['Caught', String(state.caught)],
['Day value', state.dayValue + ' coins'],
['Purse', state.coins + ' coins'],
['Casts left', String(state.castsLeft)],
];
stats.forEach((row, i) => {
const y = 94 + i * 27;
text(ctx, row[0], px, y, 15.5, '#9fb8cc', 'left', 600);
text(ctx, row[1], W - 22, y, 17, i === 1 ? '#ffd166' : '#ffffff', 'right', 800);
});
// goal bar
text(ctx, 'Day goal ' + DAY_GOAL_VALUE, px, 212, 13.5, '#9fb8cc', 'left', 600);
ctx.fillStyle = 'rgba(255,255,255,0.16)';
rr(ctx, px, 224, W - PANEL_X - 44, 11, 5); ctx.fill();
ctx.fillStyle = '#ffb703';
const gf = Math.min(1, state.dayValue / DAY_GOAL_VALUE);
if (gf > 0.01) { rr(ctx, px, 224, (W - PANEL_X - 44) * gf, 11, 5); ctx.fill(); }
text(ctx, CLOCK[Math.min(CLOCK.length - 1, state.clockIdx)], px, 252, 14.5, '#ffe8c2', 'left', 700);
text(ctx, spot.name, W - 22, 252, 14.5, spot.accent, 'right', 800);
// spot tabs
SPOTS.forEach((s, i) => {
const x = px + i * 102;
ctx.fillStyle = i === state.spot ? '#f4845f' : 'rgba(255,255,255,0.12)';
rr(ctx, x, 268, 96, 30, 9); ctx.fill();
text(ctx, (i + 1) + ' ' + s.name.split(' ')[0], x + 48, 284, 14, i === state.spot ? '#ffffff' : '#c8d8e6', 'center', 800);
});
if (state.shopOpen) drawShop(ctx, state, px);
else drawLog(ctx, state, px, t);
// collection strip
text(ctx, 'Collection ' + state.collection.length + '/' + SPECIES.length, px, 646, 13.5, '#9fb8cc', 'left', 700);
SPECIES.forEach((sp, i) => {
const cx = px + 118 + i * 15;
ctx.fillStyle = state.collection.includes(sp.id) ? sp.body : 'rgba(255,255,255,0.16)';
ctx.beginPath(); ctx.arc(cx, 646, 5.5, 0, 7); ctx.fill();
});
text(ctx, state.shopOpen ? 'B close shop · click a row to buy' : 'Hold SPACE / mouse: cast · B shop · H help', px, 676, 13, '#7e97ab', 'left', 600);
text(ctx, '1/2/3 spots · arrows aim · M ' + (state.muted ? 'unmute' : 'mute'), px, 698, 13, '#7e97ab', 'left', 600);
}

function drawLog(ctx, state, px, t) {
text(ctx, 'CATCH LOG', px, 322, 16, '#ffd166', 'left', 900);
text(ctx, 'bait: ' + BAITS[state.baitIdx].name, W - 22, 322, 13.5, '#9fb8cc', 'right', 600);
if (state.log.length === 0) {
text(ctx, 'Nothing yet. The water is', px, 356, 15, '#c8d8e6', 'left', 500);
text(ctx, 'keeping its secrets... for now.', px, 378, 15, '#c8d8e6', 'left', 500);
text(ctx, 'Cast far for older fish.', px, 414, 15, '#ffe8c2', 'left', 600);
text(ctx, 'Wait for the bobber to plunge,', px, 436, 15, '#c8d8e6', 'left', 500);
text(ctx, 'then strike. Nibbles lie.', px, 458, 15, '#c8d8e6', 'left', 500);
return;
}
const rows = state.log.slice(-7).reverse();
rows.forEach((entry, i) => {
const y = 352 + i * 40;
ctx.fillStyle = i === 0 ? 'rgba(255,209,102,0.14)' : 'rgba(255,255,255,0.05)';
rr(ctx, px - 6, y - 17, W - PANEL_X - 32, 36, 9); ctx.fill();
drawFish(ctx, entry.sp, px + 26, y, 46, 1, t * 6 + i, 1);
text(ctx, entry.sp.name, px + 58, y - 7, 15, '#ffffff', 'left', 700);
text(ctx, entry.kg.toFixed(2) + ' kg · ' + RARITY[entry.sp.rarity].label, px + 58, y + 10, 12.5, RARITY[entry.sp.rarity].color, 'left', 600);
text(ctx, '+' + entry.value, W - 28, y, 16, '#ffd166', 'right', 800);
});
const totalY = 352 + rows.length * 40 + 8;
text(ctx, 'What the day was worth:', px, totalY, 14.5, '#9fb8cc', 'left', 600);
text(ctx, state.dayValue + ' coins', W - 22, totalY, 17, '#ffd166', 'right', 900);
}

export const SHOP_TOP = 352;
export const SHOP_ROW_H = 40;

function drawShop(ctx, state, px) {
text(ctx, 'SHOAL SHOP', px, 322, 16, '#ffd166', 'left', 900);
text(ctx, 'purse ' + state.coins, W - 22, 322, 14, '#ffffff', 'right', 800);
BAITS.forEach((bait, i) => {
const y = SHOP_TOP + i * SHOP_ROW_H;
const active = i === state.baitIdx;
ctx.fillStyle = active ? 'rgba(127,176,105,0.3)' : 'rgba(255,255,255,0.06)';
rr(ctx, px - 6, y - 17, W - PANEL_X - 32, 36, 9); ctx.fill();
text(ctx, bait.name + (active ? '  (on hook)' : ''), px + 4, y - 7, 15, '#ffffff', 'left', 700);
text(ctx, bait.note, px + 4, y + 10, 12, '#9fb8cc', 'left', 500);
text(ctx, bait.price === 0 ? 'free' : bait.price + 'c / cast', W - 28, y, 14, '#ffd166', 'right', 800);
});
SHOP.forEach((item, i) => {
const y = SHOP_TOP + (3 + i) * SHOP_ROW_H + 8;
const owned = state.gear[item.id];
const maxed = owned >= item.max;
ctx.fillStyle = 'rgba(255,255,255,0.06)';
rr(ctx, px - 6, y - 17, W - PANEL_X - 32, 36, 9); ctx.fill();
text(ctx, item.name + '  ' + '●'.repeat(owned) + '○'.repeat(item.max - owned), px + 4, y - 7, 15, '#ffffff', 'left', 700);
text(ctx, item.note, px + 4, y + 10, 12, '#9fb8cc', 'left', 500);
text(ctx, maxed ? 'MAX' : item.price + 'c', W - 28, y, 14, maxed ? '#7fb069' : '#ffd166', 'right', 800);
});
text(ctx, 'keys 4-6 bait · 7-0 gear · or click a row', px, 626, 11.5, '#7e97ab', 'left', 600);
}

function drawHelp(ctx, state) {
ctx.fillStyle = 'rgba(6,16,30,0.82)';
ctx.fillRect(0, 0, PANEL_X, H);
const x = 190, y = 120, w = 560, h = 470;
ctx.fillStyle = '#10233a';
rr(ctx, x, y, w, h, 22); ctx.fill();
ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4;
rr(ctx, x, y, w, h, 22); ctx.stroke();
text(ctx, 'How to fish the Shoal', x + w / 2, y + 44, 30, '#ffd166', 'center', 900);
const lines = [
['Aim', 'mouse or Up / Down arrows'],
['Cast', 'hold SPACE or mouse, release to throw'],
['Far water', 'older, rarer fish; near water, quick bites'],
['Nibble', 'small dips are lies - do not strike'],
['Bite', 'bobber plunges with a ! - strike at once'],
['Fight', 'hold to reel; let go during a SURGE'],
['Tension', 'past the white mark the line snaps'],
['Spots', '1 Reed Shallows · 2 Lantern Pier · 3 Moondeep'],
['Shop', 'B opens it; bait is paid per cast'],
['Day', '20 casts; reach 650 coins of catch value'],
];
lines.forEach((row, i) => {
const ly = y + 96 + i * 36;
text(ctx, row[0], x + 44, ly, 16.5, '#ffd166', 'left', 800);
text(ctx, row[1], x + 150, ly, 16.5, '#e8f2fa', 'left', 500);
});
text(ctx, 'H or click to close', x + w / 2, y + h - 30, 15, '#9fb8cc', 'center', 600);
}

function drawDayOver(ctx, state, t) {
ctx.fillStyle = 'rgba(6,16,30,0.72)';
ctx.fillRect(0, 0, PANEL_X, H);
const x = 220, y = 130, w = 500, h = 440;
ctx.fillStyle = '#10233a';
rr(ctx, x, y, w, h, 22); ctx.fill();
ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.6;
rr(ctx, x, y, w, h, 22); ctx.stroke();
text(ctx, 'The lanterns come on.', x + w / 2, y + 52, 31, '#ffd166', 'center', 900);
text(ctx, 'Day grade: ' + state.grade, x + w / 2, y + 102, 26, '#ffffff', 'center', 800);
const rows = [
['Fish caught', String(state.caught)],
['What the day was worth', state.dayValue + ' coins'],
['Best catch', state.best ? state.best.sp.name + ' ' + state.best.kg.toFixed(2) + ' kg' : 'none'],
['Species collected', state.collection.length + ' / ' + SPECIES.length],
['Purse for tomorrow', state.coins + ' coins'],
];
rows.forEach((row, i) => {
const ly = y + 152 + i * 42;
text(ctx, row[0], x + 52, ly, 17, '#9fb8cc', 'left', 600);
text(ctx, row[1], x + w - 52, ly, 17.5, '#ffffff', 'right', 800);
});
if (state.best) drawFish(ctx, state.best.sp, x + w / 2, y + 378, 150, 1, t * 6, 1);
text(ctx, 'Press R for a new day (gear and purse carry over)', x + w / 2, y + h - 24, 15.5, '#ffe8c2', 'center', 700);
}

export function drawScene(ctx, state, t) {
drawSky(ctx, state, t);
drawWater(ctx, state, t);
// swimming fish under the surface
for (const f of state.swim) {
drawFish(ctx, f.sp, f.x, f.y, 74 * f.sp.size * f.scale, f.dir, t * 7 + f.phase, f.alpha);
}
// the fish circling your bobber while you wait: reading it is the game
if ((state.phase === 'waiting' || state.phase === 'bite') && state.candidate) {
const c = state.candidate;
drawFish(ctx, c.sp, c.x, c.y, 88 * c.sp.size, c.dir, t * 8, 0.96);
}
drawPier(ctx, state, t);
const tip = drawFisher(ctx, state, t);
// hooked fish, on the end of the line
if (state.phase === 'fighting' && state.hooked) {
const hf = state.hooked;
drawFish(ctx, hf.sp, hf.x, hf.y, 96 * hf.sp.size, -1, t * (state.surge ? 16 : 9), 1);
if (state.surge) {
ctx.strokeStyle = 'rgba(230,57,70,0.8)';
ctx.lineWidth = 3;
ctx.beginPath(); ctx.ellipse(hf.x, hf.y, 62 * hf.sp.size, 34 * hf.sp.size, 0, 0, 7); ctx.stroke();
}
}
drawLineAndBobber(ctx, state, tip, t);
// splash particles
for (const p of state.particles) {
ctx.fillStyle = 'rgba(230,248,255,' + Math.max(0, p.life) + ')';
ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
}
// top-left spot caption
ctx.fillStyle = 'rgba(10,24,40,0.5)';
rr(ctx, 18, 18, 300, 58, 13); ctx.fill();
text(ctx, SPOTS[state.spot].name, 34, 39, 20, '#ffffff', 'left', 800);
text(ctx, SPOTS[state.spot].tag, 34, 62, 13.5, '#ffe8c2', 'left', 500);
drawMeters(ctx, state);
drawBanner(ctx, state);
drawCatchCard(ctx, state, t);
drawPanel(ctx, state, t);
if (state.helpOpen) drawHelp(ctx, state);
if (state.phase === 'dayover') drawDayOver(ctx, state, t);
}
