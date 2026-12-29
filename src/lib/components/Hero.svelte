<script lang="ts">
	import T from './T.svelte';
	import ButtonLink from './ButtonLink.svelte';
	import HeroField from './HeroField.svelte';
	import Pour from './Pour.svelte';
	import { copy } from '#lib/content/copy.ts';
	import { etch } from '#lib/motion.ts';

	let title: HTMLElement;
	let lede: HTMLElement;
	let actions: HTMLElement;
	let location: HTMLElement;
</script>

<header class="hero">
	<div class="field"><HeroField /></div>
	<div class="text">
		<h1 use:etch bind:this={title}><T v={copy.hero.title} /></h1>
		<p class="lede" bind:this={lede}><T v={copy.hero.lede} /></p>
		<div class="actions" bind:this={actions}>
			<ButtonLink cta={{ label: copy.hero.work, href: '#work' }} forged />
			<span class="location" bind:this={location}><T v={copy.hero.location} /></span>
		</div>
		<Pour
			title={() => title}
			button={() => actions.firstElementChild as HTMLElement}
			rest={() => [lede, location]}
		/>
	</div>
</header>

<style>
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
		min-height: min(calc(100svh - var(--topbar)), 980px);
	}
	.field {
		position: relative;
		order: 1;
		min-height: 420px;
	}
	.text {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 28px;
		padding: 48px 0 48px max(var(--gutter), calc((100vw - 1360px) / 2 + var(--gutter)));
	}
	h1 {
		font-size: clamp(2.35rem, 4.5vw, 4.6rem);
	}
	.lede {
		max-width: 44ch;
		font-size: clamp(1.05rem, 1.35vw, 1.25rem);
		color: var(--muted);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 14px 24px;
	}
	.location {
		color: var(--muted);
	}
	/* while the mark melts into them. If its script never comes, they show up by themselves */
	:global(.pour) :is(h1, .lede, .location, .actions > :global(a)) {
		opacity: 0;
		animation: show 0.4s 7s forwards;
	}
	@keyframes show {
		to {
			opacity: 1;
		}
	}
	@media (max-width: 899px) {
		.hero {
			grid-template-columns: minmax(0, 1fr);
			min-height: 0;
		}
		.field {
			order: 0;
			min-height: 0;
			height: clamp(280px, 43svh, 480px);
		}
		.text {
			gap: 20px;
			padding: 20px var(--gutter) 0;
		}
	}
</style>
