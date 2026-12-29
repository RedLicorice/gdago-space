import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
// the iOS address bar resizes the viewport while scrolling: don't re-measure for that
ScrollTrigger.config({ ignoreMobileResize: true });
// after a stall (shader compile, image decode) carry on from the last frame shown, don't skip ahead
gsap.ticker.lagSmoothing(100, 33);

export { gsap, ScrollTrigger };

export const reducedMotion = () =>
	window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** Call `frame` on every GSAP tick, only while `el` is on screen. Returns a stop function. */
export function whileVisible(el: Element, frame: (time: number) => void): () => void {
	const io = new IntersectionObserver(([entry]) => {
		if (entry.isIntersecting) gsap.ticker.add(frame);
		else gsap.ticker.remove(frame);
	});
	io.observe(el);
	return () => {
		io.disconnect();
		gsap.ticker.remove(frame);
	};
}

/** Svelte action: a title arrives polished, and the acid brings its layers out once it is on screen. */
export function etch(node: HTMLElement) {
	if (reducedMotion()) return;
	node.classList.add('polished');
	const io = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return;
			io.disconnect();
			node.classList.remove('polished');
		},
		{ rootMargin: '0px 0px -18% 0px' }
	);
	io.observe(node);
	return { destroy: () => io.disconnect() };
}
