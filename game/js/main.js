// Night Ferry — Dusk Courier. Game loop, state machine and mission flow.

import { MISSIONS, freshMissionState, currentObjective, checkRingPass, scoreSortie } from "./missions.js";
import { freshPlane, stepFlight, landingQualityScore } from "./physics.js";
import { terrainHeight } from "./world.js";
import { makeCamera, drawSkyAndSea, drawTerrain, drawRunway, drawTownAndLighthouse, drawMissionRings, drawParcel, drawDropGuide } from "./render.js";
import { drawChasePlane, drawCockpitFrame } from "./aircraft.js";
import { drawHud, drawMenu, drawEndBanner, drawToast, MENU_BUTTONS } from "./hud.js";
import { createInput } from "./input.js";
import { createAudio } from "./audio.js";

const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");
const audio = createAudio();
const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");
if (shotMode) document.getElementById("hint").style.display = "none";

let mode = "menu";
let view = "cockpit";
let missionIndex = 0;
let plane = freshPlane(MISSIONS[0].start);
let missionState = freshMissionState(MISSIONS[0]);
let finalScore = null;
let toast = "";
let toastUntil = 0;
let elapsedClock = 0;
let lastTimestamp = performance.now();

const input = createInput(canvas, {
onKey(key) {
audio.ensureStarted();
if (mode === "menu" && ["1", "2", "3"].includes(key)) startMission(Number(key) - 1);
else if (key === "c" && mode !== "menu") view = view === "cockpit" ? "chase" : "cockpit";
else if (key === "r" && mode !== "menu") startMission(missionIndex);
else if (key === "escape") { mode = "menu"; audio.updateEngine(0, 0, false); }
else if (key === " " && mode === "flying") dropParcel();
else if (key === "enter" && mode === "menu") startMission(0);
},
onClick(x, y) {
audio.ensureStarted();
if (mode !== "menu") return;
for (const button of MENU_BUTTONS) {
const bx = canvas.width * button.x - button.width / 2;
const by = canvas.height * button.y - button.height / 2;
if (x >= bx && x <= bx + button.width && y >= by && y <= by + button.height) startMission(button.mission);
}
},
onWheel(delta) {
if (mode === "flying") plane.throttle = Math.max(0, Math.min(1, plane.throttle + delta));
},
});

function startMission(index) {
missionIndex = index;
plane = freshPlane(MISSIONS[index].start);
missionState = freshMissionState(MISSIONS[index]);
finalScore = null;
toast = MISSIONS[index].brief;
toastUntil = elapsedClock + 5;
mode = "flying";
view = index === 2 ? "cockpit" : "chase";
audio.ensureStarted();
}

function dropParcel() {
const target = missionState.mission.dropTarget;
if (!target || missionState.parcelDropped || missionState.nextRing < missionState.mission.rings.length) {
showToast(target ? "Thread the lighthouse rings first" : "No parcel on this sortie");
return;
}
missionState.parcelDropped = true;
missionState.parcel = { x: plane.x, y: plane.y - 3, z: plane.z, vx: Math.sin(plane.yaw) * plane.speed * 0.7, vz: -Math.cos(plane.yaw) * plane.speed * 0.7, vy: 0, landed: false };
showToast("Parcel away!");
audio.chime([660, 880]);
}

function showToast(text) {
toast = text;
toastUntil = elapsedClock + 3.2;
}

function updateParcel(dt) {
const parcel = missionState.parcel;
if (!parcel || parcel.landed) return;
parcel.vy -= 9.8 * dt * 0.55;
parcel.x += parcel.vx * dt;
parcel.z += parcel.vz * dt;
parcel.y += parcel.vy * dt;
const wind = missionState.mission.wind;
parcel.vx += (wind.x * 0.7 - parcel.vx * 0.7) * dt;
parcel.vz += (wind.z * 0.7 - parcel.vz * 0.7) * dt;
const ground = Math.max(terrainHeight(parcel.x, parcel.z), 2);
if (parcel.y <= ground + 2) {
parcel.y = ground + 2;
parcel.landed = true;
const target = missionState.mission.dropTarget;
const miss = Math.hypot(parcel.x - target.x, parcel.z - target.z);
missionState.dropScore = miss < target.radius ? Math.round(420 - miss * 3) : 40;
showToast(miss < target.radius ? "Parcel on the pier! +" + missionState.dropScore : "Parcel splashed wide of the pier");
audio.chime(miss < target.radius ? [784, 988, 1175] : [392, 330]);
}
}

