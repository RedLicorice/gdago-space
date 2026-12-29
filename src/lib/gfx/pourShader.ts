import { common, onePhrase } from './glsl.ts';

// Thin rings of letters around the mark, like the wheels of a combination lock. Cell by cell the
// mark dissolves into the letters that cover it; each ring turns, slows down and stops where its
// letters make up the text; then, cell by cell again, the letters give way to the text itself.
// Outer rings go first: they are already in place while the heart of the mark is still dissolving.
//
// The two drawings hold what to paint, not colours: red says how red, green how muted, blue
// whether it is a layer of the red steel.

export const pourFragment = /* glsl */ `
precision highp float;
uniform vec2 uCanvas;      // css px, y down like everything here
uniform float uDpr;
uniform float uFly;        // 0 the mark, 1 the text
uniform vec4 uBox;         // where the drawings go: left, top, width, height
uniform vec2 uMiddle;      // of the mark
uniform float uReach;      // its radius
uniform float uCell;       // height of a letter
uniform sampler2D uMark;
uniform sampler2D uText;
uniform sampler2D uPhrase;
uniform float uPhraseLen;
uniform vec3 uSteel;
uniform vec3 uMuted;
uniform vec3 uRed;
uniform vec3 uLayer;
${common}
${onePhrase}
const float WAIT = 0.42;   // of the whole time, between the first ring and the last

vec4 look(sampler2D drawing, vec2 p) {
	vec2 uv = (p - uBox.xy) / uBox.zw;
	vec2 on = step(0.0, uv) * step(uv, vec2(1.0));
	return texture2D(drawing, vec2(uv.x, 1.0 - uv.y)) * on.x * on.y;
}
// how much ink there is around a point
vec4 ink(sampler2D drawing, vec2 p) {
	vec2 e = vec2(0.26, -0.26) * uCell;
	vec4 sum = look(drawing, p) + look(drawing, p + e.xx) + look(drawing, p + e.xy)
		+ look(drawing, p + e.yx) + look(drawing, p + e.yy);
	return min(sum / max(sum.a, 1e-4) * min(sum.a * 0.36, 1.0), 1.0);
}
// clockwise from the top
vec2 place(float r, float angle) { return uMiddle + r * vec2(sin(angle), -cos(angle)); }

void main() {
	vec2 p = vec2(gl_FragCoord.x, uCanvas.y * uDpr - gl_FragCoord.y) / uDpr;
	vec2 v = p - uMiddle;
	float r = length(v), angle = atan(v.x, -v.y);
	float ring = floor(r / uCell), middle = (ring + 0.5) * uCell;
	float own = hash(vec2(ring, 3.0));

	float inner = 1.0 - min(middle / (uReach * 1.05), 1.0);
	float t = clamp((uFly - WAIT * (0.8 * inner + 0.2 * own)) / (1.0 - WAIT), 0.0, 1.0);
	// neighbours turn opposite ways, as in rings() in glsl.ts
	float dir = 1.0 - 2.0 * mod(ring, 2.0);
	float whole = dir * uReach * (0.35 + 0.5 * own) / max(middle, uReach * 0.3);
	float x = 1.0 - smoothstep(0.0, 0.8, t);
	float turned = whole * (1.0 - x * sqrt(x));

	float count = max(floor(TAU * (ring + 0.5) / 0.62), 1.0);
	float still = floor(fract(angle / TAU) * count);
	float along = fract((angle - turned) / TAU) * count;
	float index = floor(along);
	float home = (index + 0.5) / count * TAU;

	// a letter leaves the mark, and joins the text, at a moment of its own
	float leaves = 0.2 + 0.4 * hash(vec2(index, ring + 11.0));
	float joins = 0.22 + 0.4 * hash(vec2(index, ring + 47.0));
	float glyph = glyphAt(index, ring, vec2(fract(along), fract(r / uCell)));
	vec4 before = ink(uMark, place(middle, home)) * (1.0 - smoothstep(leaves, leaves + 0.14, t));
	// the strokes of the text are thin: their letters need more ink to be read
	vec4 after = min(ink(uText, place(middle, home + whole)) * 2.4, 1.0) * smoothstep(joins, joins + 0.14, t);
	vec4 letter = before.a > after.a ? before : after;
	// a faint body behind them, cut into the same rings
	vec4 body = look(uText, place(r, angle - turned + whole)) * smoothstep(0.45, 0.85, t) * 0.32;
	vec4 c = letter * glyph;
	c = c.a > body.a ? c : body;

	vec2 cell = vec2(still, ring);
	float solid = step(t, 0.02 + 0.36 * hash(cell + 5.0));
	float covered = min(ink(uMark, place(middle, (still + 0.5) / count * TAU)).a * 6.0, 1.0);
	c = mix(c, look(uMark, p), solid * max(covered, look(uMark, p).a));
	c = mix(c, look(uText, p), step(0.8 + 0.19 * hash(cell + 23.0), t));

	vec3 what = c.rgb / max(c.a, 1e-4);
	vec3 color = mix(mix(uSteel, uMuted, what.g), mix(uRed, uLayer, what.b), what.r);
	gl_FragColor = vec4(color * c.a, c.a);
}`;
