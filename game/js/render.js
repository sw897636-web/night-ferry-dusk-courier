// True-3D projection onto Canvas 2D: sky, sea, painter-sorted terrain,
// the floodlit runway, lighthouse beam, town lights and mission rings.

import { WORLD, STARS, TOWN_LIGHTS, RUNWAY_LIGHTS, terrainHeight } from "./world.js";
import { wrapAngle } from "./physics.js";

export function makeCamera(plane, view, input) {
if (view === "cockpit") {
return { x: plane.x, y: plane.y + 2.4, z: plane.z, yaw: plane.yaw + input.lookYaw, pitch: plane.pitch + input.lookPitch, roll: plane.roll * 0.88 };
}
const back = 46;
const bx = plane.x - Math.sin(plane.yaw) * back;
const bz = plane.z + Math.cos(plane.yaw) * back;
return { x: bx, y: plane.y + 13 - plane.pitch * 18, z: bz, yaw: plane.yaw + input.lookYaw * 0.55, pitch: plane.pitch * 0.72 + input.lookPitch * 0.5 - 0.05, roll: plane.roll * 0.45 };
}

export function projectPoint(camera, w, h, x, y, z) {
let dx = x - camera.x;
let dy = y - camera.y;
let dz = z - camera.z;
const cy = Math.cos(-camera.yaw);
const sy = Math.sin(-camera.yaw);
let rx = dx * cy - dz * sy;
let rz = dx * sy + dz * cy;
const cp = Math.cos(camera.pitch);
const sp = Math.sin(camera.pitch);
let ry = dy * cp + rz * sp;
let depth = -dy * sp + rz * cp;
const forward = -depth;
const cr = Math.cos(-camera.roll);
const sr = Math.sin(-camera.roll);
const sx = rx * cr - ry * sr;
const syv = rx * sr + ry * cr;
const focal = h * 0.92;
if (forward < 1.5) return null;
return { x: w / 2 + sx / forward * focal, y: h / 2 - syv / forward * focal, depth: forward, scale: focal / forward };
}

function horizonY(camera, h) {
return h / 2 + Math.tan(camera.pitch) * h * 0.92;
}

export function drawSkyAndSea(ctx, w, h, camera, time) {
const horizon = Math.max(-h * 0.4, Math.min(h * 1.25, horizonY(camera, h)));
const sky = ctx.createLinearGradient(0, 0, 0, Math.max(horizon, 1));
sky.addColorStop(0, "#05071f");
sky.addColorStop(0.42, "#191544");
sky.addColorStop(0.72, "#4b2560");
sky.addColorStop(0.92, "#b34a4e");
sky.addColorStop(1, "#ff9a4d");
ctx.fillStyle = sky;
ctx.fillRect(0, 0, w, Math.max(0, horizon));
drawSunsetGlow(ctx, w, h, camera, horizon);
drawStarsAndMoon(ctx, w, h, camera, horizon, time);
const sea = ctx.createLinearGradient(0, horizon, 0, h);
sea.addColorStop(0, "#7a3b55");
sea.addColorStop(0.14, "#2c2a5e");
sea.addColorStop(0.5, "#101d45");
sea.addColorStop(1, "#060d2b");
ctx.fillStyle = sea;
ctx.fillRect(0, Math.max(0, horizon), w, h - Math.max(0, horizon));
drawSeaGlitter(ctx, w, h, camera, horizon, time);
return horizon;
}

function drawSunsetGlow(ctx, w, h, camera, horizon) {
const rel = wrapAngle(WORLD.sunsetAzimuth - camera.yaw);
if (Math.abs(rel) > 1.5) return;
const x = w / 2 + Math.tan(rel) * h * 0.92;
const glow = ctx.createRadialGradient(x, horizon, 8, x, horizon, w * 0.46);
glow.addColorStop(0, "rgba(255,190,105,.95)");
glow.addColorStop(0.18, "rgba(255,120,64,.55)");
glow.addColorStop(0.55, "rgba(190,64,92,.18)");
glow.addColorStop(1, "rgba(120,40,90,0)");
ctx.fillStyle = glow;
ctx.fillRect(0, 0, w, h);
ctx.fillStyle = "#ffd9a0";
ctx.beginPath();
ctx.arc(x, horizon - 6, 26, 0, Math.PI * 2);
ctx.fill();
}

