import { chrome, common, owl, rings, sdf } from './glsl.ts';
import { thinning } from './panel.ts';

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

// One pass draws everything: rings of text in polar coordinates and a ray-marched body of liquid
// chrome in front of them, on nothing: the page shows through.
export const fragment = /* glsl */ `
precision highp float;
uniform vec2 uSize;        // these are explained in panel.ts
uniform vec2 uOrigin;
uniform vec4 uKeep;
uniform float uSpacing;
uniform float uReveal;
uniform float uMetal;
uniform vec3 uHeart;
uniform float uRadius;
uniform vec3 uInk;         // colour of the words
uniform float uDpr;
uniform float uTime;
uniform vec2 uPointer;     // -1..1, eased
uniform float uFrom;       // FORMS index
uniform float uTo;         // FORMS index
uniform float uMix;        // 0 uFrom, 1 uTo
uniform float uEnergy;     // how molten the metal is
uniform vec2 uTurn;        // pitch, yaw
uniform sampler2D uPhrase;
uniform float uPhraseLen;
uniform sampler2D uPhraseNext;
uniform float uPhraseNextLen;
uniform float uSwap;       // 0 uPhrase, 1 uPhraseNext: spreads outwards from the metal
uniform sampler2D uScreen;

${common}
float glyphAt(float index, float ring, vec2 uv) {
	// the wave leaves one ring of dots between the old words and the new ones
	float front = uSwap * (length(uOrigin + uSize * 0.5) / uSpacing + 2.0);
	if (ring < front - 1.5)
		return texture2D(uPhraseNext, vec2((mod(index, uPhraseNextLen) + uv.x) / uPhraseNextLen, uv.y)).r;
	if (ring < front) return -1.0;
	return texture2D(uPhrase, vec2((mod(index, uPhraseLen) + uv.x) / uPhraseLen, uv.y)).r;
}
${rings}
${thinning}
${chrome}
${sdf}
float prompt(vec3 p) {
	float d = smin(capsule(p, vec3(-0.85, 0.62, 0.0), vec3(-0.08, 0.05, 0.0), 0.19),
		capsule(p, vec3(-0.85, -0.52, 0.0), vec3(-0.08, 0.05, 0.0), 0.19), 0.12);
	// the caret swells and shrinks where a flat one would blink
	float caret = 0.1 + 0.08 * smoothstep(-0.3, 0.3, sin(uTime * 4.0));
	return min(d, capsule(p, vec3(0.2, -0.6, 0.0), vec3(0.9, -0.6, 0.0), caret));
}
${owl}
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
// the chevron in the middle of the mark, flat: its outline is in mark.ts
float chevron(vec3 p) {
	vec2 q = vec2((p.x - uHeart.x) / uHeart.z + 500.0, abs((p.y - uHeart.y) / uHeart.z));
	float d = max(dot(q - vec2(556.0, 0.0), vec2(0.681, 0.732)), dot(q - vec2(404.0, 0.0), vec2(-0.682, -0.732)));
	d = max(d, dot(q - vec2(257.0, 137.0), vec2(-0.736, 0.678))) * uHeart.z;
	return max(d, abs(p.z) - 0.06);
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
	float m = smoothstep(0.0, 1.0, uMetal);
	vec3 flat_ = p;
	p = mix(p, warp(p), m);
	float d = form(uFrom, p);
	if (uMetal < 1.0) {
		// the chevron swells into a drop, the drop takes the form
		float grown = max(1.0 + min(uMetal, 0.0), 0.01);
		d = mix(chevron(flat_ / grown) * grown, d, m);
		d = mix(d, length(p) - 0.8, 2.6 * m * (1.0 - m));
	}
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
	vec2 px = gl_FragCoord.xy / uDpr - uOrigin;
	vec2 p = px - uSize * 0.5;

	// --- rings, pushed aside by the metal
	float around = length(p) / uRadius - 1.05;
	vec2 rp = p * (1.0 - 0.2 * exp(-max(around, 0.0) * 2.4)) - uPointer * 10.0;
	float words = 0.0, thin = thinned(px);
	if (thin < 1.0 && uReveal > 0.0) words = rings(rp, uSpacing, thin) * shade(around, thin);
	vec4 col = vec4(uInk, 1.0) * words;
	// they come in as dots that grow outwards, and leave the middle to the mark until there is metal
	float gone = 1.0 - uReveal * 2.2 + length(p) / length(uOrigin + uSize * 0.5);
	col *= step(gone, bayer8(px / 4.0) * 0.98 + 0.01);
	col *= mix(smoothstep(0.1, 0.3, around), 1.0, smoothstep(0.55, 1.0, uMetal));

	// --- liquid chrome
	vec2 q = p / uRadius - uPointer * 0.05;
	if (uMetal > -1.0 && dot(q, q) < 2.6) {
		float awake = smoothstep(0.0, 1.0, uMetal);
		mat2 yaw = rot(awake * (uTurn.y + 0.42 * sin(uTime * 0.55) + uPointer.x * 0.35));
		mat2 pitch = rot(awake * (uTurn.x + 0.1 * sin(uTime * 0.41) - uPointer.y * 0.25));
		vec3 ro = vec3(0.0, 0.0, 5.0);
		vec3 rd = normalize(vec3(q, 0.0) - ro);
		vec3 lo = ro, ld = rd;
		lo.yz *= pitch; ld.yz *= pitch;
		lo.xz *= yaw; ld.xz *= yaw;

		// keep the closest approach: just outside the silhouette it gives a smooth edge
		float pixel = 1.0 / (uRadius * uDpr);
		float t = 3.3, best = 1e3, at = t;
		for (int i = 0; i < 72; i++) {
			float d = map(lo + ld * t);
			if (d < best) { best = d; at = t; }
			if (d < 0.0015 || t > 6.7) break;
			t += d * 0.82;
		}
		float cover = 1.0 - smoothstep(0.0015, 0.0015 + 1.6 * pixel, best);
		// in the opening the flat steel of the mark lies underneath and turns into this
		cover *= max(smoothstep(0.0, 0.2, uMetal), step(0.001, uReveal));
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
			float face = consoleness() * awake;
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
			float type = texture2D(uScreen, suv).r * inScreen * step(0.5, n.z) * face * smoothstep(0.9, 1.0, uMetal);
			float lum = dot(metal, vec3(0.3, 0.6, 0.1));
			metal = mix(metal, vec3(1.0 - smoothstep(0.42, 0.52, lum)), type);
			col = mix(col, vec4(metal, 1.0), cover);
		}
	}
	gl_FragColor = col;
}`;
