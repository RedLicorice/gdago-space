<script lang="ts">
	import T from './T.svelte';
	import { copy } from '#lib/content/copy.ts';
	import { i18n, toggleLang } from '#lib/i18n.svelte.ts';
	import { toggleTheme } from '#lib/theme.ts';

	const links = [
		{ href: '/#work', label: copy.nav.work },
		{ href: '/#path', label: copy.nav.path },
		{ href: '/#play', label: copy.nav.play },
		{ href: '#hello', label: copy.nav.hi }
	];

	let open = $state(false);
	let nav: HTMLElement;

	function onWindowClick(e: MouseEvent) {
		if (!nav.contains(e.target as Node)) open = false;
	}
</script>

<svelte:window onclick={onWindowClick} onkeydown={(e) => e.key === 'Escape' && (open = false)} />

<nav class="topbar" bind:this={nav}>
	<div class="wrap inner">
		<a class="logo" href="/" onclick={() => (open = false)}><span>gdago</span></a>
		<div class="links" class:open id="topbar-links">
			{#each links as l (l.href)}
				<a href={l.href} onclick={() => (open = false)}><T v={l.label} /></a>
			{/each}
		</div>
		<button
			class="theme"
			type="button"
			aria-label={copy.themeToggleAria[i18n.lang]}
			onclick={(e) => toggleTheme(e.currentTarget)}
		>
			<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
				<circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="2" />
				<path d="M10 2a8 8 0 0 1 0 16z" fill="currentColor" />
			</svg>
		</button>
		<button
			class="lang"
			type="button"
			aria-label={copy.langToggleAria[i18n.lang]}
			onclick={toggleLang}
		>
			<T v={copy.langToggle} />
		</button>
		<button
			class="burger"
			type="button"
			aria-label={copy.burgerAria[i18n.lang]}
			aria-expanded={open}
			aria-controls="topbar-links"
			onclick={() => (open = !open)}
		>
			<span></span><span></span>
		</button>
	</div>
</nav>

<style>
	.topbar {
		position: sticky;
		top: 0;
		z-index: 50;
		background: var(--paper);
		border-bottom: 1px solid var(--line);
		padding-top: env(safe-area-inset-top);
	}
	.inner {
		height: var(--topbar);
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.logo {
		display: grid;
		align-content: center;
		height: 44px;
		margin-right: auto;
		font-family: var(--display);
		font-weight: 760;
		font-stretch: 140%;
		font-size: 1.3rem;
		letter-spacing: -0.03em;
		text-decoration: none;
	}
	/* an invisible full-width copy keeps the hover area still while the visible one narrows */
	.logo::before {
		content: 'gdago' / '';
		visibility: hidden;
	}
	.logo::before,
	.logo span {
		grid-area: 1 / 1;
	}
	.logo span {
		transition: font-stretch 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.links {
		display: flex;
	}
	.links a {
		padding: 12px 14px;
		font-size: 0.95rem;
		text-decoration: none;
	}
	button {
		height: 44px;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
	.theme {
		display: grid;
		place-items: center;
		width: 44px;
		padding: 0;
	}
	.theme svg {
		transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	:global([data-theme='dark']) .theme svg {
		transform: rotate(180deg);
	}
	.lang {
		min-width: 44px;
		font-size: 0.95rem;
		font-weight: 560;
	}
	.burger {
		display: none;
		position: relative;
		width: 44px;
		margin-right: -11px;
	}
	.burger span {
		position: absolute;
		left: 11px;
		right: 11px;
		top: 17px;
		height: 2px;
		background: currentColor;
		transition: transform 0.25s ease;
	}
	.burger span:last-child {
		top: 25px;
	}
	.burger[aria-expanded='true'] span:first-child {
		transform: translateY(4px) rotate(45deg);
	}
	.burger[aria-expanded='true'] span:last-child {
		transform: translateY(-4px) rotate(-45deg);
	}
	@media (hover: hover) {
		.logo:hover span {
			font-stretch: 60%;
		}
		.links a:hover,
		.lang:hover,
		.theme:hover {
			color: var(--accent);
		}
	}
	@media (max-width: 719px) {
		.burger {
			display: block;
		}
		.links {
			display: none;
			position: absolute;
			inset: 100% 0 auto;
			flex-direction: column;
			padding: 8px var(--gutter) 24px;
			background: var(--paper);
			border-bottom: 1px solid var(--line);
		}
		.links.open {
			display: flex;
		}
		.links a {
			padding: 12px 0;
			font-family: var(--display);
			font-stretch: 118%;
			font-weight: 640;
			font-size: 1.7rem;
			line-height: 1.1;
			letter-spacing: -0.02em;
		}
	}
</style>
