// Backlit instrument panel, big digital readouts, compass tape,
// objective arrow, menus and the LANDED / CRASHED banners.

import { STALL_SPEED, OVERSPEED, wrapAngle } from "./physics.js";

export function headingDegrees(plane) {
let deg = plane.yaw * 180 / Math.PI;
deg = ((deg % 360) + 360) % 360;
return Math.round(deg);
}

export function drawHud(ctx, w, h, plane, missionState, objective, view, time) {
drawCompassTape(ctx, w, plane);
drawDigitalReadouts(ctx, w, plane);
if (objective) drawObjectiveArrow(ctx, w, h, plane, objective);
drawMissionCard(ctx, w, missionState, objective);
if (view === "cockpit") drawInstrumentPanel(ctx, w, h, plane, time);
else drawChaseTapes(ctx, w, h, plane);
drawWarnings(ctx, w, h, plane, time);
}

function panelBox(ctx, x, y, width, height, radius, alpha) {
ctx.beginPath();
ctx.roundRect(x, y, width, height, radius);
ctx.fillStyle = "rgba(8,14,34," + (alpha === undefined ? 0.78 : alpha) + ")";
ctx.fill();
ctx.strokeStyle = "rgba(255,190,110,.65)";
ctx.lineWidth = 1.6;
ctx.stroke();
}

function drawCompassTape(ctx, w, plane) {
const cx = w / 2;
panelBox(ctx, cx - 210, 14, 420, 44, 12);
ctx.save();
ctx.beginPath();
ctx.rect(cx - 202, 18, 404, 36);
ctx.clip();
ctx.textAlign = "center";
ctx.textBaseline = "middle";
const heading = plane.yaw * 180 / Math.PI;
const firstTick = Math.round((heading - 70) / 10) * 10;
for (let tick = firstTick; tick <= heading + 70; tick += 10) {
let deg = ((tick % 360) + 360) % 360;
const x = cx + (tick - heading) * 2.85;
const cardinal = { 0: "N", 90: "E", 180: "S", 270: "W" }[deg];
ctx.fillStyle = cardinal ? "#ffd166" : "rgba(220,232,255,.8)";
ctx.font = cardinal ? "bold 24px Georgia, serif" : "bold 15px Georgia, serif";
ctx.fillText(cardinal || String(deg / 10).padStart(2, "0"), x, 37);
ctx.fillRect(x - 1, 50, 2, 6);
}
ctx.restore();
ctx.fillStyle = "#ff9a4d";
ctx.beginPath();
ctx.moveTo(cx - 9, 58);
ctx.lineTo(cx + 9, 58);
ctx.lineTo(cx, 70);
ctx.closePath();
ctx.fill();
}

function drawDigitalReadouts(ctx, w, plane) {
readout(ctx, 22, 16, "ALTITUDE", Math.max(0, Math.round(plane.y * 3.281)) + " FT", "#8dffb8");
readout(ctx, 22, 96, "AIRSPEED", Math.round(plane.speed * 1.944) + " KT", plane.speed < STALL_SPEED ? "#ff6b6b" : "#8fd8ff");
readout(ctx, w - 202, 16, "HEADING", String(headingDegrees(plane)).padStart(3, "0") + "°", "#ffd166");
readout(ctx, w - 202, 96, "VERT SPEED", (plane.verticalSpeed >= 0 ? "+" : "") + Math.round(plane.verticalSpeed * 197) + " FPM", "#ffc9a8");
}

function readout(ctx, x, y, label, value, colour) {
panelBox(ctx, x, y, 180, 68, 12);
ctx.textAlign = "left";
ctx.textBaseline = "alphabetic";
ctx.fillStyle = "rgba(255,226,180,.82)";
ctx.font = "bold 14px Georgia, serif";
ctx.fillText(label, x + 14, y + 22);
ctx.fillStyle = colour;
ctx.font = "bold 34px Georgia, serif";
ctx.fillText(value, x + 13, y + 57);
}

function drawMissionCard(ctx, w, missionState, objective) {
const cx = w / 2;
panelBox(ctx, cx - 250, 74, 500, 58, 14);
ctx.textAlign = "center";
ctx.fillStyle = "#ffe9c4";
ctx.font = "bold 21px Georgia, serif";
ctx.fillText(missionState.mission.title, cx, 99);
ctx.fillStyle = "#ffd166";
ctx.font = "bold 19px Georgia, serif";
const mins = Math.floor(missionState.elapsed / 60);
const secs = Math.floor(missionState.elapsed % 60);
ctx.fillText((objective ? objective.label : "SORTIE COMPLETE") + "   ·   " + mins + ":" + String(secs).padStart(2, "0"), cx, 123);
}

