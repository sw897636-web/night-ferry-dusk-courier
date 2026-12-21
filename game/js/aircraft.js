// The Night Ferry herself: a deep-teal courier plane with amber stripes,
// drawn from behind in chase view, plus the cockpit frame and nose.

export function drawChasePlane(ctx, cx, cy, scale, plane, time) {
ctx.save();
ctx.translate(cx, cy);
ctx.rotate(plane.roll * 0.82);
ctx.scale(scale, scale * 0.85);
const flap = plane.pitchInput * 7;
const aileron = plane.rollInput * 8;
drawContrail(ctx, time, plane);
drawWing(ctx, -1, flap, aileron);
drawWing(ctx, 1, flap, -aileron);
drawFuselage(ctx, plane, time);
drawTail(ctx, flap);
drawNavigationLights(ctx, time);
ctx.restore();
}

function drawContrail(ctx, time, plane) {
ctx.save();
ctx.globalAlpha = 0.1 + plane.throttle * 0.1;
for (let i = 0; i < 8; i++) {
const y = 34 + i * 15;
const spread = 8 + i * 5;
const wobble = Math.sin(time * 5 + i * 1.4) * 3;
ctx.fillStyle = i % 2 ? "#cfd8ff" : "#ffe2b0";
ctx.beginPath();
ctx.ellipse(-spread + wobble, y, 9 + i * 2.4, 5 + i * 1.5, 0, 0, Math.PI * 2);
ctx.ellipse(spread - wobble, y, 9 + i * 2.4, 5 + i * 1.5, 0, 0, Math.PI * 2);
ctx.fill();
}
ctx.restore();
}

function drawWing(ctx, side, flap, aileron) {
ctx.save();
ctx.scale(side, 1);
const gradient = ctx.createLinearGradient(0, -18, 190, 30);
gradient.addColorStop(0, "#0d4f57");
gradient.addColorStop(0.55, "#12707a");
gradient.addColorStop(1, "#0a3942");
ctx.fillStyle = gradient;
ctx.strokeStyle = "rgba(255,214,150,.75)";
ctx.lineWidth = 2;
ctx.beginPath();
ctx.moveTo(12, -16);
ctx.lineTo(178, 8);
ctx.lineTo(196, 24 + aileron * 0.4);
ctx.lineTo(150, 40 + flap * 0.5);
ctx.lineTo(18, 30);
ctx.closePath();
ctx.fill();
ctx.stroke();
ctx.fillStyle = "#f2a541";
ctx.beginPath();
ctx.moveTo(118, 2);
ctx.lineTo(146, 8);
ctx.lineTo(138, 38 + flap * 0.45);
ctx.lineTo(112, 34);
ctx.closePath();
ctx.fill();
ctx.fillStyle = "rgba(255,240,210,.92)";
ctx.font = "bold 17px Georgia, serif";
ctx.textAlign = "center";
ctx.save();
ctx.translate(78, 24);
ctx.scale(side, 1);
ctx.fillText(side < 0 ? "NF" : "7", 0, 0);
ctx.restore();
ctx.restore();
}

