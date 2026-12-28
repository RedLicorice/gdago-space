export const vertex = /* glsl */ `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

/** Forms the metal can take. The number selects the branch in `form()` below. */
export const FORMS = { console: 0, prompt: 1, owl: 2, planet: 3, dial: 4, blocks: 5, house: 6 };
export type FormName = keyof typeof FORMS;

/** Resting pitch and yaw that show each form at its best, in radians. */
export const POSES: Record<FormName, [number, number]> = {
	console: [0.06, -0.2],
	prompt: [0.1, -0.3],
	owl: [0.05, -0.2],
	planet: [0.32, 0],
	dial: [0.15, -0.35],
	blocks: [0.55, 0.7],
	house: [0.38, 0.6]
};

// One pass draws everything: rings of text in polar coordinates, a ray-marched body of liquid
// chrome in front of them, and an ordered-dither edge where the panel dissolves into the page.
export const fragment = /* glsl */ `
precision highp float;
uniform vec2 uSize;        // css px
uniform float uDpr;
uniform float uTime;
uniform vec2 uPointer;     // -1..1, eased
uniform float uFrom;       // FORMS index
uniform float uTo;         // FORMS index
uniform float uMix;        // 0 uFrom, 1 uTo
uniform float uEnergy;     // how molten the metal is
uniform vec2 uTurn;        // pitch, yaw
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
}

