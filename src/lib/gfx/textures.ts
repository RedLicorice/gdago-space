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
export function phraseStrip(phrase: string, height = 52): HTMLCanvasElement {
	const cell = Math.round(height * 0.654);
	const { canvas, ctx } = canvas2d(cell * phrase.length, height);
	ctx.font = `500 ${height * 0.846}px ${FONT}`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	[...phrase].forEach((ch, i) => ctx.fillText(ch, (i + 0.5) * cell, height * 0.54));
	return canvas;
}

/** A page of characters, one per cell, `text` running on from row to row. */
export function letterPage(text: string, cols: number, rows: number, cell: [number, number]) {
	const { canvas, ctx } = canvas2d(Math.round(cols * cell[0]), Math.round(rows * cell[1]));
	ctx.font = `600 ${cell[1] * 1.04}px ${FONT}`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	for (let i = 0; i < cols * rows; i++) {
		const x = ((i % cols) + 0.5) * cell[0];
		ctx.fillText(text[i % text.length], x, (Math.floor(i / cols) + 0.54) * cell[1]);
	}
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
	ctx.font = `500 42px ${FONT}`;
	ctx.textBaseline = 'top';
	lines.forEach((line, i) => ctx.fillText(line, 12, 92 + i * 64));
	if (caret) {
		const last = lines.length - 1;
		const x = 16 + ctx.measureText(lines[last] ?? '').width;
		ctx.fillRect(x, 92 + Math.max(last, 0) * 64, 22, 44);
	}
}
