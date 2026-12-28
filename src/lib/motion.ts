import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
// the iOS address bar resizes the viewport while scrolling: don't re-measure for that
ScrollTrigger.config({ ignoreMobileResize: true });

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

/** Svelte action: a heading stretches along its font's width axis as it scrolls in. */
export function stretch(node: HTMLElement) {
	if (reducedMotion()) return;
	const tween = gsap.fromTo(
		node,
		{ fontStretch: '60%' },
		{
			fontStretch: '118%',
			ease: 'none',
			scrollTrigger: { trigger: node, start: 'top 96%', end: 'top 55%', scrub: 0.4 }
		}
	);
	return {
		destroy() {
			tween.scrollTrigger?.kill();
			tween.kill();
		}
	};
}