float prompt(vec3 p) {
	float d = smin(capsule(p, vec3(-0.85, 0.62, 0.0), vec3(-0.08, 0.05, 0.0), 0.19),
		capsule(p, vec3(-0.85, -0.52, 0.0), vec3(-0.08, 0.05, 0.0), 0.19), 0.12);
	// the caret swells and shrinks where a flat one would blink
	float caret = 0.1 + 0.08 * smoothstep(-0.3, 0.3, sin(uTime * 4.0));
	return min(d, capsule(p, vec3(0.2, -0.6, 0.0), vec3(0.9, -0.6, 0.0), caret));
}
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
}
float planet(vec3 p) {
	vec3 g = p;
	g.xz *= rot(uTime * 0.35);
	float land = sin(g.x * 5.0 + 1.3) * cos(g.y * 4.4 + g.z * 2.6) + 0.6 * sin(g.z * 6.2 - g.x * 2.0);
	float d = length(p) - 0.68 - 0.035 * smoothstep(-0.15, 0.35, land);
	p.xy *= rot(0.38);
	vec2 q = abs(vec2(length(p.xz) - 1.06, p.y)) - vec2(0.13, 0.012);
	d = min(d, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.025);
	float a = uTime * 0.9;
	return min(d, length(p - vec3(cos(a), 0.0, sin(a)) * 1.06) - 0.13);
}
float dial(vec3 p) {
	float d = max(disc(p, 1.0, 0.2, 0.09), -disc(p - vec3(0.0, 0.0, 0.22), 0.8, 0.13, 0.04));
	float step30 = TAU / 12.0;
	float a = atan(p.x, p.y);
	vec3 t = p;
	t.xy *= rot(-floor(a / step30 + 0.5) * step30);
	d = min(d, box(t - vec3(0.0, 0.67, 0.12), vec3(0.03, 0.075, 0.05), 0.02));
	vec3 h = p;
	h.xy *= rot(-uTime * 0.7);
	d = min(d, capsule(h, vec3(0.0, 0.0, 0.17), vec3(0.0, 0.52, 0.17), 0.04));
	h = p;
	h.xy *= rot(-uTime * 0.7 / 12.0 - 2.1);
	d = min(d, capsule(h, vec3(0.0, 0.0, 0.17), vec3(0.0, 0.34, 0.17), 0.055));
	return min(d, box(p - vec3(1.06, 0.0, 0.0), vec3(0.1, 0.15, 0.1), 0.05));
}
float blocks(vec3 p) {
	// eight parts drift apart, then click into one
	float gap = 0.37 + 0.2 * smoothstep(-0.2, 0.7, sin(uTime * 1.5));
	return box(abs(p) - gap, vec3(0.34), 0.06);
}
float house(vec3 p) {
	p.y += 0.12;
	float d = box(p - vec3(0.0, -0.38, 0.0), vec3(0.72, 0.5, 0.6), 0.03);
	d = max(d, -box(p - vec3(-0.3, -0.52, 0.6), vec3(0.16, 0.37, 0.16), 0.02));
	d = max(d, -box(p - vec3(0.3, -0.3, 0.6), vec3(0.2, 0.17, 0.16), 0.02));
	d = max(d, -box(p - vec3(0.72, -0.3, 0.0), vec3(0.16, 0.17, 0.3), 0.02));
	vec2 slope = normalize(vec2(0.62, 0.9));
	float roof = abs(dot(vec2(abs(p.x), p.y - 0.78), slope)) - 0.07;
	roof = max(roof, max(abs(p.z) - 0.74, 0.08 - p.y));
	float gable = max(dot(vec2(abs(p.x), p.y - 0.74), slope), max(abs(p.z) - 0.57, 0.08 - p.y));
	d = min(d, min(roof, gable));
	return min(d, box(p - vec3(0.42, 0.72, -0.25), vec3(0.11, 0.3, 0.11), 0.02));
}
float form(float id, vec3 p) {
	if (id < 0.5) return box(p, vec3(1.0, 1.0, 0.2), 0.18);
	if (id < 1.5) return prompt(p);
	if (id < 2.5) return owl(p);
	if (id < 3.5) return planet(p);
	if (id < 4.5) return dial(p);
	if (id < 5.5) return blocks(p);
	return house(p);
}
// 1 while the metal is the console, 0 for any other form
float consoleness() {
	return smoothstep(0.7, 1.0, (uFrom < 0.5 ? 1.0 - uMix : 0.0) + (uTo < 0.5 ? uMix : 0.0));
}
vec3 warp(vec3 p) {
	float wob = 0.012 + 0.023 * consoleness() + 0.13 * uEnergy;
	return p + wob * vec3(sin(p.y * 2.6 + uTime * 0.9), cos(p.x * 2.3 + uTime * 0.7),
		sin(p.x * 2.1 + p.y * 1.7 + uTime * 0.8));
}
float map(vec3 p) {
	p = warp(p);
	float d = form(uFrom, p);
	if (uMix > 0.0) {
		// between two forms the metal gathers into a drop
		d = mix(d, form(uTo, p), uMix);
		d = mix(d, length(p) - 0.8, 2.6 * uMix * (1.0 - uMix));
	}
	if (uEnergy > 0.02) {
		for (int i = 0; i < 3; i++) {
			float k = float(i) * 2.1;
			vec3 o = vec3(cos(uTime * 1.3 + k), sin(uTime * 1.7 + k * 1.6), sin(uTime * 1.1 + k));
			d = smin(d, length(p - o * (0.5 + 0.65 * uEnergy)) - 0.17 * uEnergy, 0.3 * uEnergy);
		}
	}
	return d;
}
vec3 normalAt(vec3 p) {
	vec2 e = vec2(1.0, -1.0) * 0.004;
	return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx)
		+ e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}

