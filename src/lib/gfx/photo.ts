/** Draw `img` over a whole w x h canvas with the crop of `object-fit: cover`. */
export function drawCover(
	ctx: CanvasRenderingContext2D,
	img: HTMLImageElement,
	w: number,
	h: number
) {
	const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
	const [dw, dh] = [img.naturalWidth * scale, img.naturalHeight * scale];
	ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

/** Fetch a lazy image well before the browser would, so its effect is ready when it scrolls in. */
export function fetchAhead(img: HTMLImageElement): () => void {
	const observer = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return;
			observer.disconnect();
			img.loading = 'eager';
		},
		{ rootMargin: '150% 0px' }
	);
	observer.observe(img);
	return () => observer.disconnect();
}
