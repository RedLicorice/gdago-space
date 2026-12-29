// The mark is made of grains packed so close that it looks solid. They run down like wax, come
// loose as a cloud of particles, and pack together again into the title and the button.

/** Longest wait of a grain before it comes loose, as a share of the whole flight. */
const WAIT = 0.45;

export const grainVertex = /* glsl */ `
attribute vec2 aFrom;      // css px, y down
attribute vec2 aTo;
attribute vec4 aMelt;      // how far it runs down (css px), how much the metal stretches there, order of leaving, random
attribute vec3 aColorFrom;
attribute vec3 aColorTo;
uniform vec2 uSize;
uniform float uDpr;
uniform float uTime;
uniform float uMelt;       // 0 the mark, 1 all run down
uniform float uFly;        // 0 still metal, 1 the text
uniform vec2 uStep;        // distance between grains: in the mark, in the text (css px)
varying vec3 vColor;
varying float vSize;
void main() {
	vec2 melted = aFrom + vec2(
		uMelt * 3.0 * sin(aFrom.y * 0.035 + uTime * 1.6),
		uMelt * aMelt.x);

	float t = clamp((uFly - aMelt.z * ${WAIT.toFixed(2)}) / ${(1 - WAIT).toFixed(2)}, 0.0, 1.0);
	float e = t * t * t * (t * (6.0 * t - 15.0) + 10.0);
	float loose = sin(t * 3.14159);
	vec2 p = mix(melted, aTo, e);
	// currents shared by neighbours, plus a little of its own
	vec2 q = p * 0.013 + aMelt.w * 0.9;
	vec2 current = vec2(
		sin(q.y * 1.7 + uTime * 0.9) + 0.6 * sin(q.y * 3.9 - q.x * 1.3 - uTime * 1.3),
		cos(q.x * 1.5 - uTime * 0.8) + 0.6 * cos(q.x * 4.3 + q.y * 1.1 + uTime * 1.1));
	float angle = aMelt.w * 6.28318 * 7.0;
	p += loose * (0.045 * uSize.x * current + 0.03 * uSize.x * fract(aMelt.w * 13.0) * vec2(cos(angle), sin(angle)));
	// it falls before the text calls it
	p.y += loose * (1.0 - t) * 0.12 * uSize.y;

	// packed grains overlap; on their own they are specks
	float close = uStep.x * 1.7 * mix(1.0, aMelt.y, uMelt);
	float speck = 1.1 + 0.9 * aMelt.w;
	float size = mix(mix(close, speck, smoothstep(0.0, 0.2, t)), uStep.y * 1.6, smoothstep(0.82, 1.0, t));
	vSize = max(size * uDpr, 1.0);
	gl_PointSize = vSize;
	gl_Position = vec4(p / uSize * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
	vColor = mix(aColorFrom, aColorTo, e);
}`;

export const grainFragment = /* glsl */ `
precision mediump float;
varying vec3 vColor;
varying float vSize;
void main() {
	float r = length(gl_PointCoord - 0.5) * vSize;
	float a = clamp(0.5 * vSize - r + 0.5, 0.0, 1.0);
	gl_FragColor = vec4(vColor * a, a);
}`;
