import { common, owl, sdf } from './glsl.ts';

// The story figure is drawn twice: first one pixel per character cell, giving how bright that
// character is, then the characters themselves at full size.

/** How bright each cell is. Forms: 0 a phone, 1 modified, 2 the owl, 3 many owls. */
export const shapeFragment = /* glsl */ `
precision highp float;
uniform vec2 uGrid;     // cells
uniform vec2 uCell;     // css px
uniform float uTime;
uniform float uFrom;    // form
uniform float uTo;      // form
uniform float uMix;     // 0 uFrom, 1 uTo
uniform float uApart;   // 0 assembled, 1 taken apart

${common}
${sdf}
${owl}

// a phone in five layers: glass, frame, board, battery, back with its cameras
float phone(vec3 p, float apart) {
	p.z += 0.62 * apart;
	float gap = 0.4 * apart + 0.075;
	float d = box(p - vec3(0.0, 0.0, 4.0 * gap), vec3(0.62, 1.12, 0.028), 0.027);
	vec3 q = p - vec3(0.0, 0.0, 3.0 * gap);
	d = min(d, max(box(q, vec3(0.62, 1.12, 0.036), 0.035), -box(q, vec3(0.52, 1.02, 0.2), 0.02)));
	q = p - vec3(0.0, 0.0, 2.0 * gap);
	d = min(d, box(q - vec3(0.0, 0.62, 0.0), vec3(0.5, 0.36, 0.022), 0.02));
	d = min(d, box(q - vec3(-0.18, 0.62, 0.05), vec3(0.16, 0.16, 0.05), 0.01));
	d = min(d, box(q - vec3(0.26, 0.74, 0.05), vec3(0.12, 0.1, 0.05), 0.01));
	d = min(d, box(p - vec3(0.0, -0.32, gap), vec3(0.44, 0.5, 0.045), 0.03));
	d = min(d, box(p, vec3(0.62, 1.12, 0.036), 0.035));
	return min(d, disc(p - vec3(0.0, 0.62, -0.05), 0.26, 0.06, 0.03));
}
// the same phone, with parts it was never sold with
float modded(vec3 p) {
	float d = phone(p + vec3(0.0, 0.18, 0.0), 0.0);
	d = min(d, capsule(p, vec3(-0.4, 0.8, 0.1), vec3(-0.72, 1.36, 0.1), 0.045));
	d = min(d, length(p - vec3(-0.72, 1.38, 0.1)) - 0.1);
	d = min(d, box(p - vec3(0.72, 0.1, 0.12), vec3(0.2, 0.4, 0.17), 0.05));
	vec3 k = p - vec3(0.96, 0.22, 0.12);
	k.xz *= rot(TAU / 4.0);
	d = min(d, disc(k, 0.13, 0.08, 0.02));
	vec2 dish = vec2(length(p.xy - vec2(0.24, 0.62)), p.z - 0.46);
	d = min(d, abs(length(dish - vec2(0.0, 0.34)) - 0.42) - 0.03 + step(0.12, dish.y) * 0.2);
	return min(d, capsule(p, vec3(0.24, 0.62, 0.2), vec3(0.24, 0.62, 0.44), 0.05));
}
// the owl's team: the same maker's work, in formation
const float SCALE = 0.36;
vec3 member(vec3 p) {
	vec2 id = clamp(floor(p.xy / vec2(0.8, 0.88) + 0.5), -1.0, 1.0);
	vec3 q = p - vec3(id * vec2(0.8, 0.88), 0.0);
	q.y -= 0.03 * sin(uTime * 1.6 + id.x * 1.9 + id.y * 2.7);
	return q / SCALE;
}
float team(vec3 p) { return owl(member(p)) * SCALE; }
// eyes drawn as light, dark, light: too fine for shading alone at one character per pixel
float eyes(vec3 p, float v) {
	float r = length(vec2(abs(p.x) - 0.31, p.y - 0.44));
	if (p.z < 0.2 || r > 0.33) return v;
	return r < 0.12 ? 1.0 : r < 0.23 ? 0.03 : 0.95;
}
float form(float id, vec3 p) {
	if (id < 0.5) return phone(p, uApart * (0.92 + 0.08 * sin(uTime * 1.1)));
	if (id < 1.5) return modded(p);
	if (id < 2.5) return owl(p);
	return team(p);
}
// 1 when the figure is this form, 0 when it is another
float is(float id) { return mix(step(abs(uFrom - id), 0.5), step(abs(uTo - id), 0.5), uMix); }
float map(vec3 p) {
	float d = form(uFrom, p);
	if (uMix > 0.0) {
		d = mix(d, form(uTo, p), uMix);
		d = mix(d, length(p) - 0.85, 2.4 * uMix * (1.0 - uMix));
	}
	return d;
}
void main() {
	vec2 size = uGrid * uCell;
	vec2 q = (gl_FragCoord.xy - 0.5 * uGrid) * uCell / (0.5 * min(size.x, size.y)) * 1.42;
	// taken apart, the phone is seen from the side; the team faces you
	float aside = is(0.0), facing = is(3.0);
	mat2 yaw = rot(mix(-0.35 + 0.5 * sin(uTime * 0.45), -0.95 + 0.16 * sin(uTime * 0.5), aside) * (1.0 - 0.6 * facing));
	mat2 pitch = rot(0.12 + 0.2 * aside);
	vec3 ro = vec3(0.0, 0.0, 6.0), rd = normalize(vec3(q, 0.0) - ro);
	ro.yz *= pitch; rd.yz *= pitch;
	ro.xz *= yaw; rd.xz *= yaw;
	float t = 3.6, d = 1.0;
	for (int i = 0; i < 64; i++) {
		d = map(ro + rd * t);
		if (d < 0.004 || t > 8.4) break;
		t += d * 0.8;
	}
	float v = 0.0;
	if (d < 0.02) {
		vec3 s = ro + rd * t;
		vec2 e = vec2(1.0, -1.0) * 0.006;
		vec3 n = normalize(e.xyy * map(s + e.xyy) + e.yyx * map(s + e.yyx)
			+ e.yxy * map(s + e.yxy) + e.xxx * map(s + e.xxx));
		// light stays with the viewer
		n.xz = yaw * n.xz; n.yz = pitch * n.yz;
		float light = max(dot(n, normalize(vec3(-0.55, 0.65, 0.6))), 0.0);
		float rim = pow(1.0 - max(n.z, 0.0), 3.0);
		// parts throw shade on what is behind them, so seams and eye sockets stay readable
		vec3 up = n;
		up.yz = up.yz * pitch; up.xz = up.xz * yaw;
		float open = clamp(map(s + up * 0.16) / 0.16, 0.0, 1.0) * clamp(0.3 + map(s + up * 0.4) / 0.4, 0.0, 1.0);
		v = (0.1 + 1.05 * pow(light, 1.6)) * mix(0.25, 1.0, open) + 0.45 * rim * open;
		float near = smoothstep(0.75, 1.0, is(2.0));
		if (near > 0.0) v = mix(v, eyes(s, v), near);
		near = smoothstep(0.75, 1.0, facing);
		if (near > 0.0) v = mix(v, eyes(member(s), v), near);
	}
	gl_FragColor = vec4(vec3(min(v, 1.0)), 1.0);
}`;