function drawStarsAndMoon(ctx, w, h, camera, horizon, time) {
ctx.save();
for (const star of STARS) {
const rel = wrapAngle(star.azimuth - camera.yaw);
if (Math.abs(rel) > 1.15) continue;
const x = w / 2 + Math.tan(rel) * h * 0.92;
const y = horizon - Math.tan(star.elevation + camera.pitch) * h * 0.92;
if (y < 0 || y > horizon - 24) continue;
ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(time * 1.4 + star.twinkle));
ctx.fillStyle = "#eef1ff";
ctx.beginPath();
ctx.arc(x, y, star.size, 0, Math.PI * 2);
ctx.fill();
}
ctx.globalAlpha = 1;
const moonRel = wrapAngle(2.25 - camera.yaw);
if (Math.abs(moonRel) < 1.1) {
const mx = w / 2 + Math.tan(moonRel) * h * 0.92;
const my = horizon - Math.tan(0.52 + camera.pitch) * h * 0.92;
const halo = ctx.createRadialGradient(mx, my, 4, mx, my, 72);
halo.addColorStop(0, "rgba(240,244,255,.75)");
halo.addColorStop(1, "rgba(200,210,255,0)");
ctx.fillStyle = halo;
ctx.beginPath();
ctx.arc(mx, my, 72, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "#f4f6ff";
ctx.beginPath();
ctx.arc(mx, my, 21, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "rgba(190,198,230,.55)";
ctx.beginPath();
ctx.arc(mx - 7, my + 4, 4.5, 0, Math.PI * 2);
ctx.arc(mx + 8, my - 7, 3.4, 0, Math.PI * 2);
ctx.fill();
}
ctx.restore();
}

function drawSeaGlitter(ctx, w, h, camera, horizon, time) {
ctx.save();
const rel = wrapAngle(WORLD.sunsetAzimuth - camera.yaw);
const sunX = w / 2 + Math.tan(Math.max(-1.2, Math.min(1.2, rel))) * h * 0.92;
for (let i = 0; i < 90; i++) {
const t = i / 90;
const y = horizon + 6 + t * t * (h - horizon);
const spread = 18 + t * w * 0.24;
const offset = Math.sin(i * 37.7 + time * 1.7) * spread;
ctx.globalAlpha = 0.05 + t * 0.34;
ctx.strokeStyle = i % 3 ? "#ffb36b" : "#ffe6bb";
ctx.lineWidth = 1 + t * 2.4;
ctx.beginPath();
ctx.moveTo(sunX + offset - 12 - t * 46, y);
ctx.lineTo(sunX + offset + 12 + t * 46, y);
ctx.stroke();
}
ctx.globalAlpha = 0.16;
ctx.strokeStyle = "#9fb8ff";
for (let i = 0; i < 46; i++) {
const y = horizon + 14 + ((i * 53 + time * 22) % Math.max(40, h - horizon));
const x = (i * 211) % w;
ctx.beginPath();
ctx.moveTo(x, y);
ctx.lineTo(x + 24 + (i % 5) * 9, y);
ctx.stroke();
}
ctx.restore();
}

const TERRAIN_STEP = 210;
const TERRAIN_EXTENT = 3780;

export function drawTerrain(ctx, w, h, camera) {
const quads = [];
for (let gx = -TERRAIN_EXTENT; gx < TERRAIN_EXTENT; gx += TERRAIN_STEP) {
for (let gz = -TERRAIN_EXTENT; gz < TERRAIN_EXTENT; gz += TERRAIN_STEP) {
const corners = [
[gx, gz], [gx + TERRAIN_STEP, gz], [gx + TERRAIN_STEP, gz + TERRAIN_STEP], [gx, gz + TERRAIN_STEP],
];
const heights = corners.map(([x, z]) => terrainHeight(x, z));
const avg = heights.reduce((a, b) => a + b, 0) / 4;
if (avg < -6) continue;
const projected = corners.map(([x, z], i) => projectPoint(camera, w, h, x, Math.max(heights[i], -2), z));
if (projected.some((p) => !p)) continue;
const depth = projected.reduce((a, p) => a + p.depth, 0) / 4;
if (depth > 6200) continue;
const xs = projected.map((p) => p.x);
const ys = projected.map((p) => p.y);
if (Math.max(...xs) - Math.min(...xs) > w * 1.6 || Math.max(...ys) - Math.min(...ys) > h * 1.6) continue;
quads.push({ projected, avg, depth, slope: Math.max(...heights) - Math.min(...heights) });
}
}
quads.sort((a, b) => b.depth - a.depth);
for (const quad of quads) {
ctx.fillStyle = terrainColour(quad.avg, quad.slope, quad.depth);
ctx.beginPath();
quad.projected.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
ctx.closePath();
ctx.fill();
}
}

function terrainColour(height, slope, depth) {
const fog = Math.min(0.62, depth / 7600);
let rgb;
if (height < 3) rgb = [104, 78, 66];
else if (height < 34) rgb = [38, 96, 84];
else if (height < 105) rgb = [32, 78, 84];
else if (height < 205) rgb = [52, 58, 108];
else rgb = [98, 86, 140];
const shade = Math.max(0.55, 1 - slope / 260);
const fogRgb = [66, 38, 84];
const mixed = rgb.map((v, i) => Math.round((v * shade) * (1 - fog) + fogRgb[i] * fog));
return "rgb(" + mixed.join(",") + ")";
}

export function drawRunway(ctx, w, h, camera, time) {
const r = WORLD.runway;
const corners = [
[r.x - r.halfWidth, r.zSouth], [r.x + r.halfWidth, r.zSouth],
[r.x + r.halfWidth, r.zNorth], [r.x - r.halfWidth, r.zNorth],
].map(([x, z]) => projectPoint(camera, w, h, x, r.elevation + 0.6, z));
if (corners.every(Boolean)) {
ctx.fillStyle = "#151a2e";
ctx.strokeStyle = "rgba(255,220,160,.85)";
ctx.lineWidth = 2;
ctx.beginPath();
corners.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
ctx.closePath();
ctx.fill();
ctx.stroke();
}
for (let z = r.zSouth - 60; z > r.zNorth + 40; z -= 110) {
const a = projectPoint(camera, w, h, r.x, r.elevation + 1, z);
const b = projectPoint(camera, w, h, r.x, r.elevation + 1, z - 52);
if (!a || !b) continue;
ctx.strokeStyle = "rgba(255,244,214,.92)";
ctx.lineWidth = Math.max(1, a.scale * 2.4);
ctx.beginPath();
ctx.moveTo(a.x, a.y);
ctx.lineTo(b.x, b.y);
ctx.stroke();
}
drawFloodlightPools(ctx, w, h, camera);
for (const light of RUNWAY_LIGHTS) {
const p = projectPoint(camera, w, h, light.x, light.y, light.z);
if (!p || p.depth > 5200) continue;
const pulse = light.approach ? 0.65 + 0.35 * Math.sin(time * 5 - light.z * 0.01) : 1;
glowDot(ctx, p.x, p.y, Math.max(2, p.scale * 7), light.colour, 0.9 * pulse);
}
drawThresholdNumbers(ctx, w, h, camera);
}

function drawFloodlightPools(ctx, w, h, camera) {
const r = WORLD.runway;
for (let z = r.zSouth; z >= r.zNorth; z -= 300) {
for (const side of [-1, 1]) {
const p = projectPoint(camera, w, h, r.x + side * (r.halfWidth + 16), r.elevation + 1, z);
if (!p) continue;
const radius = Math.max(8, Math.min(190, p.scale * 58));
const pool = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, radius);
pool.addColorStop(0, "rgba(255,196,110,.26)");
pool.addColorStop(1, "rgba(255,160,70,0)");
ctx.fillStyle = pool;
ctx.beginPath();
ctx.ellipse(p.x, p.y, radius, radius * 0.32, 0, 0, Math.PI * 2);
ctx.fill();
}
}
}

