// Night Ferry world: a dusk archipelago of one lit runway, a lighthouse
// island, a harbour town and dark mountain silhouettes over a calm sea.
// Coordinates: x east, y up, z south. Heading 0 faces north (-z).

export const WORLD = {
seaLevel: 0,
runway: { x: 1150, zSouth: 520, zNorth: -680, halfWidth: 30, elevation: 7 },
lighthouse: { x: -1450, z: -1650 },
town: { x: 620, z: 420 },
pier: { x: -1180, z: -1280 },
sunsetAzimuth: -Math.PI / 2,
};

const ISLAND_PEAKS = [
{ x: 820, z: -260, height: 210, spread: 980 },
{ x: 1500, z: -1150, height: 330, spread: 760 },
{ x: 2100, z: -300, height: 260, spread: 700 },
{ x: 300, z: 650, height: 130, spread: 760 },
{ x: -1450, z: -1650, height: 190, spread: 520 },
{ x: -2300, z: -500, height: 150, spread: 620 },
{ x: -700, z: 900, height: 90, spread: 560 },
{ x: 400, z: -1900, height: 240, spread: 820 },
{ x: -2600, z: -2300, height: 280, spread: 800 },
{ x: 2600, z: 900, height: 170, spread: 720 },
];

function gaussianPeak(x, z, peak) {
const dx = x - peak.x;
const dz = z - peak.z;
return peak.height * Math.exp(-(dx * dx + dz * dz) / (peak.spread * peak.spread));
}

export function rawTerrainHeight(x, z) {
let h = -14;
for (const peak of ISLAND_PEAKS) h += gaussianPeak(x, z, peak);
h += 9 * Math.sin(x * 0.0016 + z * 0.0011) * Math.cos(z * 0.0019);
return h;
}

export function distanceToRunwayStrip(x, z) {
const r = WORLD.runway;
const clampedZ = Math.max(r.zNorth, Math.min(r.zSouth, z));
return Math.hypot(x - r.x, z - clampedZ);
}

export function terrainHeight(x, z) {
let h = rawTerrainHeight(x, z);
const corridorDx = Math.abs(x - WORLD.runway.x);
if (z > WORLD.runway.zSouth && z < 2100 && corridorDx < 420) {
const t = Math.max(0, corridorDx / 420);
const smooth = t * t * (3 - 2 * t);
const corridorFloor = Math.min(h, 4 + (z - WORLD.runway.zSouth) * 0.012);
h = corridorFloor + (h - corridorFloor) * smooth;
}
const d = distanceToRunwayStrip(x, z);
if (d < 340) {
const t = Math.max(0, d / 340);
const smooth = t * t * (3 - 2 * t);
h = WORLD.runway.elevation + (h - WORLD.runway.elevation) * smooth;
}
return h;
}

export function isOnRunway(x, z) {
const r = WORLD.runway;
return Math.abs(x - r.x) <= r.halfWidth && z >= r.zNorth && z <= r.zSouth;
}

export function runwayHeadingError(yaw) {
const north = Math.atan2(Math.sin(yaw), Math.cos(yaw));
const south = Math.atan2(Math.sin(yaw - Math.PI), Math.cos(yaw - Math.PI));
return Math.min(Math.abs(north), Math.abs(south));
}

function seededRandom(seed) {
let s = seed >>> 0;
return () => {
s = (s * 1664525 + 1013904223) >>> 0;
return s / 4294967296;
};
}

export function buildTownLights() {
const rand = seededRandom(20261220);
const lights = [];
for (let i = 0; i < 260; i++) {
const angle = rand() * Math.PI * 2;
const radius = Math.pow(rand(), 0.6) * 430;
const x = WORLD.town.x + Math.cos(angle) * radius;
const z = WORLD.town.z + Math.sin(angle) * radius * 0.72;
const h = terrainHeight(x, z);
if (h < 4 || h > 120) continue;
lights.push({ x, y: h + 4 + rand() * 9, z, warm: rand() });
}
return lights;
}

export function buildStars() {
const rand = seededRandom(777001);
const stars = [];
for (let i = 0; i < 420; i++) {
stars.push({ azimuth: rand() * Math.PI * 2, elevation: 0.06 + Math.pow(rand(), 1.6) * 1.25, size: 0.6 + rand() * 1.7, twinkle: rand() * 6.28 });
}
return stars;
}

export function buildRunwayLights() {
const r = WORLD.runway;
const lights = [];
for (let z = r.zSouth; z >= r.zNorth; z -= 75) {
lights.push({ x: r.x - r.halfWidth - 7, y: r.elevation + 2, z, colour: "#ffd98a" });
lights.push({ x: r.x + r.halfWidth + 7, y: r.elevation + 2, z, colour: "#ffd98a" });
}
for (let i = 1; i <= 7; i++) {
lights.push({ x: r.x, y: r.elevation + 2, z: r.zSouth + i * 85, colour: i % 2 ? "#7dffb0" : "#ffffff", approach: true });
}
return lights;
}

export const TOWN_LIGHTS = buildTownLights();
export const STARS = buildStars();
export const RUNWAY_LIGHTS = buildRunwayLights();
