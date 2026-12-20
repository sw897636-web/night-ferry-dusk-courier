// Synthesised engine hum, wind rush and mission chimes via WebAudio.
// Everything starts on the first user gesture, as browsers require.

export function createAudio() {
let ctx = null;
let engineOsc = null;
let engineGain = null;
let windGain = null;
function ensureStarted() {
if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return;
ctx = new AC();
engineOsc = ctx.createOscillator();
engineOsc.type = "sawtooth";
engineOsc.frequency.value = 72;
const engineFilter = ctx.createBiquadFilter();
engineFilter.type = "lowpass";
engineFilter.frequency.value = 420;
engineGain = ctx.createGain();
engineGain.gain.value = 0.0;
engineOsc.connect(engineFilter).connect(engineGain).connect(ctx.destination);
engineOsc.start();
const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
const data = noiseBuffer.getChannelData(0);
for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
const wind = ctx.createBufferSource();
wind.buffer = noiseBuffer;
wind.loop = true;
const windFilter = ctx.createBiquadFilter();
windFilter.type = "bandpass";
windFilter.frequency.value = 900;
windGain = ctx.createGain();
windGain.gain.value = 0.0;
wind.connect(windFilter).connect(windGain).connect(ctx.destination);
wind.start();
}
function updateEngine(throttle, speed, flying) {
if (!ctx) return;
const t = ctx.currentTime;
engineOsc.frequency.setTargetAtTime(58 + throttle * 95 + speed * 0.25, t, 0.08);
engineGain.gain.setTargetAtTime(flying ? 0.018 + throttle * 0.05 : 0.0, t, 0.1);
windGain.gain.setTargetAtTime(flying ? Math.min(0.09, speed * 0.0009) : 0.0, t, 0.15);
}
function chime(notes) {
if (!ctx) return;
notes.forEach((freq, i) => {
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = "sine";
osc.frequency.value = freq;
const start = ctx.currentTime + i * 0.13;
gain.gain.setValueAtTime(0.0001, start);
gain.gain.exponentialRampToValueAtTime(0.14, start + 0.02);
gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
osc.connect(gain).connect(ctx.destination);
osc.start(start);
osc.stop(start + 0.6);
});
}
function thud() {
if (!ctx) return;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = "triangle";
osc.frequency.setValueAtTime(110, ctx.currentTime);
osc.frequency.exponentialRampToValueAtTime(38, ctx.currentTime + 0.4);
gain.gain.setValueAtTime(0.22, ctx.currentTime);
gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);
osc.connect(gain).connect(ctx.destination);
osc.start();
osc.stop(ctx.currentTime + 0.5);
}
return { ensureStarted, updateEngine, chime, thud };
}