function drawThresholdNumbers(ctx, w, h, camera) {
const r = WORLD.runway;
const p = projectPoint(camera, w, h, r.x, r.elevation + 2, r.zSouth - 110);
if (!p || p.depth > 2600) return;
ctx.save();
ctx.fillStyle = "rgba(255,246,220,.95)";
ctx.font = "bold " + Math.min(28, Math.max(9, p.scale * 27)) + "px Georgia, serif";
ctx.textAlign = "center";
ctx.fillText("36", p.x, p.y);
ctx.restore();
}

export function drawTownAndLighthouse(ctx, w, h, camera, time) {
for (const light of TOWN_LIGHTS) {
const p = projectPoint(camera, w, h, light.x, light.y, light.z);
if (!p || p.depth > 5600) continue;
glowDot(ctx, p.x, p.y, Math.max(1.4, p.scale * 4.2), light.warm > 0.3 ? "#ffc978" : "#bcd2ff", 0.85);
}
drawLighthouse(ctx, w, h, camera, time);
drawPierTarget(ctx, w, h, camera, time);
}

function drawLighthouse(ctx, w, h, camera, time) {
const base = WORLD.lighthouse;
const groundY = Math.max(terrainHeight(base.x, base.z), 4);
const bottom = projectPoint(camera, w, h, base.x, groundY, base.z);
const top = projectPoint(camera, w, h, base.x, groundY + 74, base.z);
if (!bottom || !top) return;
const half = Math.max(3, bottom.scale * 13);
ctx.fillStyle = "#e8e2d4";
ctx.beginPath();
ctx.moveTo(bottom.x - half, bottom.y);
ctx.lineTo(top.x - half * 0.62, top.y);
ctx.lineTo(top.x + half * 0.62, top.y);
ctx.lineTo(bottom.x + half, bottom.y);
ctx.closePath();
ctx.fill();
ctx.fillStyle = "#c7433c";
for (let i = 0; i < 3; i++) {
const t0 = i / 3;
const t1 = t0 + 0.16;
const y0 = bottom.y + (top.y - bottom.y) * t0;
const y1 = bottom.y + (top.y - bottom.y) * t1;
const w0 = half * (1 - t0 * 0.36);
const w1 = half * (1 - t1 * 0.36);
ctx.beginPath();
ctx.moveTo(bottom.x - w0, y0);
ctx.lineTo(top.x - w1, y1);
ctx.lineTo(top.x + w1, y1);
ctx.lineTo(bottom.x + w0, y0);
ctx.closePath();
ctx.fill();
}
const lampY = top.y - Math.max(4, top.scale * 9);
glowDot(ctx, top.x, lampY, Math.max(10, top.scale * 30), "#ffe9a8", 1);
const beamAngle = time * 0.55;
for (const flip of [0, Math.PI]) {
const endX = base.x + Math.sin(beamAngle + flip) * 1500;
const endZ = base.z - Math.cos(beamAngle + flip) * 1500;
const end = projectPoint(camera, w, h, endX, groundY + 46, endZ);
if (!end) continue;
const beam = ctx.createLinearGradient(top.x, lampY, end.x, end.y);
beam.addColorStop(0, "rgba(255,236,170,.42)");
beam.addColorStop(1, "rgba(255,236,170,0)");
ctx.fillStyle = beam;
ctx.beginPath();
ctx.moveTo(top.x, lampY);
ctx.lineTo(end.x, end.y - Math.max(6, end.scale * 42));
ctx.lineTo(end.x, end.y + Math.max(6, end.scale * 42));
ctx.closePath();
ctx.fill();
}
}

