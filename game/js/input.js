// Keyboard, mouse-drag look, wheel throttle and click handling.

export function createInput(canvas, hooks) {
const keys = new Set();
const input = {
keys,
lookYaw: 0,
lookPitch: 0,
dragging: false,
lastX: 0,
lastY: 0,
readControls() {
let pitch = 0;
let roll = 0;
let throttleDelta = 0;
if (keys.has("arrowup") || keys.has("w")) pitch += 1;
if (keys.has("arrowdown") || keys.has("s")) pitch -= 1;
if (keys.has("arrowleft") || keys.has("a")) roll -= 1;
if (keys.has("arrowright") || keys.has("d")) roll += 1;
if (keys.has("shift")) throttleDelta += 1;
if (keys.has("control") || keys.has("-")) throttleDelta -= 1;
if (keys.has("=") || keys.has("+")) throttleDelta += 1;
return { pitch, roll, throttleDelta };
},
};
window.addEventListener("keydown", (event) => {
const key = event.key.toLowerCase();
if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
if (!event.repeat) hooks.onKey(key);
keys.add(key);
});
window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
canvas.addEventListener("pointerdown", (event) => {
input.dragging = true;
input.lastX = event.clientX;
input.lastY = event.clientY;
const rect = canvas.getBoundingClientRect();
hooks.onClick((event.clientX - rect.left) * canvas.width / rect.width, (event.clientY - rect.top) * canvas.height / rect.height);
});
window.addEventListener("pointermove", (event) => {
if (!input.dragging) return;
input.lookYaw = clampLook(input.lookYaw + (event.clientX - input.lastX) * 0.0032);
input.lookPitch = clampLook(input.lookPitch - (event.clientY - input.lastY) * 0.0026);
input.lastX = event.clientX;
input.lastY = event.clientY;
});
window.addEventListener("pointerup", () => { input.dragging = false; });
canvas.addEventListener("wheel", (event) => {
event.preventDefault();
hooks.onWheel(event.deltaY < 0 ? 0.06 : -0.06);
}, { passive: false });
return input;
}

function clampLook(v) {
return Math.max(-1.15, Math.min(1.15, v));
}
