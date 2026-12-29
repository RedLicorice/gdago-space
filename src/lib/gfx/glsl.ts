// GLSL shared by the hero, the story figure and the closing eye.

export const vertex = /* glsl */ `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

/** Width of a letter in the rings, over its height. */
export const letterRatio = 0.66;

export const common = /* glsl */ `
const float TAU = 6.2831853;
const vec3 INK = vec3(0.078, 0.082, 0.098);
const vec3 PAPER = vec3(0.945, 0.953, 0.961);

float hash(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
		mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }`;

/** The same phrase on every ring. Needs uniforms uPhrase and uPhraseLen. */
export const onePhrase = /* glsl */ `
float glyphAt(float index, float ring, vec2 uv) {
	return texture2D(uPhrase, vec2((mod(index, uPhraseLen) + uv.x) / uPhraseLen, uv.y)).r;
}`;

/** How the letters sit on a ring: also in ringSeat() below, which must agree. Needs uniform uTime. */
export const seats = /* glsl */ `
// whole numbers only, so that every processor gets the same result
float ringOwn(float ring) {
	float n = ring * ring * 17.0 + ring * 31.0 + 7.0;
	return (n - 61.0 * floor((n + 0.5) / 61.0)) / 61.0;
}
float ringCount(float ring) { return floor(TAU * (ring + 0.5) / ${letterRatio}); }
// how far it has turned clockwise, in turns. The inner ones go round faster
float ringTurn(float ring) {
	float own = ringOwn(ring);
	return uTime * (0.05 + 0.11 * own) / (ring * 0.35 + 1.0) - own;
}
// 1 a letter, 0 a dot. thin: 0 as many words as there can be, 1 none
float ringWord(float index, float ring, float thin) {
	float least = mix(0.36, 1.0, thin);
	return smoothstep(least, least + 0.08, noise(vec2(index * 0.16, ring * 0.45 + uTime * 0.09)));
}
float ringDot(vec2 uv) { return 0.4 * smoothstep(0.13, 0.05, length((uv - 0.5) * vec2(${letterRatio}, 1.0))); }`;

/** Where a letter of a ring is at `time`, in radians clockwise from the top. */
export function ringSeat(ring: number, index: number, time: number) {
	const own = ((ring * ring * 17 + ring * 31 + 7) % 61) / 61;
	const turned = (time * (0.05 + 0.11 * own)) / (ring * 0.35 + 1) - own;
	return 2 * Math.PI * ((index + 0.5) / ringCount(ring) + turned);
}
export const ringCount = (ring: number) => Math.floor((2 * Math.PI * (ring + 0.5)) / letterRatio);

/** Text in concentric circles. Needs uniform uTime and glyphAt(): below 0 it leaves a dot. */
export const rings = /* glsl */ `
${seats}
float rings(vec2 p, float spacing, float thin) {
	float r = length(p) / spacing;
	float ring = floor(r);
	if (ring < 2.0) return 0.0;
	float cell = fract(atan(p.x, p.y) / TAU - ringTurn(ring)) * ringCount(ring);
	float index = floor(cell);
	vec2 uv = vec2(fract(cell), fract(r));
	float glyph = glyphAt(index, ring, uv);
	return mix(ringDot(uv) * (1.0 - thin), glyph, ringWord(index, ring, thin) * step(0.0, glyph));
}
float rings(vec2 p, float spacing) { return rings(p, spacing, 0.0); }`;

export const chrome = /* glsl */ `
// a mirror's response: dark floor, grey horizon, hard bright sky
float chrome(float x) {
	x = fract(x);
	float v = mix(0.06, 0.46, smoothstep(0.02, 0.44, x));
	v = mix(v, 1.0, smoothstep(0.44, 0.55, x));
	v = mix(v, 0.70, smoothstep(0.58, 0.86, x));
	return mix(v, 0.06, smoothstep(0.90, 1.0, x));
}`;

export const sdf = /* glsl */ `
// --- signed distances, everything fits a sphere of radius ~1.25
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float smin(float a, float b, float k) {
	float h = max(k - abs(a - b), 0.0) / k;
	return min(a, b) - h * h * k * 0.25;
}
float box(vec3 p, vec3 b, float r) {
	vec3 q = abs(p) - b + r;
	return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}
float capsule(vec3 p, vec3 a, vec3 b, float r) {
	vec3 pa = p - a, ba = b - a;
	return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r;
}
float ellipsoid(vec3 p, vec3 r) {
	float k = length(p / r);
	return k * (k - 1.0) / max(length(p / (r * r)), 1e-3);
}
// a disc facing the viewer
float disc(vec3 p, float radius, float depth, float r) {
	vec2 q = vec2(length(p.xy) - radius, abs(p.z) - depth) + r;
	return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}`;

/** Minerva's owl. Needs uniform uTime. */
export const owl = /* glsl */ `
float owl(vec3 p) {
	vec3 s = vec3(abs(p.x), p.yz);
	float d = smin(ellipsoid(p - vec3(0.0, -0.3, 0.0), vec3(0.66, 0.8, 0.5)),
		ellipsoid(p - vec3(0.0, 0.42, 0.04), vec3(0.7, 0.52, 0.5)), 0.22);
	d = smin(d, capsule(s, vec3(0.42, 0.7, 0.0), vec3(0.66, 1.08, -0.02), 0.07), 0.26);
	d = smin(d, ellipsoid(s - vec3(0.66, -0.34, -0.04), vec3(0.17, 0.62, 0.34)), 0.05);
	vec3 e = s - vec3(0.31, 0.44, 0.47);
	d = max(d, 0.25 - length(e - vec3(0.0, 0.0, 0.06)));
	d = min(d, length(vec2(length(e.xy) - 0.27, e.z)) - 0.055);
	float blink = 1.0 - 0.9 * smoothstep(0.985, 1.0, sin(uTime * 1.3));
	d = min(d, ellipsoid(e + vec3(0.0, 0.0, 0.05), vec3(0.14, 0.14 * blink, 0.14)));
	d = smin(d, capsule(p, vec3(0.0, 0.3, 0.52), vec3(0.0, 0.1, 0.62), 0.065), 0.05);
	return min(d, capsule(s, vec3(0.24, -1.04, 0.12), vec3(0.24, -1.06, 0.34), 0.09));
}`;