function drawPierTarget(ctx, w, h, camera, time) {
const pier = WORLD.pier;
const centre = projectPoint(camera, w, h, pier.x, 8, pier.z);
if (!centre || centre.depth > 4200) return;
ctx.save();
ctx.strokeStyle = "rgba(255,214,130,.9)";
ctx.lineWidth = Math.max(1.5, centre.scale * 3);
for (const radius of [95, 58, 24]) {
ctx.beginPath();
for (let i = 0; i <= 36; i++) {
const a = i / 36 * Math.PI * 2;
const p = projectPoint(camera, w, h, pier.x + Math.cos(a) * radius, 8, pier.z + Math.sin(a) * radius);
if (!p) continue;
i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
}
ctx.stroke();
}
ctx.restore();
}

export function drawDropGuide(ctx, w, h, camera, missionState, plane, time) {
const target = missionState.mission.dropTarget;
if (!target || missionState.parcelDropped || missionState.nextRing < missionState.mission.rings.length) return;
const wind = missionState.mission.wind;
const fallTime = Math.sqrt(2 * Math.max(24, plane.y - 10) / 5.39);
const driftSeconds = Math.max(0, fallTime - (1 - Math.exp(-0.7 * fallTime)) / 0.7);
const driftX = wind.x * driftSeconds;
const driftZ = wind.z * driftSeconds;
const from = projectPoint(camera, w, h, target.x, 10, target.z);
const to = projectPoint(camera, w, h, target.x + driftX, 10, target.z + driftZ);
if (!from || !to || from.depth > 4200) return;
ctx.save();
ctx.strokeStyle = "rgba(255,209,102,.95)";
ctx.lineWidth = Math.max(2, from.scale * 3.4);
ctx.setLineDash([9, 7]);
ctx.lineDashOffset = -time * 26;
ctx.beginPath();
ctx.moveTo(from.x, from.y);
ctx.lineTo(to.x, to.y);
ctx.stroke();
ctx.setLineDash([]);
const arm = Math.max(8, from.scale * 15);
ctx.lineWidth = Math.max(2.5, from.scale * 4);
ctx.beginPath();
ctx.moveTo(to.x - arm, to.y - arm * 0.55);
ctx.lineTo(to.x + arm, to.y + arm * 0.55);
ctx.moveTo(to.x + arm, to.y - arm * 0.55);
ctx.lineTo(to.x - arm, to.y + arm * 0.55);
ctx.stroke();
ctx.font = "bold " + Math.max(13, Math.min(21, from.scale * 24)) + "px Georgia, serif";
ctx.textAlign = "center";
ctx.lineWidth = 4;
ctx.strokeStyle = "rgba(8,10,32,.9)";
ctx.fillStyle = "#ffd166";
const label = "WIND DRIFT — AIM UPWIND";
ctx.strokeText(label, to.x, to.y + arm + 24);
ctx.fillText(label, to.x, to.y + arm + 24);
ctx.restore();
}