/** The characters: the story's own words where the figure is still, noise where it changes. */
export const lettersFragment = /* glsl */ `
precision highp float;
uniform vec2 uGrid;
uniform vec2 uCell;
uniform float uDpr;
uniform float uTime;
uniform float uSettle;  // 1 every letter in place, 0 all scrambled
uniform sampler2D uShape;
uniform sampler2D uStory;
uniform sampler2D uNoise;

${common}

void main() {
	vec2 at = gl_FragCoord.xy / uDpr / uCell;
	vec2 cell = floor(at);
	if (cell.x >= uGrid.x || cell.y >= uGrid.y) discard;
	float v = texture2D(uShape, (cell + 0.5) / uGrid).r;
	float order = hash(cell + 3.0);
	float flicker = floor(uTime * 9.0 + order * 5.0);
	vec2 other = mod(cell + floor(vec2(hash(vec2(flicker, order)), hash(vec2(order, flicker))) * uGrid), uGrid);
	float story = texture2D(uStory, at / uGrid).r;
	float noisy = texture2D(uNoise, (other + fract(at)) / uGrid).r;
	float glyph = mix(noisy, story, step(order, uSettle));
	// the page of letters fades towards its borders; the figure also gets a body behind its letters
	float page = 0.06 * smoothstep(0.5, 0.2, length(at / uGrid - 0.5));
	float a = min(glyph * max(1.25 * pow(v, 0.8), page) + 0.2 * v, 1.0);
	gl_FragColor = vec4(PAPER * a, a);
}`;