function drawObjectiveArrow(ctx, w, h, plane, objective) {
const dx = objective.point.x - plane.x;
const dz = objective.point.z - plane.z;
const distance = Math.hypot(dx, dz, objective.point.y - plane.y);
const bearing = Math.atan2(dx, -dz);
const rel = wrapAngle(bearing - plane.yaw);
const cx = w / 2;
const cy = h * 0.47;
const radius = Math.min(w, h) * 0.27;
const ax = cx + Math.sin(rel) * radius;
const ay = cy - Math.cos(rel) * radius * 0.62;
ctx.save();
ctx.translate(ax, ay);
ctx.rotate(rel);
ctx.fillStyle = "#ffd166";
ctx.strokeStyle = "rgba(20,16,40,.9)";
ctx.lineWidth = 3;
ctx.beginPath();
ctx.moveTo(0, -26);
ctx.lineTo(17, 14);
ctx.lineTo(0, 5);
ctx.lineTo(-17, 14);
ctx.closePath();
ctx.fill();
ctx.stroke();
ctx.restore();
ctx.textAlign = "center";
ctx.font = "bold 22px Georgia, serif";
ctx.lineWidth = 5;
ctx.strokeStyle = "rgba(8,10,32,.9)";
ctx.fillStyle = "#ffe9a8";
const label = Math.round(distance) + " m";
ctx.strokeText(label, ax, ay + 44);
ctx.fillText(label, ax, ay + 44);
}

export function drawInstrumentPanel(ctx, w, h, plane, time) {
const panelY = h * 0.755;
const gaugeR = h * 0.088;
const centres = [w * 0.315, w * 0.435, w * 0.565, w * 0.685];
drawGaugeShell(ctx, centres[0], panelY + gaugeR, gaugeR, "AIRSPEED KT");
drawSpeedNeedle(ctx, centres[0], panelY + gaugeR, gaugeR, plane.speed * 1.944);
drawAttitudeGauge(ctx, centres[1], panelY + gaugeR, gaugeR, plane);
drawGaugeShell(ctx, centres[2], panelY + gaugeR, gaugeR, "ALTITUDE FT");
drawAltitudeNeedle(ctx, centres[2], panelY + gaugeR, gaugeR, Math.max(0, plane.y * 3.281));
drawGaugeShell(ctx, centres[3], panelY + gaugeR, gaugeR, "HEADING");
drawCompassCard(ctx, centres[3], panelY + gaugeR, gaugeR, plane);
drawFuelAndHull(ctx, w * 0.075, h * 0.79, w * 0.16, plane);
drawThrottleLever(ctx, w * 0.845, h * 0.775, h * 0.17, plane.throttle);
ctx.textAlign = "center";
ctx.fillStyle = "rgba(255,226,180,.9)";
ctx.font = "bold 16px Georgia, serif";
ctx.fillText("NIGHT FERRY · NF-7", w / 2, h - 12);
}

function drawGaugeShell(ctx, x, y, r, label) {
const face = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.15, x, y, r);
face.addColorStop(0, "#2a3358");
face.addColorStop(0.75, "#141c3c");
face.addColorStop(1, "#0a0f28");
ctx.fillStyle = face;
ctx.strokeStyle = "#f2a541";
ctx.lineWidth = 3.4;
ctx.beginPath();
ctx.arc(x, y, r, 0, Math.PI * 2);
ctx.fill();
ctx.stroke();
ctx.fillStyle = "#ffd9a0";
ctx.font = "bold " + Math.max(11, r * 0.22) + "px Georgia, serif";
ctx.textAlign = "center";
ctx.fillText(label, x, y + r + 20);
}