export function drawMissionRings(ctx, w, h, camera, missionState, plane, time) {
const rings = missionState.mission.rings;
const drawn = [];
rings.forEach((ring, index) => {
const centre = projectPoint(camera, w, h, ring.x, ring.y, ring.z);
const done = index < missionState.nextRing;
if (centre && centre.depth > (done ? 540 : 185)) drawn.push({ ring, index, centre });
});
drawn.sort((a, b) => b.centre.depth - a.centre.depth);
for (const item of drawn) {
const isNext = item.index === missionState.nextRing;
const done = item.index < missionState.nextRing;
drawSingleRing(ctx, w, h, camera, item.ring, item.index, isNext, done, time);
}
}

function drawSingleRing(ctx, w, h, camera, ring, index, isNext, done, time) {
const pulse = isNext ? 1 + Math.sin(time * 4.2) * 0.055 : 1;
const radius = ring.radius * pulse;
ctx.save();
ctx.lineWidth = Math.max(2.5, (projectPoint(camera, w, h, ring.x, ring.y, ring.z)?.scale || 0.1) * (isNext ? 7 : 4.5));
ctx.strokeStyle = done ? "rgba(110,255,170,.5)" : isNext ? "#ffd166" : "rgba(140,220,255,.72)";
ctx.shadowColor = isNext ? "#ffb340" : "rgba(90,180,255,.7)";
ctx.shadowBlur = isNext ? 24 : 10;
ctx.beginPath();
let started = false;
for (let i = 0; i <= 44; i++) {
const a = i / 44 * Math.PI * 2;
const p = projectPoint(camera, w, h, ring.x + Math.cos(a) * radius, ring.y + Math.sin(a) * radius, ring.z);
if (!p) { started = false; continue; }
if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y);
}
ctx.stroke();
ctx.shadowBlur = 0;
const centre = projectPoint(camera, w, h, ring.x, ring.y, ring.z);
if (centre) {
const size = Math.max(17, Math.min(86, centre.scale * 52));
ctx.font = "bold " + size + "px Georgia, serif";
ctx.textAlign = "center";
ctx.textBaseline = "middle";
ctx.lineWidth = Math.max(3, size * 0.12);
ctx.strokeStyle = "rgba(8,10,32,.88)";
ctx.fillStyle = done ? "#8dffb8" : isNext ? "#ffe9a8" : "#cfeaff";
const label = done ? "✓" : String(index + 1);
ctx.strokeText(label, centre.x, centre.y);
ctx.fillText(label, centre.x, centre.y);
if (isNext) {
ctx.font = "bold " + Math.max(12, size * 0.34) + "px Georgia, serif";
ctx.fillStyle = "#ffd166";
ctx.strokeText("NEXT", centre.x, centre.y - size * 0.78);
ctx.fillText("NEXT", centre.x, centre.y - size * 0.78);
}
}
ctx.restore();
}

export function drawParcel(ctx, w, h, camera, parcel) {
if (!parcel) return;
const p = projectPoint(camera, w, h, parcel.x, parcel.y, parcel.z);
if (!p) return;
const s = Math.max(5, p.scale * 16);
ctx.fillStyle = "#b5793c";
ctx.strokeStyle = "#ffe0ae";
ctx.lineWidth = 2;
ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
ctx.strokeRect(p.x - s / 2, p.y - s / 2, s, s);
ctx.beginPath();
ctx.moveTo(p.x - s, p.y - s * 1.5);
ctx.quadraticCurveTo(p.x, p.y - s * 2.3, p.x + s, p.y - s * 1.5);
ctx.strokeStyle = "#ff8f6b";
ctx.stroke();
}

export function glowDot(ctx, x, y, radius, colour, alpha) {
ctx.save();
ctx.globalAlpha = alpha;
const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 2.6);
glow.addColorStop(0, "#ffffff");
glow.addColorStop(0.25, colour);
glow.addColorStop(1, "rgba(0,0,0,0)");
ctx.fillStyle = glow;
ctx.beginPath();
ctx.arc(x, y, radius * 2.6, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
