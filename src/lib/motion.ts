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
