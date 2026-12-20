// Three courier sorties over the dusk archipelago. Each mission is a list
// of numbered checkpoint rings; the last sortie ends on the lit runway.

export const MISSIONS = [
{
id: "rings",
title: "1 · Numbered Rings at Dusk",
brief: "Thread rings 1-6 in order over the harbour, then land on the lit runway.",
start: { x: -350, y: 300, z: 1500, yaw: 0.18, pitch: 0, speed: 58, throttle: 0.62 },
wind: { x: 1.5, z: 0 },
rings: [
{ x: -120, y: 300, z: 820, radius: 62 },
{ x: 180, y: 340, z: 260, radius: 58 },
{ x: 430, y: 290, z: -330, radius: 55 },
{ x: 760, y: 380, z: -900, radius: 55 },
{ x: 1080, y: 330, z: -1420, radius: 58 },
{ x: 1150, y: 240, z: -1950, radius: 64 },
],
needsLanding: true,
},
{
id: "lighthouse",
title: "2 · Lighthouse Parcel Run",
brief: "Circle the lighthouse through rings 1-4, press SPACE to drop the parcel on the pier target, then land.",
start: { x: -500, y: 330, z: -350, yaw: -0.62, pitch: 0, speed: 56, throttle: 0.6 },
wind: { x: -2.5, z: 1 },
rings: [
{ x: -980, y: 300, z: -980, radius: 60 },
{ x: -1420, y: 350, z: -1420, radius: 56 },
{ x: -1780, y: 290, z: -1900, radius: 56 },
{ x: -1320, y: 250, z: -2050, radius: 60 },
],
dropTarget: { x: -1180, z: -1280, radius: 95 },
needsLanding: true,
},
{
id: "crosswind",
title: "3 · Crosswind Night Landing",
brief: "A stiff west wind pushes you off the centreline. Crab into it, flare late, and put her down gently.",
start: { x: 980, y: 260, z: 1750, yaw: 0.06, pitch: -0.04, speed: 52, throttle: 0.42 },
wind: { x: 9, z: 0 },
rings: [
{ x: 1150, y: 190, z: 1150, radius: 66 },
{ x: 1150, y: 120, z: 760, radius: 60 },
],
needsLanding: true,
},
];

export function freshMissionState(mission) {
return {
mission,
nextRing: 0,
parcelDropped: false,
parcel: null,
dropScore: 0,
startedAt: performance.now() / 1000,
elapsed: 0,
message: mission.brief,
messageUntil: 0,
};
}

export function currentObjective(state) {
const m = state.mission;
if (state.nextRing < m.rings.length) {
return { kind: "ring", index: state.nextRing, point: m.rings[state.nextRing], label: "RING " + (state.nextRing + 1) + " / " + m.rings.length };
}
if (m.dropTarget && !state.parcelDropped) {
return { kind: "drop", point: { x: m.dropTarget.x, y: 12, z: m.dropTarget.z }, label: "DROP PARCEL · SPACE" };
}
return { kind: "runway", point: { x: 1150, y: 40, z: -80 }, label: "LAND ON THE LIT RUNWAY" };
}

export function checkRingPass(state, plane) {
const m = state.mission;
if (state.nextRing >= m.rings.length) return null;
const ring = m.rings[state.nextRing];
const d = Math.hypot(plane.x - ring.x, plane.y - ring.y, plane.z - ring.z);
if (d < ring.radius) {
state.nextRing += 1;
return { ringNumber: state.nextRing, centred: d < ring.radius * 0.45, distance: d };
}
return null;
}

export function scoreSortie(state, plane, landingQuality) {
const timeBonus = Math.max(0, 900 - Math.floor(state.elapsed) * 3);
const ringBonus = state.nextRing * 220;
const fuelBonus = Math.round(plane.fuel * 4);
const hullBonus = Math.round(Math.max(0, 100 - plane.damage) * 3);
const total = timeBonus + ringBonus + fuelBonus + hullBonus + state.dropScore + (landingQuality || 0);
return { timeBonus, ringBonus, fuelBonus, hullBonus, dropScore: state.dropScore, landingQuality: landingQuality || 0, total };
}
