import { common } from './glsl.ts';

/** Characters a layer of steel is drawn with, by slope: 0, 45, 90 and 135 degrees. */
export const STROKES = '-/|\\';

// Damascus steel as a page background: the layers of type/steel.py, still hot enough to flow.
// One mid grey at low opacity reads as silver on light paper and as a faint sheen on dark paper.
export const fragment = /* glsl */ `
precision highp float;
uniform vec2 uSize;        // css px
uniform float uDpr;
uniform float uTime;
uniform float uEtch;       // 0 polished, 1 every layer out
uniform float uLight;      // 0..1, where the light falls as the page scrolls
uniform sampler2D uStrokes;

${common}

const vec2 CELL = vec2(9.0, 15.0);

float swell(vec2 p) { return noise(p) * 2.0 - 1.0; }
// layer number at a point: ladder grooves make the layers rise and fall, the hammer does the rest
float layer(vec2 p) {
	float t = uTime * 0.05;
	float x = p.x + 70.0 * swell(p / vec2(330.0, 240.0) + 5.0 - t * 0.5);
	float grooves = 0.5 + 0.5 * swell(p / vec2(420.0, 300.0) + 90.0);
	return p.y / 23.0 - t * 1.6 + 1.7 * grooves * cos(x / 118.0 * TAU * 0.5)
		+ 3.6 * swell(p / vec2(300.0, 230.0) + vec2(7.0 + t * 0.4, t))
		+ 0.9 * swell(p / vec2(110.0, 90.0) + vec2(-t, 30.0 + t));
}
/** How far the acid and the layers cover a point: 0 bright steel, 1 dark steel. */
float dark(vec2 p, float soft) {
	// the acid bites unevenly: some places come out before others
	float bite = smoothstep(0.0, 0.5, uEtch * 1.5 - noise(p / vec2(260.0, 180.0) + 60.0));
	float share = (0.36 + 0.24 * swell(p / vec2(170.0, 90.0) + 4.0)) * bite;
	float across = abs(fract(layer(p)) - 0.5);   // from the middle of a dark layer, in layers
	return smoothstep(soft, -soft, across - share * 0.5) * bite;
}
vec2 slope(vec2 p) {
	float f = layer(p);
	return vec2(layer(p + vec2(1.0, 0.0)) - f, layer(p + vec2(0.0, 1.0)) - f);
}
void main() {
	vec2 px = gl_FragCoord.xy / uDpr;
	// a broad band of light crosses the plate at a slant: scrolling moves it, and it sways by itself
	float along = (px.x + (uSize.y - px.y) * 0.45) / (uSize.x + uSize.y * 0.45);
	float shine = exp(-pow((along - mix(-0.1, 1.1, uLight) - 0.12 * sin(uTime * 0.35)) * 3.2, 2.0));

	// under the light the layers break up into characters
	vec2 cell = floor(px / CELL);
	float body;
	if (hash(cell + 3.0) < smoothstep(0.45, 1.0, shine)) {
		vec2 at = (cell + 0.5) * CELL;
		vec2 s = slope(at);
		float stroke = mod(floor(fract(atan(s.x, -s.y) / (TAU * 0.5)) * 4.0 + 0.5), 4.0);
		vec2 uv = fract(px / CELL);
		body = 1.5 * dark(at, 0.12) * texture2D(uStrokes, vec2((stroke + uv.x) / 4.0, uv.y)).r;
	} else {
		body = dark(px, 0.7 * max(length(slope(px)), 1e-4));
	}
	float fade = smoothstep(0.0, 160.0, px.y) * smoothstep(0.0, 160.0, uSize.y - px.y);
	float a = body * fade * (0.09 + 0.17 * shine);
	gl_FragColor = vec4(vec3(0.60, 0.63, 0.68) * a, a);
}`;
