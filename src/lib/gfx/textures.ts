const FONT = "'Geist Mono Variable', ui-monospace, monospace";

function canvas2d(width: number, height: number) {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext('2d')!;
	ctx.fillStyle = '#000';
	ctx.fillRect(0, 0, width, height);
	ctx.fillStyle = '#fff';
	return { canvas, ctx };
}

/** One row of equal cells, a character in each: the shader wraps it around the rings. */
export function phraseStrip(phrase: string): HTMLCanvasElement {
	const cell = 34;
	const { canvas, ctx } = canvas2d(cell * phrase.length, 52);
	ctx.font = `500 44px ${FONT}`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	[...phrase].forEach((ch, i) => ctx.fillText(ch, (i + 0.5) * cell, 28));
	return canvas;
}

export const SCREEN_SIZE = 720;

/** The console's contents: window dots, then the lines typed so far. */
export function drawScreen(canvas: HTMLCanvasElement, lines: string[], caret: boolean) {
	const ctx = canvas.getContext('2d')!;
	ctx.fillStyle = '#000';
	ctx.fillRect(0, 0, SCREEN_SIZE, SCREEN_SIZE);
	ctx.fillStyle = '#fff';
	for (let i = 0; i < 3; i++) {
		ctx.beginPath();
		ctx.arc(24 + i * 38, 30, 11, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.font = `500 50px ${FONT}`;
	ctx.textBaseline = 'top';
	lines.forEach((line, i) => ctx.fillText(line, 12, 96 + i * 76));
	if (caret) {
		const last = lines.length - 1;
		const x = 16 + ctx.measureText(lines[last] ?? '').width;
		ctx.fillRect(x, 96 + Math.max(last, 0) * 76, 26, 50);
	}
}
