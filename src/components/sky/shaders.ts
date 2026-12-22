/** Shared orbit: every trail and speck circles one hole, and the hole can be pulled down into a funnel. */
const orbit = /* glsl */ `
uniform float uTime, uDepth, uTrail, uRim;
vec3 orbit(float r, float a) {
  float y = -uDepth * exp(-(r - .5) * 1.5) + .05 * sin(a * 3. + r * 2.);
  return vec3(cos(a) * r, y, sin(a) * r);
}
float speed(float r) { return .42 / pow(r, 1.15); }
`

export const trailVert = /* glsl */ `
${orbit}
attribute vec4 aTrail; // radius, start angle, position along the trail, seed
attribute float aGlint;
varying float vAlpha;
void main() {
  float r = aTrail.x, seed = aTrail.w;
  float a = aTrail.y + uTime * speed(r) - aTrail.z * uTrail * (.25 + seed) / (.6 + r * .18);
  vec4 view = modelViewMatrix * vec4(orbit(r, a), 1.);
  gl_Position = projectionMatrix * view;
  float edge = smoothstep(11.5, 6., r);
  // The rim of the hole can blaze, or fade out so text reads over it
  float inner = mix(smoothstep(.5, 3.4, r), 1. + 1.4 * smoothstep(1.7, .5, r), uRim);
  vAlpha = (1. - aTrail.z) * mix(.06, 1., aGlint * aGlint) * (.25 + seed * .75) * edge * inner;
  vAlpha *= smoothstep(.2, 1.4, -view.z);
}
`

export const trailFrag = /* glsl */ `
uniform float uOpacity;
varying float vAlpha;
void main() { gl_FragColor = vec4(vec3(.9, .94, 1.) * vAlpha * uOpacity, 1.); }
`

export const speckVert = /* glsl */ `
${orbit}
attribute vec4 aSpeck; // radius, angle, height, seed
uniform float uDpr;
varying float vAlpha;
void main() {
  vec3 p = orbit(aSpeck.x, aSpeck.y + uTime * speed(aSpeck.x));
  p.y += aSpeck.z;
  vec4 view = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * view;
  gl_PointSize = uDpr * clamp(12. * aSpeck.w / -view.z, 1., 3.4);
  vAlpha = (.35 + .65 * aSpeck.w) * smoothstep(12., 7., aSpeck.x) * mix(smoothstep(.5, 2.6, aSpeck.x), 1., uRim) * 1.5;
}
`

export const galaxyVert = /* glsl */ `
attribute vec4 aStar; // radius, arm, scatter, seed
uniform float uTime, uGrow, uDpr;
varying float vAlpha;
void main() {
  float r = aStar.x * uGrow;
  // Eight arms, one per stroke of the character for rice
  float a = aStar.y * .7853982 + 1.9 * log(aStar.x + .25) + aStar.z / (aStar.x + .35) - uTime * .16 - uGrow * .6;
  vec4 view = modelViewMatrix * vec4(cos(a) * r, sin(a) * r, (aStar.w - .5) * 1.4 * uGrow, 1.);
  gl_Position = projectionMatrix * view;
  gl_PointSize = uDpr * clamp(17. * fract(aStar.w * 7.) / -view.z, 1.2, 4.5);
  vAlpha = 1.5 * (.25 + .75 * fract(aStar.w * 13.)) * smoothstep(.1, .9, aStar.x) * smoothstep(5.2, 2.6, aStar.x);
}
`

export const pointFrag = /* glsl */ `
uniform float uOpacity;
uniform vec3 uTint;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - .5);
  gl_FragColor = vec4(uTint * vAlpha * uOpacity * smoothstep(.5, .2, d), 1.);
}
`

export const planeVert = /* glsl */ `
varying vec2 vUv;
uniform float uBend;
void main() {
  vUv = uv;
  vec3 p = position;
  p.z += uBend * sin(uv.x * 3.1416) * .35;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}
`

export const planeFrag = /* glsl */ `
uniform sampler2D tMap;
uniform float uAlpha, uAspect;
varying vec2 vUv;
void main() {
  vec2 p = abs(vUv - .5) * vec2(uAspect, 1.);
  vec2 q = p - vec2(uAspect, 1.) * .5 + .05;
  float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .05;
  float a = uAlpha * smoothstep(.004, -.004, d);
  vec3 c = texture2D(tMap, vUv).rgb * (gl_FrontFacing ? 1. : .25);
  gl_FragColor = vec4(c * a, a);
}
`

