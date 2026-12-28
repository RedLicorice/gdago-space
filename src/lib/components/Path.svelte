<script lang="ts">
	import { onMount } from 'svelte';
	import T from './T.svelte';
	import CommitChart from './CommitChart.svelte';
	import { copy } from '#lib/content/copy.ts';
	import { gsap, reducedMotion, stretch } from '#lib/motion.ts';

	/** each step's word is wider than the one before: the reach grows */
	const WIDTHS = [55, 80, 108, 150];
	let list: HTMLOListElement;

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
		<h2 use:stretch><T v={copy.path.title} /></h2>
		<ol bind:this={list}>
			{#each copy.path.steps as step, i (i)}
				<li>
					<h3 class="word" style:font-stretch="{WIDTHS[i]}%"><T v={step.word} /></h3>
					<p><T v={step.text} /></p>
				</li>
			{/each}
		</ol>
		<CommitChart />
	</div>
</section>

<style>
	section {
		margin-top: var(--space-section);
		padding-block: clamp(72px, 10vw, 144px);
	}
	ol {
		list-style: none;
		margin: clamp(40px, 6vw, 88px) 0 clamp(72px, 10vw, 136px);
		padding: 0;
	}
	li {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
		align-items: center;
		gap: 12px 48px;
		padding-block: clamp(20px, 2.6vw, 36px);
		border-top: 1px solid var(--line);
	}
	.word {
		font-size: clamp(2rem, 5.3vw, 5rem);
		font-weight: 700;
		line-height: 1;
		letter-spacing: -0.035em;
		white-space: nowrap;
	}
	li p {
		max-width: 44ch;
		color: var(--muted);
	}
	@media (max-width: 899px) {
		li {
			grid-template-columns: minmax(0, 1fr);
		}
		.word {
			font-size: clamp(1.7rem, 8.8vw, 4.4rem);
		}
	}
</style>