void main() {
	vec2 px = gl_FragCoord.xy / uDpr;
	float side = min(uSize.x, uSize.y);
	vec2 centre = vec2((uSize.x + uEdge.x * 0.55) * 0.5, (uSize.y + uEdge.y * 0.35) * 0.5);
	vec2 p = px - centre;
	float radius = clamp(side * 0.31, 84.0, 230.0);
	float spacing = clamp(side / 34.0, 15.0, 21.0);

	// --- rings, pushed aside by the metal
	float around = length(p) / radius - 1.05;
	vec2 rp = p * (1.0 - 0.2 * exp(-max(around, 0.0) * 2.4)) - uPointer * 10.0;
	float text = rings(rp, spacing);
	vec3 col = mix(INK, PAPER, text * (0.2 + 0.74 * smoothstep(-0.1, 0.45, around)));

	// --- liquid chrome
	vec2 q = p / radius - uPointer * 0.05;
	if (dot(q, q) < 2.6) {
		mat2 yaw = rot(uTurn.y + 0.42 * sin(uTime * 0.55) + uPointer.x * 0.35);
		mat2 pitch = rot(uTurn.x + 0.1 * sin(uTime * 0.41) - uPointer.y * 0.25);
		vec3 ro = vec3(0.0, 0.0, 5.0);
		vec3 rd = normalize(vec3(q, 0.0) - ro);
		vec3 lo = ro, ld = rd;
		lo.yz *= pitch; ld.yz *= pitch;
		lo.xz *= yaw; ld.xz *= yaw;

		// keep the closest approach: just outside the silhouette it gives a smooth edge
		float pixel = 1.0 / (radius * uDpr);
		float t = 3.3, best = 1e3, at = t;
		for (int i = 0; i < 72; i++) {
			float d = map(lo + ld * t);
			if (d < best) { best = d; at = t; }
			if (d < 0.0015 || t > 6.7) break;
			t += d * 0.82;
		}
		float cover = 1.0 - smoothstep(0.0015, 0.0015 + 1.6 * pixel, best);
		if (cover > 0.0) {
			vec3 s = lo + ld * at;
			vec3 n = normalAt(s);
			vec3 ripple = 0.07 * vec3(sin(s.y * 3.1 + uTime * 0.6), sin(s.x * 2.7 - uTime * 0.5), 0.0);
			vec3 r = reflect(ld, normalize(n + ripple));
			// back to view space: the room stays still while the body turns
			r.xz = yaw * r.xz; r.yz = pitch * r.yz;
			vec3 vn = n;
			vn.xz = yaw * vn.xz; vn.yz = pitch * vn.yz;
			float rim = pow(1.0 - clamp(dot(vn, -rd), 0.0, 1.0), 2.0);
			float flow = 0.2 * sin(s.x * 1.25 + s.y * 0.9 + uTime * 0.22)
				+ 0.16 * sin(s.y * 1.8 - s.x * 0.7 - uTime * 0.17);
			float g = 0.5 + 0.34 * r.y + 0.1 * sin(r.x * 2.6 + 0.6) + flow;
			float split = 0.018 + 0.05 * rim + 0.02 * uEnergy;

			// the console's flat face would mirror a single tone: give it liquid of its own
			float face = consoleness();
			vec2 c = warp(s).xy;
			vec2 b = abs(c) - 0.76;
			float inset = 0.24 - length(max(b, 0.0)) - min(max(b.x, b.y), 0.0);
			float bevel = 1.0 - clamp(inset / 0.55, 0.0, 1.0);
			float pool = 0.34 * sin(c.x * 1.25 + c.y * 0.9 + uTime * 0.22 + uPointer.x * 0.9)
				+ 0.26 * sin(c.y * 1.8 - c.x * 0.7 - uTime * 0.17 + uPointer.y * 0.9)
				+ 0.14 * (noise(c * 1.4 + uTime * 0.12) - 0.5);
			g = mix(g, 0.42 + pool + (1.0 - sqrt(max(1.0 - bevel * bevel, 0.0))) * 0.42, face);
			split = mix(split, 0.022 + 0.05 * bevel + 0.03 * uEnergy, face);

			vec3 metal = vec3(chrome(g + split), chrome(g), chrome(g - split));
			metal *= mix(vec3(1.0), vec3(0.93, 0.96, 1.05), 0.7);

			// text is etched in whichever tone the metal under it is not
			vec2 suv = c / 1.62 + 0.5;
			float inScreen = step(0.0, suv.x) * step(suv.x, 1.0) * step(0.0, suv.y) * step(suv.y, 1.0);
			float type = texture2D(uScreen, suv).r * inScreen * step(0.5, n.z) * face;
			float lum = dot(metal, vec3(0.3, 0.6, 0.1));
			metal = mix(metal, vec3(1.0 - smoothstep(0.42, 0.52, lum)), type);
			col = mix(col, metal, cover);
		}
	}

	// --- dissolve into the page through an ordered dither
	float gone = 0.0;
	if (uEdge.x > 0.0) gone = max(gone, 1.0 - px.x / uEdge.x);
	if (uEdge.y > 0.0) gone = max(gone, 1.0 - px.y / uEdge.y);
	gone = max(gone, 1.0 - uReveal * 1.6 + length(p) / length(uSize));
	float a = step(gone, bayer8(px / 4.0) * 0.98 + 0.01);
	gl_FragColor = vec4(col * a, a);
}`;