function updateFlight(dt) {
missionState.elapsed += dt;
const controls = input.readControls();
stepFlight(plane, controls, missionState.mission.wind, dt);
updateParcel(dt);
const passed = checkRingPass(missionState, plane);
if (passed) {
showToast("Ring " + passed.ringNumber + (passed.centred ? " — dead centre! ✦" : " threaded ✓"));
audio.chime(passed.centred ? [880, 1175, 1568] : [740, 988]);
}
if (plane.landed || plane.crashed) {
mode = "ended";
finalScore = scoreSortie(missionState, plane, landingQualityScore(plane));
if (plane.landed) audio.chime([523, 659, 784, 1047]);
else audio.thud();
audio.updateEngine(0, 0, false);
}
audio.updateEngine(plane.throttle, plane.speed, mode === "flying");
}

function menuBackdropPose(time) {
const angle = time * 0.045;
plane = freshPlane({ x: Math.cos(angle) * 1500 + 200, y: 360, z: Math.sin(angle) * 1500 - 500, yaw: -angle + Math.PI, pitch: 0, speed: 58, throttle: 0.62 });
plane.roll = 0.28;
missionState = freshMissionState(MISSIONS[0]);
missionState.nextRing = 1;
view = "chase";
}

function drawScene(time) {
const w = canvas.width;
const h = canvas.height;
const camera = makeCamera(plane, view, input);
const shake = plane.buffet * 5;
ctx.save();
if (shake > 0.2) ctx.translate(Math.sin(time * 47) * shake, Math.cos(time * 39) * shake);
drawSkyAndSea(ctx, w, h, camera, time);
drawTerrain(ctx, w, h, camera);
drawRunway(ctx, w, h, camera, time);
drawTownAndLighthouse(ctx, w, h, camera, time);
drawMissionRings(ctx, w, h, camera, missionState, plane, time);
drawDropGuide(ctx, w, h, camera, missionState, plane, time);
drawParcel(ctx, w, h, camera, missionState.parcel);
if (view === "chase") drawChasePlane(ctx, w / 2, h * 0.58, Math.min(w, h) / 760, plane, time);
else drawCockpitFrame(ctx, w, h, plane);
ctx.restore();
if (mode === "menu") {
drawMenu(ctx, w, h, MISSIONS, time);
return;
}
const objective = mode === "ended" ? null : currentObjective(missionState);
drawHud(ctx, w, h, plane, missionState, objective, view, time);
if (elapsedClock < toastUntil && mode === "flying") drawToast(ctx, w, h, toast);
if (mode === "ended") drawEndBanner(ctx, w, h, plane, finalScore, missionState);
}

function applyShotPreset(shot) {
mode = "flying";
if (shot === "1") {
missionIndex = 2;
missionState = freshMissionState(MISSIONS[2]);
missionState.nextRing = 2;
missionState.elapsed = 74;
plane = freshPlane({ x: 1080, y: 130, z: 1100, yaw: 0.06, pitch: -0.05, speed: 54, throttle: 0.48 });
view = "cockpit";
} else if (shot === "2") {
missionIndex = 0;
missionState = freshMissionState(MISSIONS[0]);
missionState.nextRing = 1;
missionState.elapsed = 96;
plane = freshPlane({ x: -80, y: 355, z: 780, yaw: 0.16, pitch: 0.03, speed: 61, throttle: 0.66 });
plane.roll = 0.52;
plane.rollInput = 0.7;
view = "chase";
} else if (shot === "3") {
missionIndex = 1;
missionState = freshMissionState(MISSIONS[1]);
missionState.nextRing = 4;
missionState.elapsed = 132;
plane = freshPlane({ x: -760, y: 315, z: -700, yaw: -0.42, pitch: -0.17, speed: 57, throttle: 0.6 });
plane.roll = -0.34;
plane.rollInput = -0.6;
view = "chase";
} else if (shot === "4") {
missionIndex = 2;
missionState = freshMissionState(MISSIONS[2]);
missionState.nextRing = 2;
missionState.elapsed = 148;
plane = freshPlane({ x: 1152, y: 9.2, z: -60, yaw: 0.01, pitch: 0.01, speed: 34, throttle: 0.08 });
plane.landed = true;
plane.fuel = 71;
plane.verticalSpeed = -1.8;
finalScore = scoreSortie(missionState, plane, landingQualityScore(plane));
mode = "ended";
view = "chase";
}
toastUntil = 0;
}

if (shotMode) applyShotPreset(shotMode);

function frame(timestamp) {
const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
lastTimestamp = timestamp;
elapsedClock += dt;
if (!shotMode) {
if (mode === "menu") menuBackdropPose(elapsedClock);
else if (mode === "flying") updateFlight(dt);
}
drawScene(elapsedClock + 12);
requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
