export const vertex = /* glsl */ `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

// One pass draws everything: rings of text in polar coordinates, a chrome console that
// warps in front of them, and an ordered-dither edge where the panel dissolves into the page.
export const fragment = /* glsl */ `
precision highp float;
uniform vec2 uSize;        // css px
uniform float uDpr;
uniform float uTime;
uniform vec2 uPointer;     // -1..1, eased
uniform float uMorph;      // 0 console, 1 round blob
uniform float uEnergy;     // extra warp while morphing or scrolling
uniform float uReveal;     // 0..1 intro
uniform vec2 uEdge;        // width of the dissolving edge: left, bottom (css px)
uniform float uPhraseLen;
uniform sampler2D uPhrase;
uniform sampler2D uScreen;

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
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

float rings(vec2 p, float spacing) {
	float r = length(p) / spacing;
	float ring = floor(r);
	if (ring < 2.0) return 0.0;
	float h = hash(vec2(ring, 7.0));
	float count = floor(TAU * (ring + 0.5) / 0.66);
	float dir = mod(ring, 2.0) * 2.0 - 1.0;
	float turn = atan(p.x, p.y) / TAU + h + dir * uTime * (0.05 + 0.11 * h) / (ring * 0.35 + 1.0);
	float cell = fract(turn) * count;
	float index = floor(cell);
	vec2 uv = vec2(fract(cell), fract(r));
	float on = step(0.4, noise(vec2(index * 0.16, ring * 0.45 + uTime * 0.09)));
	float glyph = texture2D(uPhrase, vec2((mod(index, uPhraseLen) + uv.x) / uPhraseLen, uv.y)).r;
	float dotted = smoothstep(0.13, 0.05, length((uv - 0.5) * vec2(0.66, 1.0)));
	return mix(dotted * 0.4, glyph, on);
}

// a mirror's response: dark floor, grey horizon, hard bright sky
float chrome(float x) {
	x = fract(x);
	float v = mix(0.06, 0.46, smoothstep(0.02, 0.44, x));
	v = mix(v, 1.0, smoothstep(0.44, 0.55, x));
	v = mix(v, 0.70, smoothstep(0.58, 0.86, x));
	return mix(v, 0.06, smoothstep(0.90, 1.0, x));
}

void main() {
	vec2 px = gl_FragCoord.xy / uDpr;
	float side = min(uSize.x, uSize.y);
	vec2 centre = vec2((uSize.x + uEdge.x * 0.55) * 0.5, (uSize.y + uEdge.y * 0.35) * 0.5);
	vec2 p = px - centre;
	float radius = clamp(side * 0.27, 84.0, 210.0);
	float spacing = clamp(side / 34.0, 15.0, 21.0);

	// --- console shape
	vec2 q = p / radius - uPointer * 0.05;
	float wob = 0.035 + 0.13 * uEnergy;
	q += wob * vec2(sin(q.y * 2.6 + uTime * 0.9), cos(q.x * 2.3 + uTime * 0.7));
	q *= 1.0 + 0.05 * dot(q, uPointer);
	float corner = mix(0.24, 1.0, uMorph);
	vec2 b = abs(q) - 1.0 + corner;
	float d = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0) - corner;

	// --- rings, pushed aside by the console
	vec2 rp = p * (1.0 - 0.2 * exp(-max(d, 0.0) * 2.4)) - uPointer * 10.0;
	float text = rings(rp, spacing);
	float fade = smoothstep(0.02, 0.5, d);
	vec3 col = mix(INK, PAPER, text * (0.22 + 0.72 * fade));

	// --- chrome
	float edge = 1.5 / radius;
	float inside = smoothstep(edge, -edge, d);
	if (inside > 0.0) {
		float rim = 1.0 - clamp(-d / 0.55, 0.0, 1.0);
		float height = sqrt(max(1.0 - rim * rim, 0.0));
		float flow = 0.34 * sin(q.x * 1.25 + q.y * 0.9 + uTime * 0.22 + uPointer.x * 0.9)
			+ 0.26 * sin(q.y * 1.8 - q.x * 0.7 - uTime * 0.17 + uPointer.y * 0.9)
			+ 0.14 * (noise(q * 1.4 + uTime * 0.12) - 0.5);
		float g = 0.42 + flow + (1.0 - height) * 0.42;
		float split = 0.022 + 0.05 * rim + 0.03 * uEnergy;
		vec3 metal = vec3(chrome(g + split), chrome(g), chrome(g - split));
		metal = mix(metal, metal * vec3(0.93, 0.96, 1.05), 0.7);

		vec2 suv = q / 1.62 + 0.5;
		float inScreen = step(0.0, suv.x) * step(suv.x, 1.0) * step(0.0, suv.y) * step(suv.y, 1.0);
		float type = texture2D(uScreen, suv).r * inScreen * (1.0 - smoothstep(0.0, 0.45, uMorph));
		float lum = dot(metal, vec3(0.3, 0.6, 0.1));
		metal = mix(metal, vec3(1.0 - smoothstep(0.42, 0.52, lum)), type);
		col = mix(col, metal, inside);
	}

	// --- dissolve into the page through an ordered dither
	float gone = 0.0;
	if (uEdge.x > 0.0) gone = max(gone, 1.0 - px.x / uEdge.x);
	if (uEdge.y > 0.0) gone = max(gone, 1.0 - px.y / uEdge.y);
	gone = max(gone, 1.0 - uReveal * 1.6 + length(p) / length(uSize));
	float a = step(gone, bayer8(px / 4.0) * 0.98 + 0.01);
	gl_FragColor = vec4(col * a, a);
}`;
