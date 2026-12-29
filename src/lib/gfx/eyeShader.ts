import { chrome, common, onePhrase, rings } from './glsl.ts';

/** Rings of text around an eye that opens: a paper-white pupil held by a rim of liquid chrome. */
export const eyeFragment = /* glsl */ `
precision highp float;
uniform vec2 uSize;     // css px
uniform float uDpr;
uniform float uTime;
uniform float uRadius;  // css px, 0 closed
uniform float uEdge;    // height of the dissolving top edge, css px
uniform float uPhraseLen;
uniform sampler2D uPhrase;

${common}
${onePhrase}
${rings}
${chrome}

void main() {
	vec2 px = gl_FragCoord.xy / uDpr;
	vec2 p = px - uSize * 0.5;
	float r = length(p), a = atan(p.y, p.x);
	float wobble = 1.0 + 0.012 * sin(a * 3.0 + uTime * 1.1) + 0.009 * sin(a * 5.0 - uTime * 1.6);
	float radius = uRadius * wobble;
	float rim = 5.0 + uRadius * 0.085;
	float outer = radius + rim * smoothstep(0.0, 24.0, uRadius);

	float spacing = clamp(min(uSize.x, uSize.y) / 30.0, 17.0, 27.0);
	float away = max(r - outer, 0.0) / spacing;
	vec2 rp = p * (1.0 - 0.1 * exp(-away * 0.4) * smoothstep(0.0, 60.0, uRadius));
	vec3 col = mix(INK, PAPER, rings(rp, spacing) * (0.3 + 0.64 * smoothstep(0.0, 3.0, away)));

	if (uRadius > 0.5) {
		float x = clamp((r - radius) / rim, 0.0, 1.0) * 2.0 - 1.0;
		float height = sqrt(max(1.0 - x * x, 0.0));
		float g = 0.46 + 0.3 * sin(a + 0.9 + uTime * 0.25) + 0.16 * sin(a * 3.0 - uTime * 0.4)
			+ 0.22 * x + (1.0 - height) * 0.3;
		float split = 0.02 + 0.05 * abs(x);
		vec3 metal = vec3(chrome(g + split), chrome(g), chrome(g - split));
		col = mix(col, metal, smoothstep(0.7, -0.7, r - outer));
		col = mix(col, PAPER, smoothstep(0.7, -0.7, r - radius));
	}
	float gone = 1.0 - (uSize.y - px.y) / uEdge;
	float shown = step(gone, bayer8(px / 4.0) * 0.98 + 0.01);
	gl_FragColor = vec4(col * shown, shown);
}`;
