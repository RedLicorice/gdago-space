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

/** Flip the theme. Landing back on the system's own choice drops the override. */
export function toggleTheme() {
	const root = document.documentElement;
	const next: Theme = (root.dataset.theme ?? systemTheme()) === 'dark' ? 'light' : 'dark';
	const override = next === systemTheme() ? null : next;
	try {
		if (override) localStorage.setItem(KEY, override);
		else localStorage.removeItem(KEY);
	} catch {
		/* storage blocked: the choice lasts for this visit */
	}
	if (!document.startViewTransition || reducedMotion()) return apply(override);
	root.classList.add('theme-swap');
	document
		.startViewTransition(() => apply(override))
		.finished.finally(() => root.classList.remove('theme-swap'));
}