function drawFuselage(ctx, plane, time) {
const body = ctx.createLinearGradient(-34, 0, 34, 0);
body.addColorStop(0, "#082f38");
body.addColorStop(0.42, "#17707c");
body.addColorStop(0.62, "#2b98a3");
body.addColorStop(1, "#07262e");
ctx.fillStyle = body;
ctx.strokeStyle = "rgba(255,220,170,.8)";
ctx.lineWidth = 2;
ctx.beginPath();
ctx.moveTo(0, -118);
ctx.bezierCurveTo(27, -104, 36, -52, 31, 8);
ctx.bezierCurveTo(27, 58, 16, 92, 0, 104);
ctx.bezierCurveTo(-16, 92, -27, 58, -31, 8);
ctx.bezierCurveTo(-36, -52, -27, -104, 0, -118);
ctx.fill();
ctx.stroke();
ctx.fillStyle = "#f2a541";
ctx.fillRect(-30, -8, 60, 10);
ctx.fillRect(-27, 16, 54, 6);
const canopy = ctx.createRadialGradient(-7, -76, 4, 0, -66, 42);
canopy.addColorStop(0, "rgba(255,236,190,.98)");
canopy.addColorStop(0.35, "rgba(255,170,84,.88)");
canopy.addColorStop(1, "rgba(38,28,74,.96)");
ctx.fillStyle = canopy;
ctx.beginPath();
ctx.ellipse(0, -66, 21, 34, 0, 0, Math.PI * 2);
ctx.fill();
ctx.strokeStyle = "rgba(10,20,30,.8)";
ctx.stroke();
const glow = ctx.createRadialGradient(0, -118, 2, 0, -118, 46);
glow.addColorStop(0, "rgba(255,214,130," + (0.55 + plane.throttle * 0.4) + ")");
glow.addColorStop(1, "rgba(255,150,50,0)");
ctx.fillStyle = glow;
ctx.beginPath();
ctx.arc(0, -118, 46, 0, Math.PI * 2);
ctx.fill();
ctx.save();
ctx.translate(0, -118);
ctx.rotate(time * (6 + plane.throttle * 38));
ctx.fillStyle = "rgba(240,240,255,.16)";
ctx.beginPath();
ctx.ellipse(0, 0, 44, 6, 0, 0, Math.PI * 2);
ctx.ellipse(0, 0, 6, 44, 0, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}

function drawTail(ctx, flap) {
ctx.fillStyle = "#0d5560";
ctx.strokeStyle = "rgba(255,214,150,.8)";
ctx.lineWidth = 2;
ctx.beginPath();
ctx.moveTo(-72, 82 + flap * 0.4);
ctx.lineTo(0, 66);
ctx.lineTo(72, 82 - flap * 0.4);
ctx.lineTo(58, 100);
ctx.lineTo(-58, 100);
ctx.closePath();
ctx.fill();
ctx.stroke();
ctx.fillStyle = "#f2a541";
ctx.beginPath();
ctx.moveTo(-5, 96);
ctx.lineTo(0, 34);
ctx.lineTo(9, 96);
ctx.closePath();
ctx.fill();
ctx.fillStyle = "#10222e";
ctx.font = "bold 15px Georgia, serif";
ctx.textAlign = "center";
ctx.fillText("7", 1, 82);
}

function drawNavigationLights(ctx, time) {
const blink = Math.sin(time * 6) > 0.55 ? 1 : 0.25;
lightDot(ctx, -196, 22, "#ff4d5e", 0.95);
lightDot(ctx, 196, 22, "#52ff8a", 0.95);
lightDot(ctx, 0, 104, "#ffffff", blink);
}

function lightDot(ctx, x, y, colour, alpha) {
ctx.save();
ctx.globalAlpha = alpha;
const glow = ctx.createRadialGradient(x, y, 1, x, y, 22);
glow.addColorStop(0, colour);
glow.addColorStop(1, "rgba(0,0,0,0)");
ctx.fillStyle = glow;
ctx.beginPath();
ctx.arc(x, y, 22, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "#fff";
ctx.beginPath();
ctx.arc(x, y, 3.4, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}

export function drawCockpitFrame(ctx, w, h, plane) {
ctx.save();
ctx.translate(w / 2, h / 2);
ctx.rotate(-plane.roll * 0.12);
ctx.translate(-w / 2, -h / 2);
ctx.fillStyle = "#101827";
ctx.beginPath();
ctx.moveTo(0, h);
ctx.lineTo(0, h * 0.58);
ctx.quadraticCurveTo(w * 0.16, h * 0.66, w * 0.24, h * 0.74);
ctx.lineTo(w * 0.76, h * 0.74);
ctx.quadraticCurveTo(w * 0.84, h * 0.66, w, h * 0.58);
ctx.lineTo(w, h);
ctx.closePath();
ctx.fill();
ctx.strokeStyle = "rgba(255,190,110,.55)";
ctx.lineWidth = 3;
ctx.stroke();
ctx.fillStyle = "#0b1220";
ctx.beginPath();
ctx.moveTo(0, 0);
ctx.lineTo(w * 0.075, 0);
ctx.lineTo(w * 0.16, h * 0.68);
ctx.lineTo(0, h * 0.62);
ctx.closePath();
ctx.moveTo(w, 0);
ctx.lineTo(w * 0.925, 0);
ctx.lineTo(w * 0.84, h * 0.68);
ctx.lineTo(w, h * 0.62);
ctx.closePath();
ctx.fill();
const nose = ctx.createLinearGradient(w * 0.42, 0, w * 0.58, 0);
nose.addColorStop(0, "#0a3942");
nose.addColorStop(0.5, "#17707c");
nose.addColorStop(1, "#082f38");
ctx.fillStyle = nose;
ctx.beginPath();
ctx.moveTo(w * 0.435, h * 0.745);
ctx.quadraticCurveTo(w * 0.5, h * 0.665, w * 0.565, h * 0.745);
ctx.closePath();
ctx.fill();
ctx.fillStyle = "#f2a541";
ctx.fillRect(w * 0.492, h * 0.685, w * 0.016, h * 0.055);
ctx.restore();
}
