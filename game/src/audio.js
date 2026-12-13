// Tiny synthesized sound: no audio files, everything is oscillators and noise.
// The context is created on the first user gesture so browsers stay happy.

let ctx = null;
let muted = false;

export function setMuted(value) {
muted = value;
}

export function isMuted() {
return muted;
}

function ensure() {
if (!ctx) {
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return null;
ctx = new AC();
}
if (ctx.state === 'suspended') ctx.resume();
return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
if (muted) return;
const ac = ensure();
if (!ac) return;
const osc = ac.createOscillator();
const amp = ac.createGain();
const now = ac.currentTime;
osc.type = type || 'sine';
osc.frequency.setValueAtTime(freq, now);
if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + dur);
amp.gain.setValueAtTime(gain || 0.08, now);
amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
osc.connect(amp).connect(ac.destination);
osc.start(now);
osc.stop(now + dur + 0.02);
}

function noise(dur, gain, lowpass) {
if (muted) return;
const ac = ensure();
if (!ac) return;
const len = Math.floor(ac.sampleRate * dur);
const buffer = ac.createBuffer(1, len, ac.sampleRate);
const data = buffer.getChannelData(0);
for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
const src = ac.createBufferSource();
src.buffer = buffer;
const filter = ac.createBiquadFilter();
filter.type = 'lowpass';
filter.frequency.value = lowpass || 900;
const amp = ac.createGain();
amp.gain.value = gain || 0.12;
src.connect(filter).connect(amp).connect(ac.destination);
src.start();
}

export const sfx = {
cast() { tone(520, 0.28, 'sine', 0.05, 980); },
splash() { noise(0.35, 0.16, 1200); tone(210, 0.18, 'sine', 0.05, 90); },
nibble() { tone(880, 0.07, 'triangle', 0.035); },
bite() { tone(1240, 0.12, 'square', 0.045); setTimeout(() => tone(1560, 0.16, 'square', 0.045), 90); },
hook() { noise(0.2, 0.14, 1600); tone(340, 0.2, 'triangle', 0.08, 640); },
surge() { tone(160, 0.3, 'sawtooth', 0.04, 110); },
snap() { noise(0.12, 0.2, 3000); tone(900, 0.25, 'sawtooth', 0.05, 140); },
coin() { tone(1320, 0.09, 'triangle', 0.06); setTimeout(() => tone(1760, 0.14, 'triangle', 0.06), 70); },
buy() { tone(784, 0.1, 'triangle', 0.07); setTimeout(() => tone(1046, 0.16, 'triangle', 0.07), 80); },
catchFish(rarity) {
const base = 523 + rarity * 60;
[0, 4, 7, 12].forEach((step, i) => {
setTimeout(() => tone(base * Math.pow(2, step / 12), 0.32, 'triangle', 0.075), i * 95);
});
noise(0.45, 0.1, 900);
},
escape() { tone(440, 0.3, 'sine', 0.05, 196); },
};
