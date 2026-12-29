import { halftoneWipe } from '#lib/gfx/halftone.ts';
import { reducedMotion } from '#lib/motion.ts';

type Theme = 'light' | 'dark';

// app.html reads the same key before first paint
const KEY = 'gdago-theme';
const systemTheme = (): Theme =>
	window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

/** Set or clear the override. Without one, `color-scheme: light dark` follows the system. */
function apply(theme: Theme | null) {
	const root = document.documentElement;
	if (theme) root.dataset.theme = theme;
	else delete root.dataset.theme;
	const paper = getComputedStyle(document.body).backgroundColor;
	document
		.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
		.forEach((meta) => (meta.content = paper));
}

/** The page colour of a theme that isn't on yet: put it on, read, put it back before any paint. */
function paperOf(theme: Theme) {
	const { dataset } = document.documentElement;
	const before = dataset.theme;
	dataset.theme = theme;
	const { backgroundColor } = getComputedStyle(document.body);
	if (before) dataset.theme = before;
	else delete dataset.theme;
	return backgroundColor;
}

/** Call `changed` when the theme flips, by the toggle or by the system. Returns a stop function. */
export function onThemeChange(changed: () => void): () => void {
	const system = window.matchMedia('(prefers-color-scheme: dark)');
	const toggle = new MutationObserver(changed);
	toggle.observe(document.documentElement, { attributeFilter: ['data-theme'] });
	system.addEventListener('change', changed);
	return () => {
		toggle.disconnect();
		system.removeEventListener('change', changed);
	};
}

let wipe: gsap.core.Timeline | undefined;

/** Flip the theme from `button`. Landing back on the system's own choice drops the override. */
export function toggleTheme(button: HTMLElement) {
	if (wipe && wipe.progress() < 1) return;
	const next: Theme =
		(document.documentElement.dataset.theme ?? systemTheme()) === 'dark' ? 'light' : 'dark';
	const override = next === systemTheme() ? null : next;
	try {
		if (override) localStorage.setItem(KEY, override);
		else localStorage.removeItem(KEY);
	} catch {
		/* storage blocked: the choice lasts for this visit */
	}
	if (reducedMotion()) return apply(override);
	const box = button.getBoundingClientRect();
	wipe = halftoneWipe(paperOf(next), box.x + box.width / 2, box.y + box.height / 2, () =>
		apply(override)
	);
}
