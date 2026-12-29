<script lang="ts">
	import { onMount } from 'svelte';
	import T from './T.svelte';
	import StoryFigure from './StoryFigure.svelte';
	import { copy } from '#lib/content/copy.ts';
	import { gsap, reducedMotion, etch } from '#lib/motion.ts';

	/** each step's word is wider than the one before: the reach grows */
	const WIDTHS = [55, 80, 108, 150];
	let list = $state<HTMLOListElement>()!;

	onMount(() => {
		if (reducedMotion()) return;
		const ctx = gsap.context(() => {
			gsap.utils.toArray<HTMLElement>('.word').forEach((word, i) => {
				gsap.fromTo(
					word,
					{ fontStretch: '50%' },
					{
						fontStretch: `${WIDTHS[i]}%`,
						ease: 'none',
						scrollTrigger: { trigger: word, start: 'top 92%', end: 'top 45%', scrub: 0.4 }
					}
				);
			});
		}, list);
		return () => ctx.revert();
	});
</script>

<section id="path" class="on-ink">
	<div class="wrap">
		<h2 use:etch><T v={copy.path.title} /></h2>
		<div class="track">
			<ol bind:this={list}>
				{#each copy.path.steps as step, i (i)}
					<li>
						<h3 class="word" style:font-stretch="{WIDTHS[i]}%"><T v={step.word} /></h3>
						<p><T v={step.text} /></p>
					</li>
				{/each}
			</ol>
			<div class="figure">
				{#if list}<StoryFigure steps={list} />{/if}
			</div>
		</div>
	</div>
</section>

<style>
	section {
		margin-top: var(--space-section);
		padding-block: clamp(72px, 10vw, 144px);
	}
	.track {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: 0 clamp(24px, 4vw, 64px);
		margin-top: clamp(24px, 4vw, 56px);
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 18px;
		min-height: 74svh;
	}
	.word {
		font-family: var(--stretchy);
		font-size: clamp(2rem, 3.9vw, 3.7rem);
		font-weight: 700;
		line-height: 1;
		letter-spacing: -0.035em;
		white-space: nowrap;
	}
	li p {
		max-width: 38ch;
		font-size: 1.1rem;
		color: var(--muted);
	}
	/* stays put while the steps go by */
	.figure {
		position: sticky;
		top: var(--topbar);
		height: calc(100svh - var(--topbar));
	}
	@media (max-width: 899px) {
		.track {
			grid-template-columns: minmax(0, 1fr);
		}
		.figure {
			order: -1;
			z-index: 1;
			height: 46svh;
			margin-inline: calc(var(--gutter) * -1);
			background: var(--panel);
		}
		.figure::after {
			content: '';
			position: absolute;
			inset: 100% 0 auto;
			height: 28px;
			background: linear-gradient(var(--panel), transparent);
		}
		li {
			justify-content: flex-start;
			gap: 12px;
			min-height: 46svh;
			padding-top: 28px;
		}
		/* ends with its text, so no empty panel is left under the figure */
		li:last-child {
			min-height: 0;
		}
		.word {
			font-size: clamp(1.7rem, 8.8vw, 4.4rem);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		li {
			min-height: 0;
			padding-block: 32px;
		}
	}
</style>