export const waterVert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }
`

const sky = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene;
uniform vec2 uRes;
uniform vec3 uSkyTop, uSkyBottom;
uniform float uTime;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float grain(vec2 px) { return (hash(px + fract(uTime)) - .5) * .035; }
vec3 backdrop(vec2 uv, vec4 scene) {
  float y = clamp(1. - uv.y, 0., 1.);
  vec3 sky = mix(uSkyTop, uSkyBottom, y * y * (3. - 2. * y));
  return sky * (1. - scene.a) + scene.rgb;
}
`

// The particles still move at rest, but no pixel needs refraction or an edge.
export const calmFrag = /* glsl */ `
${sky}
void main() {
  vec2 px = vec2(vUv.x, 1. - vUv.y) * uRes;
  gl_FragColor = vec4(backdrop(vUv, texture2D(tScene, vUv)) + grain(px), 1.);
}
`

/** Full-screen ripples and the drain share a pass. Only the bounded version
 * needs the distance to the water's edge, refraction and caustics. */
export const waterFrag = /* glsl */ `
${sky}
uniform sampler2D tText;
uniform vec2 uHole;
uniform vec4 uFrame;   // x, y, w, h of the reel in px
uniform vec3 uGlowTint;
uniform vec3 uRipples[8]; // x, y in px, age in seconds
uniform float uDrain, uHasText, uWell, uLevel, uFrameWobble, uFrameOn, uChop, uGlow, uUnit, uFloor, uSurge, uWet;

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y) * 2. - 1.;
}
float flow(vec2 p) {
  p += .7 * vec2(noise(p * .8 + uTime * .17), noise(p * .8 - uTime * .13 + 9.));
  return noise(p + uTime * .1) * .8 + noise(p * 1.9 - uTime * .16) * .16;
}

// The noise is only worth its cost near an edge, so far away the plain distance is used
float ragged(float d, float reach, vec2 at) {
  return abs(d) > reach + 130. * uUnit ? d : d + flow(at) * reach;
}

float surface(vec2 p) {
  float d = 1e4;
  // Light welling up through the hole
  if (uWell > 0.) {
    vec2 q = p - uHole;
    float grow = min(uWell / 260., 1.);
    d = min(d, ragged(length(q) - uWell, 125. * uUnit * grow, q / (330. * uUnit)));
  }
  // The reel, a puddle that settles into a card
  if (uFrameOn > 0.) {
    vec2 half_ = uFrame.zw * .5;
    vec2 q = abs(p - uFrame.xy - half_) - half_ + 6.;
    float box = 6. - length(max(q, 0.)) - min(max(q.x, q.y), 0.);
    d = min(d, uFrameWobble < .5 ? box : ragged(box, uFrameWobble, p / (300. * uUnit) + 40.));
  }
  // The waterline of the dark half of the page
  if (uLevel > -400. && abs(p.y - uLevel) < 330. * uUnit * uChop) {
    float x = p.x / uUnit;
    float w = sin(x * .0047 + uTime * .8) * 30. + sin(x * .0098 - uTime * 1.15) * 13. + sin(x * .021 + uTime * 1.9) * 3.;
    w += flow(vec2(x / 380., uTime * .25)) * 30.;
    d = min(d, p.y - uLevel + w * uUnit * uChop);
  } else if (uLevel > -400.) d = min(d, p.y - uLevel);
  // A river has a second bank
  if (uFloor < 9e3 && abs(uFloor - p.y) < 330. * uUnit * uChop) {
    float x = p.x / uUnit;
    float v = sin(x * .0041 - uTime * .7 + 2.) * 30. + sin(x * .0106 + uTime * 1.1) * 12. + flow(vec2(x / 360., uTime * .22 + 30.)) * 32.;
    d = min(d, uFloor - p.y + v * uUnit * uChop);
  } else if (uFloor < 9e3) d = min(d, uFloor - p.y);
  return d;
}

void main() {
  vec2 px = vec2(vUv.x, 1. - vUv.y) * uRes; // px from the top left, like the DOM
  vec2 at = px;
  #ifdef WATER_EDGE
  float d = surface(px); // signed distance in CSS pixels, positive underwater
  // Neighboring fragments already computed the surface. Convert their
  // differences back to CSS pixels before any fragments exit the shader.
  vec2 n = vec2(dFdx(d), dFdy(d)) / vec2(dFdx(px.x), dFdy(px.y));
  if (d < -40.) { gl_FragColor = vec4(0.); return; }

  float restless = clamp(uFrameOn > 0. ? uFrameWobble / 14. : 1., 0., 1.);
  if (d >= 92. * uUnit || restless == 0.) n = vec2(0.);
  float lens = smoothstep(90. * uUnit, 0., d) * restless;
  at -= n * lens * lens * 70. * uUnit;
  #endif

  // Rings from the pointer and from entering the site
  float crest = 0.;
  if (uWet > 0.) for (int i = 0; i < 8; i++) {
    vec3 r = uRipples[i];
    float age = abs(r.z), strength = r.z < 0. ? 5. : .55;
    if (age > 3.) continue;
    vec2 q = px - r.xy;
    float l = length(q) + .001;
    float band = (l - age * (strength > 1. ? 620. : 210.) * uUnit) / ((strength > 1. ? 85. : 26.) * uUnit);
    float ring = exp(-band * band) * sin(band * 3.) * smoothstep(3., .2, age) * strength;
    at += q / l * ring * 9. * uUnit;
    crest += ring * .05;
  }

  // Water going down the drain: what is seen at a radius came from further out, and turned on the way
  vec2 q = (at - uHole) / uRes.y;
  float r = length(q);
  float turn = 0., pull = 0.;
  if (uDrain > 0.) {
    turn = uDrain * uDrain * 1.7 / (r + .22) + uDrain * .35 * noise(q * 4. + uTime * .3);
    pull = uDrain * uDrain * (1.9 + .25 * noise(q * 3. - uTime * .2));
  }
  float c = cos(-turn), s = sin(-turn);
  vec2 drained = uHole + mat2(c, s, -s, c) * q * (r + pull) / max(r, .001) * uRes.y;
  // Between dark sections the whole body of water heaves and turns
  float eddy = uSurge * .9 * exp(-r * 1.3);
  vec2 heave = vec2(0.);
  if (uSurge > .002) heave = vec2(noise(px / (420. * uUnit) + uTime * .2), noise(px / (420. * uUnit) + 7. - uTime * .2)) * uSurge * 80. * uUnit;
  vec2 stir = uHole + mat2(cos(eddy), -sin(eddy), sin(eddy), cos(eddy)) * q * uRes.y * (1. - uSurge * .16) + heave;

  vec2 suv = stir / uRes;
  if (uFrameOn > 0.) suv = .5 + (at - uFrame.xy - uFrame.zw * .5) / uRes / max(uFrame.z / uRes.x, uFrame.w / uRes.y);
  suv.y = 1. - suv.y;

  vec4 scene = texture2D(tScene, suv);
  #ifdef WATER_EDGE
  // Slight color split where the water bends, as glass does
  vec2 split = n * lens * .004;
  if (lens > .01) {
    scene.r = texture2D(tScene, suv + split).r;
    scene.b = texture2D(tScene, suv - split).b;
  }
  #endif
  vec3 col = backdrop(suv, scene);

  float glow = uGlow * exp(-length(px - uHole) / uRes.y * mix(9., 2.6, uGlow));
  col += glow * uGlowTint;

  if (uHasText > 0.) {
    vec2 tuv = drained / uRes;
    float ink = 0.;
    if (tuv.x > 0. && tuv.x < 1. && tuv.y > 0. && tuv.y < 1.) {
      vec4 t = texture2D(tText, vec2(tuv.x, 1. - tuv.y));
      ink = smoothstep(0., .05 + uDrain * .1, r) + (1. - step(.001, uDrain));
      ink = min(ink, 1.);
      col = mix(col, t.rgb / max(t.a, .001), t.a * ink);
    }
  }

  col += crest * vec3(.8, .9, 1.) + grain(px);
  #ifdef WATER_EDGE
  // The surface itself: a bright meniscus, and light falling a little way in
  col += restless * (exp(-abs(d - 2.5) / 1.6) * .75 + exp(-max(d, 0.) / (46. * uUnit)) * .16) * (.55 + .45 * -n.y) * vec3(.82, .92, 1.);
  // Caustics just under the waterline
  if (uLevel > -400. && d < 700. * uUnit) {
    float under = exp(-max(d, 0.) / (260. * uUnit));
    float web = 1. - abs(flow(px / (150. * uUnit) + vec2(uTime * .3, 0.)) + noise(px / (90. * uUnit) - uTime * .25) * .5);
    col += under * pow(max(web, 0.), 7.) * .16 * vec3(.7, .88, 1.);
  }
  float a = smoothstep(-.8, .8, d);
  // A thin shade where the water lies on the page
  float shade = d < 0. ? exp(d / 9.) * .16 * restless : 0.;
  gl_FragColor = vec4(clamp(col, 0., 1.) * a, a + (1. - a) * shade);
  #else
  gl_FragColor = vec4(col, 1.);
  #endif
}
`
