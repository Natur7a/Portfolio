const light = /* glsl */ `
uniform float uTime, uOpacity, uDpr;
uniform float uFine;
uniform float uLift, uSink, uLand; // how far the camera has risen, how far the land has dropped, how much of it is left
uniform vec3 uSun;
const vec3 ember = vec3(1., .74, .42);
const vec3 silver = vec3(.8, .89, 1.);
`

/** One stalk. Gusts cross the field as long waves and lay it over as they pass. */
const rice = /* glsl */ `
${light}
attribute vec4 aBlade; // x, z, position along the stalk, seed
varying vec3 vColor;
float gust(vec2 p) {
  float w = sin(p.x * .55 + p.y * .32 - uTime * 1.15 + 1.4 * sin(p.y * .21 + uTime * .23));
  return .5 + .5 * w * (.7 + .3 * sin(p.x * .19 - uTime * .31));
}
vec3 stalk(out float wind) {
  float t = aBlade.z, seed = aBlade.w;
  float tall = .58 + .3 * fract(seed * 17.);
  float a = seed * 43.;
  wind = gust(aBlade.xy);
  float bend = .1 + .3 * wind + .025 * sin(uTime * 3.1 + seed * 60.);
  vec2 lean = vec2(cos(a), sin(a)) * (.06 + .16 * fract(seed * 29.)) + vec2(bend, bend * .25);
  // The ear at the end is heavy and hangs over
  float hang = smoothstep(.62, 1., t);
  return vec3(aBlade.x + lean.x * t * t * tall * 1.3, tall * (t - .28 * bend * t * t - .2 * hang * hang) - uSink, aBlade.y + lean.y * t * t * tall);
}
// Stalks near the line to the sun catch it
float lit(vec3 p) { return exp(-abs(p.x) / (.7 + .13 * max(0., 5. - p.z))); }
`

export const bladeVert = /* glsl */ `
${rice}
void main() {
  float wind;
  vec3 p = stalk(wind);
  vec4 view = viewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * view;
  float away = -view.z, sunlit = lit(p);
  float a = aBlade.z * (.14 + .36 * wind * wind) * (.35 + .65 * fract(aBlade.w * 7.));
  a *= smoothstep(.5, 2.8, away) * mix(1., .3 + .5 * uLift, smoothstep(4., 24., away)) * (1. + sunlit * 1.3) * (1. + 1.4 * uLift) * uLand;
  vColor = mix(silver, ember, sunlit * .85) * a * uFine * uOpacity;
}
`

export const bladeFrag = /* glsl */ `
varying vec3 vColor;
void main() { gl_FragColor = vec4(vColor, 1.); }
`

export const earVert = /* glsl */ `
${rice}
void main() {
  float wind;
  vec3 p = stalk(wind);
  p.xz += (fract(aBlade.w * vec2(91., 57.) + aBlade.z * 13.) - .5) * .028;
  vec4 view = viewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * view;
  float away = -view.z, sunlit = lit(p);
  gl_PointSize = uDpr * clamp(13. / away, 1.2 + .6 * uLift, 5.);
  float a = (.22 + .7 * wind * wind) * smoothstep(1.2, 4.2, away) * mix(1., .4 + .6 * uLift, smoothstep(5., 30., away)) * (1. + sunlit * 1.2) * (1. + .8 * uLift) * uLand;
  vColor = mix(silver, ember, sunlit * .9) * a * uOpacity;
}
`

export const sparkFrag = /* glsl */ `
varying vec3 vColor;
void main() { gl_FragColor = vec4(vColor * smoothstep(.5, .28, length(gl_PointCoord - .5)), 1.); }
`

export const sunVert = /* glsl */ `
${light}
attribute vec4 aSeed; // radius, angle, seed
varying vec3 vColor;
void main() {
  float r = aSeed.x, a = aSeed.y + uTime * .02;
  vec3 p = uSun + vec3(cos(a) * r, sin(a) * r, 0.) * 5.;
  // A dome, so its middle comes to meet the camera
  p.z += sqrt(1. - r * r) * 1.6;
  vec4 view = viewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * view;
  // Halftone: large dots in the middle, small ones at the rim, and a slow pulse outward
  float pulse = .5 + .5 * sin(r * 13. - uTime * 1.1);
  gl_PointSize = uDpr * clamp(mix(200., 95., r * r) * (.8 + .3 * pulse) / -view.z, 1.3, 26.);
  vColor = mix(vec3(1., .9, .7), ember, r) * (.62 + .3 * pulse) * smoothstep(.2, 1.6, -view.z) * uOpacity;
}
`

