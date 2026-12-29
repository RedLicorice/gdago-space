import { chrome, common } from './glsl.ts';

// The mark melting into the title is drawn twice: first every drop of metal as a soft dot, adding
// up into a field; then the field cut at a threshold, which makes near drops run into each other.

/** Longest wait of a drop, as a share of the whole pour. */
const WAIT = 0.42;

export const dropVertex = /* glsl */ `
attribute vec2 aFrom;      // css px, y down
attribute vec2 aTo;
attribute vec4 aBlob;      // centre of the blob it travels with: from, to
attribute vec3 aRound;     // its place in the blob once that is round, in drop radii; 0 steel or 1 red
uniform vec2 uSize;
uniform float uDpr;
uniform float uTime;
uniform float uMelt;       // 0 the mark, 1 the title and the button
uniform vec4 uRadius;      // steel from, steel to, red from, red to (css px)
varying float vRed;
void main() {
	// the metal gives way one blob after the other
	vec2 at = aBlob.xy / uSize;
	float wait = clamp(0.5 * at.x + 0.25 + 0.25 * sin(at.y * 9.0 + at.x * 5.0), 0.0, 1.0);
	float t = clamp((uMelt - wait * ${WAIT.toFixed(2)}) / ${(1 - WAIT).toFixed(2)}, 0.0, 1.0);
	float e = t * t * t * (t * (6.0 * t - 15.0) + 10.0);
	float loose = sin(t * 3.14159);
	loose *= loose;
	vec2 blob = mix(aBlob.xy, aBlob.zw, e);
	vec2 r = mix(uRadius.xz, uRadius.yw, e);
	float red = aRound.z;
	float radius = mix(r.x, r.y, red);
	// surface tension: on the way every blob pulls itself into a ball
	vec2 p = mix(mix(aFrom, aTo, e), blob + aRound.xy * radius, loose);
	// and it sags and sways like something heavy and hot
	p.y += loose * 0.07 * uSize.y * (1.0 - 0.5 * red);
	p += loose * 0.03 * uSize.x * vec2(sin(blob.y * 0.017 + uTime * 1.7), 0.5 * cos(blob.x * 0.015 + uTime * 1.4));
	gl_PointSize = 2.0 * radius * (1.0 + 0.9 * loose) * uDpr;
	gl_Position = vec4(p / uSize * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
	vRed = red;
}`;

export const dropFragment = /* glsl */ `
precision highp float;
varying float vRed;
void main() {
	float r = 2.0 * length(gl_PointCoord - 0.5);
	float v = max(1.0 - r * r, 0.0);
	v *= v * 0.3;
	gl_FragColor = vec4(v * (1.0 - vRed), v * vRed, 0.0, 1.0);
}`;

export const metalFragment = /* glsl */ `
precision highp float;
uniform vec2 uSize;
uniform float uDpr;
uniform float uTime;
uniform float uMelt;
uniform float uPitch;      // height of a layer of steel in the mark (css px)
uniform vec3 uSteel;
uniform vec3 uRed;
uniform vec3 uRedLayer;
uniform sampler2D uField;

${common}
${chrome}
float swell(vec2 p) { return noise(p) * 2.0 - 1.0; }
/** The ladder pattern of type/steel.py: 1 on a dark layer. */
float dark(vec2 p, float pitch) {
	p /= pitch;
	float x = p.x + 1.2 * swell(p / vec2(8.4, 6.0) + 5.0);
	float f = p.y * 0.86 + 1.75 * cos(x / 2.56 * TAU * 0.5) + 1.9 * swell(p / vec2(6.6, 5.0) + 7.0 + uTime * 0.2);
	float share = 0.38 + 0.2 * swell(p / vec2(3.4, 1.8) + 4.0);
	float soft = 1.3 / pitch;
	return smoothstep(soft, -soft, abs(fract(f) - 0.5) - share * 0.5);
}
void main() {
	vec2 uv = gl_FragCoord.xy / (uSize * uDpr);
	vec2 px = uv * uSize;
	vec2 f = texture2D(uField, uv).rg;
	float v = f.r + f.g;
	float a = smoothstep(0.44, 0.54, v);
	if (a <= 0.0) discard;
	vec2 e = 2.0 / uSize;
	vec2 slope = vec2(
		dot(texture2D(uField, uv + vec2(e.x, 0.0)).rg - texture2D(uField, uv - vec2(e.x, 0.0)).rg, vec2(1.0)),
		dot(texture2D(uField, uv + vec2(0.0, e.y)).rg - texture2D(uField, uv - vec2(0.0, e.y)).rg, vec2(1.0)));

	float hot = smoothstep(0.0, 0.22, uMelt) * (1.0 - smoothstep(0.72, 0.98, uMelt));
	float land = smoothstep(0.7, 1.0, uMelt);
	// layers bend with the surface they lie on
	vec2 at = px + slope * 26.0 * hot;
	float layers = dark(at, uPitch);
	float fine = mix(layers, dark(at, max(uPitch * 0.3, 4.5)), land);
	float red = smoothstep(0.35, 0.65, f.g / max(v, 1e-3));
	// the etched parts let the page through, except on the button
	vec3 base = mix(uSteel, mix(uRed, uRedLayer, layers * land), red);
	float solid = mix(1.0 - fine, mix(1.0 - layers, 1.0, land), red);

	// molten, it mirrors a room like the metal on the right does
	float g = 0.5 + 0.9 * slope.y + 0.5 * slope.x + 0.22 * sin(px.x * 0.012 + px.y * 0.009 + uTime * 0.8);
	vec3 mirror = vec3(chrome(g + 0.03), chrome(g), chrome(g - 0.03));
	mirror = mix(mirror, uRed * (0.45 + 0.95 * mirror.g), red);
	mirror *= 1.0 - 0.4 * layers;
	vec3 col = mix(base, mirror, hot);
	a *= mix(solid, 1.0, hot);
	gl_FragColor = vec4(col * a, a);
}`;
