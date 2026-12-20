// Gentle arcade flight model: throttle, lift, stall buffet, overspeed
// damage, fuel burn, crosswind drift and a forgiving auto-level assist.

import { terrainHeight, isOnRunway, runwayHeadingError, WORLD } from "./world.js";

export const STALL_SPEED = 27;
export const OVERSPEED = 98;
export const MAX_SPEED = 118;

export function freshPlane(start) {
return {
x: start.x, y: start.y, z: start.z,
yaw: start.yaw, pitch: start.pitch || 0, roll: 0,
speed: start.speed, throttle: start.throttle,
verticalSpeed: 0, fuel: 100, damage: 0,
stalled: false, onGround: false, crashed: false, landed: false,
pitchInput: 0, rollInput: 0, buffet: 0,
};
}

export function forwardVector(plane) {
return {
x: Math.sin(plane.yaw) * Math.cos(plane.pitch),
y: Math.sin(plane.pitch),
z: -Math.cos(plane.yaw) * Math.cos(plane.pitch),
};
}

export function stepFlight(plane, input, wind, dt) {
if (plane.crashed || plane.landed) return;
plane.throttle = clamp(plane.throttle + input.throttleDelta * dt * 0.55, 0, 1);
plane.pitchInput = input.pitch;
plane.rollInput = input.roll;
const authority = clamp(plane.speed / 55, 0.35, 1.15);
plane.roll += (input.roll * 0.95 - plane.roll) * Math.min(1, dt * 3.2);
plane.pitch += input.pitch * dt * 0.72 * authority;
if (input.pitch === 0) plane.pitch += (0 - plane.pitch) * dt * 0.35;
plane.pitch = clamp(plane.pitch, -0.62, 0.55);
plane.yaw += Math.sin(plane.roll) * dt * 0.62 * authority;
const thrust = plane.throttle * 26;
const drag = 0.0038 * plane.speed * plane.speed + 2.2;
const gravityAlongPath = -9.8 * Math.sin(plane.pitch);
plane.speed = clamp(plane.speed + (thrust - drag + gravityAlongPath) * dt, 0, MAX_SPEED);
plane.stalled = plane.speed < STALL_SPEED && plane.y > terrainHeight(plane.x, plane.z) + 6;
plane.buffet = plane.stalled ? Math.min(1, plane.buffet + dt * 2) : Math.max(0, plane.buffet - dt * 2);
if (plane.stalled) {
plane.pitch -= dt * 0.55;
plane.damage = Math.min(100, plane.damage + dt * 1.2);
}
if (plane.speed > OVERSPEED) plane.damage = Math.min(100, plane.damage + dt * (plane.speed - OVERSPEED) * 0.55);
plane.fuel = Math.max(0, plane.fuel - dt * (0.12 + plane.throttle * 0.85));
if (plane.fuel <= 0) plane.throttle = 0;
const f = forwardVector(plane);
const liftSink = plane.stalled ? -7.5 : clamp((plane.speed - 34) * 0.06, -3.2, 2.4);
plane.verticalSpeed = f.y * plane.speed + liftSink;
plane.x += (f.x * plane.speed + wind.x) * dt;
plane.z += (f.z * plane.speed + wind.z) * dt;
plane.y += plane.verticalSpeed * dt;
plane.x = clamp(plane.x, -4200, 4200);
plane.z = clamp(plane.z, -4200, 4200);
plane.y = Math.min(plane.y, 1400);
touchGround(plane);
}

function touchGround(plane) {
const ground = Math.max(terrainHeight(plane.x, plane.z), WORLD.seaLevel);
if (plane.y > ground + 2.2) { plane.onGround = false; return; }
plane.y = ground + 2.2;
const gentle = plane.verticalSpeed > -6.5;
const aligned = runwayHeadingError(plane.yaw) < 0.34;
if (isOnRunway(plane.x, plane.z) && gentle && aligned && Math.abs(plane.roll) < 0.5 && plane.speed < 82) {
plane.landed = true;
plane.onGround = true;
plane.fuel = 100;
return;
}
if (isOnRunway(plane.x, plane.z) && gentle && plane.speed < 60) {
plane.landed = true;
plane.onGround = true;
plane.damage = Math.min(100, plane.damage + 18);
plane.fuel = 100;
return;
}
plane.crashed = true;
plane.onGround = true;
plane.damage = 100;
}

export function landingQualityScore(plane) {
if (!plane.landed) return 0;
const centre = Math.max(0, 160 - Math.abs(plane.x - WORLD.runway.x) * 4);
const soft = Math.max(0, 160 + plane.verticalSpeed * 22);
const slow = Math.max(0, 120 - Math.max(0, plane.speed - 38) * 3);
return Math.round(centre + soft + slow);
}

export function clamp(v, lo, hi) {
return Math.max(lo, Math.min(hi, v));
}

export function wrapAngle(a) {
while (a > Math.PI) a -= Math.PI * 2;
while (a < -Math.PI) a += Math.PI * 2;
return a;
}