export const coronaVert = /* glsl */ `
${light}
attribute vec4 aRay; // phase, angle, reach, seed
varying vec3 vColor;
void main() {
  float life = fract(aRay.x + uTime * .018);
  float r = 5. * (1.07 + life * (.5 + aRay.z * aRay.z * 2.4));
  vec3 p = uSun + vec3(cos(aRay.y) * r, sin(aRay.y) * r, 0.);
  vec4 view = viewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * view;
  gl_PointSize = uDpr * clamp(75. * (1. - life * .5) / -view.z, 1., 9.);
  vColor = ember * (1. - life) * (1. - life) * smoothstep(0., .05, life) * (.25 + .6 * aRay.w) * uOpacity;
}
`

export const glowVert = /* glsl */ `
${light}
varying vec2 vAt;
void main() {
  vAt = position.xy;
  gl_Position = projectionMatrix * (viewMatrix * vec4(uSun, 1.) + vec4(position.xy * 26., 0., 0.));
}
`

export const glowFrag = /* glsl */ `
uniform float uOpacity;
varying vec2 vAt;
void main() {
  float r = length(vAt) * 5.2;
  float a = .34 * smoothstep(1.03, .93, r) + .2 * exp(-r * 1.15) * smoothstep(5.2, 2., r);
  gl_FragColor = vec4(vec3(1., .62, .3) * a * uOpacity, 1.);
}
`

export const ridgeVert = /* glsl */ `
${light}
attribute vec4 aRidge; // x, y, z, distance below the ridge
varying vec3 vColor;
void main() {
  vec4 view = viewMatrix * vec4(aRidge.x, aRidge.y - uSink, aRidge.z, 1.);
  gl_Position = projectionMatrix * view;
  gl_PointSize = uDpr * 1.7;
  vColor = mix(silver, ember, exp(-abs(aRidge.x) / 14.)) * mix(.5, .05, aRidge.w) * uLand * uOpacity;
}
`

export const groundVert = /* glsl */ `
uniform float uSink;
varying float vAway;
void main() {
  vec4 view = viewMatrix * vec4(position.x, position.y - uSink, position.z, 1.);
  vAway = -view.z;
  gl_Position = projectionMatrix * view;
}
`

export const groundFrag = /* glsl */ `
uniform float uOpacity, uLand;
varying float vAway;
void main() { gl_FragColor = vec4(mix(vec3(.016, .021, .028), vec3(.07, .085, .105), smoothstep(6., 60., vAway)), 1.) * .96 * uLand * uOpacity; }
`

const stand = /* glsl */ `
${light}
// He stands on the bank between two paddies. The wind only moves his clothes.
vec3 stand(vec2 at, float bulge) {
  float loose = smoothstep(1.35, .8, at.y) * smoothstep(.3, .8, at.y) * smoothstep(.38, .2, at.x);
  at.x += loose * .012 * sin(uTime * 2.3 + at.y * 9.);
  return vec3(at.x, at.y + .14, bulge);
}
`

export const farmerVert = /* glsl */ `
${stand}
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * vec4(stand(position.xy, 0.), 1.);
}
`

export const farmerFrag = /* glsl */ `
uniform sampler2D uMask;
uniform float uOpacity;
varying vec2 vUv;
void main() { gl_FragColor = vec4(vec3(.02, .024, .03), 1.) * texture2D(uMask, vUv).a * uOpacity; }
`

export const farmerDotVert = /* glsl */ `
${stand}
attribute vec4 aDot; // x, y, distance inside the outline, seed
varying vec3 vColor;
void main() {
  vec4 view = viewMatrix * vec4(stand(aDot.xy, sqrt(aDot.z) * .12), 1.);
  gl_Position = projectionMatrix * view;
  gl_PointSize = uDpr * clamp((7. + 5. * aDot.w) / -view.z, 1., 5.);
  float rim = exp(-aDot.z * 6.);
  vColor = mix(silver * .3, ember * 1.05, rim) * mix(.15, 1., smoothstep(.2, .75, aDot.y)) * (.45 + .55 * aDot.w) * smoothstep(.3, 1.2, -view.z) * uOpacity;
}
`

/** Chaff in the evening air, always around the camera */
export const moteVert = /* glsl */ `
${light}
attribute vec4 aMote;
varying vec3 vColor;
void main() {
  vec3 room = vec3(30., 13., 34.);
  vec3 p = aMote.xyz * room + vec3(uTime * (.12 + .2 * aMote.w), .35 * sin(uTime * .3 + aMote.w * 40.), 0.);
  vec3 corner = vec3(cameraPosition.x - 15., .9, cameraPosition.z - 33.);
  p = mod(p - corner, room) + corner;
  vec4 view = viewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * view;
  gl_PointSize = uDpr * clamp(16. * aMote.w / -view.z, 1., 3.2);
  vColor = mix(silver, ember, exp(-abs(p.x) / 5.)) * (.12 + .4 * aMote.w) * smoothstep(33., 20., -view.z) * smoothstep(.4, 2., -view.z) * uOpacity;
}
`