function gaugeNeedle(ctx, x, y, r, angle, colour) {
ctx.save();
ctx.translate(x, y);
ctx.rotate(angle);
ctx.strokeStyle = colour;
ctx.lineWidth = 4.5;
ctx.lineCap = "round";
ctx.beginPath();
ctx.moveTo(0, r * 0.16);
ctx.lineTo(0, -r * 0.78);
ctx.stroke();
ctx.fillStyle = "#ffe9c4";
ctx.beginPath();
ctx.arc(0, 0, r * 0.1, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}

function drawSpeedNeedle(ctx, x, y, r, knots) {
ctx.textAlign = "center";
ctx.font = "bold " + Math.max(10, r * 0.22) + "px Georgia, serif";
for (let kt = 0; kt <= 220; kt += 20) {
const angle = -2.25 + kt / 220 * 4.5;
const tx = x + Math.sin(angle) * r * 0.76;
const ty = y - Math.cos(angle) * r * 0.76;
ctx.fillStyle = kt < 55 ? "#ff8f8f" : "#dfe9ff";
ctx.fillText(String(kt), tx, ty + 4);
}
gaugeNeedle(ctx, x, y, r, -2.25 + Math.min(220, knots) / 220 * 4.5, "#ffd166");
}

function drawAltitudeNeedle(ctx, x, y, r, feet) {
ctx.textAlign = "center";
ctx.font = "bold " + Math.max(11, r * 0.26) + "px Georgia, serif";
for (let i = 0; i < 10; i++) {
const angle = i / 10 * Math.PI * 2;
ctx.fillStyle = "#dfe9ff";
ctx.fillText(String(i), x + Math.sin(angle) * r * 0.76, y - Math.cos(angle) * r * 0.76 + 5);
}
gaugeNeedle(ctx, x, y, r, (feet % 1000) / 1000 * Math.PI * 2, "#8dffb8");
ctx.save();
ctx.translate(x, y);
ctx.rotate((feet % 10000) / 10000 * Math.PI * 2);
ctx.strokeStyle = "#8dffb8";
ctx.lineWidth = 7;
ctx.beginPath();
ctx.moveTo(0, 0);
ctx.lineTo(0, -r * 0.46);
ctx.stroke();
ctx.restore();
}

function drawAttitudeGauge(ctx, x, y, r, plane) {
ctx.save();
ctx.beginPath();
ctx.arc(x, y, r, 0, Math.PI * 2);
ctx.clip();
ctx.translate(x, y);
ctx.rotate(-plane.roll);
const pitchShift = plane.pitch * r * 1.15;
ctx.fillStyle = "#31579e";
ctx.fillRect(-r * 1.4, -r * 1.4 + pitchShift, r * 2.8, r * 1.4);
ctx.fillStyle = "#7a4a2e";
ctx.fillRect(-r * 1.4, pitchShift, r * 2.8, r * 1.4);
ctx.fillStyle = "#ffe9c4";
ctx.fillRect(-r * 1.4, pitchShift - 1.6, r * 2.8, 3.2);
ctx.restore();
ctx.strokeStyle = "#f2a541";
ctx.lineWidth = 3.4;
ctx.beginPath();
ctx.arc(x, y, r, 0, Math.PI * 2);
ctx.stroke();
ctx.strokeStyle = "#ffd166";
ctx.lineWidth = 5;
ctx.lineCap = "round";
ctx.beginPath();
ctx.moveTo(x - r * 0.62, y);
ctx.lineTo(x - r * 0.18, y);
ctx.lineTo(x, y + r * 0.14);
ctx.lineTo(x + r * 0.18, y);
ctx.lineTo(x + r * 0.62, y);
ctx.stroke();
ctx.fillStyle = "#ffd9a0";
ctx.font = "bold " + Math.max(11, r * 0.22) + "px Georgia, serif";
ctx.textAlign = "center";
ctx.fillText("ATTITUDE", x, y + r + 20);
}

function drawCompassCard(ctx, x, y, r, plane) {
ctx.save();
ctx.translate(x, y);
ctx.rotate(-plane.yaw);
ctx.textAlign = "center";
ctx.font = "bold " + Math.max(13, r * 0.34) + "px Georgia, serif";
const points = [["N", 0], ["E", Math.PI / 2], ["S", Math.PI], ["W", -Math.PI / 2]];
for (const [letter, angle] of points) {
ctx.fillStyle = letter === "N" ? "#ff9a4d" : "#dfe9ff";
ctx.fillText(letter, Math.sin(angle) * r * 0.68, -Math.cos(angle) * r * 0.68 + 6);
}
ctx.restore();
ctx.fillStyle = "#ffd166";
ctx.beginPath();
ctx.moveTo(x - 8, y - r + 2);
ctx.lineTo(x + 8, y - r + 2);
ctx.lineTo(x, y - r + 18);
ctx.closePath();
ctx.fill();
}

function drawFuelAndHull(ctx, x, y, width, plane) {
bar(ctx, x, y, width, "FUEL", plane.fuel / 100, plane.fuel < 22 ? "#ff6b6b" : "#ffb340");
bar(ctx, x, y + 44, width, "HULL", Math.max(0, 100 - plane.damage) / 100, plane.damage > 55 ? "#ff6b6b" : "#8dffb8");
}

function bar(ctx, x, y, width, label, fraction, colour) {
ctx.textAlign = "left";
ctx.fillStyle = "#ffe2b4";
ctx.font = "bold 15px Georgia, serif";
ctx.fillText(label, x, y - 6);
ctx.fillStyle = "rgba(255,255,255,.14)";
ctx.beginPath();
ctx.roundRect(x, y, width, 16, 8);
ctx.fill();
ctx.fillStyle = colour;
ctx.beginPath();
ctx.roundRect(x, y, width * Math.max(0, Math.min(1, fraction)), 16, 8);
ctx.fill();
}

function drawThrottleLever(ctx, x, y, height, throttle) {
ctx.strokeStyle = "rgba(255,220,170,.8)";
ctx.lineWidth = 5;
ctx.lineCap = "round";
ctx.beginPath();
ctx.moveTo(x, y);
ctx.lineTo(x, y + height);
ctx.stroke();
const knobY = y + height * (1 - throttle);
ctx.fillStyle = "#f2a541";
ctx.strokeStyle = "#ffe9c4";
ctx.lineWidth = 2.4;
ctx.beginPath();
ctx.arc(x, knobY, 15, 0, Math.PI * 2);
ctx.fill();
ctx.stroke();
ctx.fillStyle = "#ffe2b4";
ctx.font = "bold 15px Georgia, serif";
ctx.textAlign = "center";
ctx.fillText("THROTTLE", x, y + height + 26);
ctx.fillText(Math.round(throttle * 100) + "%", x, y - 12);
}

function drawChaseTapes(ctx, w, h, plane) {
panelBox(ctx, 22, h - 92, 300, 70, 14);
bar(ctx, 40, h - 62, 170, "FUEL", plane.fuel / 100, "#ffb340");
ctx.fillStyle = "#ffe2b4";
ctx.font = "bold 17px Georgia, serif";
ctx.textAlign = "left";
ctx.fillText("THR " + Math.round(plane.throttle * 100) + "%", 228, h - 46);
panelBox(ctx, w - 322, h - 92, 300, 70, 14);
bar(ctx, w - 304, h - 62, 170, "HULL", Math.max(0, 100 - plane.damage) / 100, "#8dffb8");
ctx.fillStyle = "#ffe2b4";
ctx.fillText(plane.stalled ? "STALL!" : "C = COCKPIT", w - 118, h - 46);
}

function drawWarnings(ctx, w, h, plane, time) {
ctx.textAlign = "center";
if (plane.stalled && Math.sin(time * 9) > -0.2) {
banner(ctx, w / 2, h * 0.24, "STALL — NOSE DOWN · ADD POWER", "#ff5252");
} else if (plane.speed > OVERSPEED) {
banner(ctx, w / 2, h * 0.24, "OVERSPEED — HULL STRAIN", "#ff9a4d");
} else if (plane.fuel < 18 && plane.fuel > 0) {
banner(ctx, w / 2, h * 0.24, "LOW FUEL — LAND TO REFUEL", "#ffd166");
} else if (plane.fuel <= 0) {
banner(ctx, w / 2, h * 0.24, "ENGINE STARVED — GLIDE TO THE RUNWAY", "#ff6b6b");
}
}

function banner(ctx, cx, y, text, colour) {
ctx.font = "bold 30px Georgia, serif";
const width = ctx.measureText(text).width + 56;
panelBox(ctx, cx - width / 2, y - 38, width, 56, 16);
ctx.fillStyle = colour;
ctx.textAlign = "center";
ctx.fillText(text, cx, y);
}

export const MENU_BUTTONS = [
{ mission: 0, x: 0.5, y: 0.52, width: 560, height: 62 },
{ mission: 1, x: 0.5, y: 0.635, width: 560, height: 62 },
{ mission: 2, x: 0.5, y: 0.75, width: 560, height: 62 },
];

export function drawMenu(ctx, w, h, missions, time) {
ctx.save();
const shade = ctx.createLinearGradient(0, 0, 0, h);
shade.addColorStop(0, "rgba(5,7,28,.18)");
shade.addColorStop(0.55, "rgba(5,7,28,.42)");
shade.addColorStop(1, "rgba(5,7,28,.78)");
ctx.fillStyle = shade;
ctx.fillRect(0, 0, w, h);
ctx.textAlign = "center";
ctx.shadowColor = "rgba(255,140,60,.8)";
ctx.shadowBlur = 26;
ctx.fillStyle = "#ffe9c4";
ctx.font = "bold 84px Georgia, serif";
ctx.fillText("NIGHT FERRY", w / 2, h * 0.2);
ctx.shadowBlur = 0;
ctx.fillStyle = "#ffd166";
ctx.font = "italic bold 34px Georgia, serif";
ctx.fillText("— Dusk Courier —", w / 2, h * 0.275);
ctx.fillStyle = "rgba(255,240,220,.94)";
ctx.font = "21px Georgia, serif";
ctx.fillText("Fly the teal-and-amber courier through numbered rings, past the lighthouse,", w / 2, h * 0.345);
ctx.fillText("and home to the floodlit runway before the fuel runs dry.", w / 2, h * 0.385);
missions.forEach((mission, i) => {
const button = MENU_BUTTONS[i];
const x = w * button.x - button.width / 2;
const y = h * button.y - button.height / 2;
panelBox(ctx, x, y, button.width, button.height, 16);
ctx.fillStyle = "#ffe9c4";
ctx.font = "bold 27px Georgia, serif";
ctx.fillText(mission.title, w / 2, y + 40);
});
ctx.fillStyle = "rgba(255,233,196,.92)";
ctx.font = "bold 19px Georgia, serif";
ctx.fillText("WASD / arrows fly · Shift / Ctrl throttle · C cockpit-chase · SPACE drop · R reset · ESC menu", w / 2, h * 0.885);
ctx.fillText("Click a sortie, or press 1 · 2 · 3", w / 2, h * 0.925);
ctx.restore();
}

export function drawEndBanner(ctx, w, h, plane, score, missionState) {
ctx.save();
ctx.fillStyle = "rgba(4,6,24,.34)";
ctx.fillRect(0, 0, w, h);
const landed = plane.landed;
const cx = w / 2;
panelBox(ctx, cx - 340, h * 0.22, 680, h * 0.52, 24, 0.66);
ctx.textAlign = "center";
ctx.font = "bold 72px Georgia, serif";
ctx.fillStyle = landed ? "#52ff8a" : "#ff5252";
ctx.shadowColor = landed ? "rgba(60,255,140,.7)" : "rgba(255,60,60,.7)";
ctx.shadowBlur = 24;
ctx.fillText(landed ? "LANDED ✓" : "CRASHED ✕", cx, h * 0.345);
ctx.shadowBlur = 0;
ctx.fillStyle = "#ffe9c4";
ctx.font = "22px Georgia, serif";
let homeLine = "The night claimed another courier. The lighthouse keeps watch.";
if (landed && score && score.dropScore > 40) homeLine = "The ferry is home. Fuel topped up, parcel delivered.";
else if (landed && missionState.mission.dropTarget && missionState.parcelDropped) homeLine = "The ferry is home. Fuel topped up; the parcel went wide.";
else if (landed && missionState.mission.dropTarget) homeLine = "The ferry is home. Fuel topped up; the parcel is still aboard.";
else if (landed) homeLine = "The ferry is home. Fuel topped up, logbook signed.";
ctx.fillText(homeLine, cx, h * 0.405);
if (score) {
ctx.font = "bold 23px Georgia, serif";
ctx.fillStyle = "#dfe9ff";
const lines = [
"Rings " + score.ringBonus + "   ·   Time " + score.timeBonus + "   ·   Fuel " + score.fuelBonus,
"Hull " + score.hullBonus + "   ·   Parcel " + score.dropScore + "   ·   Landing " + score.landingQuality,
];
ctx.fillText(lines[0], cx, h * 0.475);
ctx.fillText(lines[1], cx, h * 0.525);
ctx.fillStyle = "#ffd166";
ctx.font = "bold 44px Georgia, serif";
ctx.fillText("SCORE " + score.total, cx, h * 0.615);
}
ctx.fillStyle = "rgba(255,233,196,.95)";
ctx.font = "bold 21px Georgia, serif";
ctx.fillText("R fly again · ESC choose another sortie", cx, h * 0.7);
ctx.restore();
}

export function drawToast(ctx, w, h, text) {
if (!text) return;
banner(ctx, w / 2, h * 0.68, text, "#8dffb8");
}
