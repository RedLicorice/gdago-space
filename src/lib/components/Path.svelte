<script lang="ts">
	import { onMount } from 'svelte';
	import T from './T.svelte';
	import StoryFigure from './StoryFigure.svelte';
	import { copy } from '#lib/content/copy.ts';
	import { etch, reducedMotion } from '#lib/motion.ts';

	/**
	 * The story in one panel: the words on the left are rewritten in place while the figure on the
	 * right changes. It plays through once on its own, and stops when a step is picked.
	 */
	const { steps } = copy.path;
	/** each step's word is wider than the one before: the reach grows */
	const WIDTHS = [55, 80, 108, 150];

	let panel: HTMLElement;
	let at = $state(0);
	let onScreen = $state(false);
	/** goes on to the next step by itself */
	let auto = $state(false);
	let live = $state(false);

	onMount(() => {
		auto = live = !reducedMotion();
		const io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting), {
			threshold: 0.5
		});
		io.observe(panel);
		return () => io.disconnect();
	});

	const pick = (step: number) => {
		auto = false;
		at = step;
	};
	/** the bar over the current step has filled up */
	const next = () => {
		if (at < steps.length - 1) at++;
		else auto = false;
	};
</script>

<section id="path" class="on-ink">
	<div class="wrap" bind:this={panel}>
		<h2 use:etch><T v={copy.path.title} /></h2>
		<div class="figure"><StoryFigure step={at} playing={onScreen} /></div>
		<div class="story">
			<!-- every step, for readers and to keep the room the longest one needs -->
			<ol>
				{#each steps as step (step.word.en)}
					<li>
						<h3 class="word"><T v={step.word} /></h3>
						<p><T v={step.text} /></p>
					</li>
				{/each}
			</ol>
			<div class="now" aria-hidden="true">
				<div class="word" style:font-stretch="{WIDTHS[at]}%"><T v={steps[at].word} {live} /></div>
				<p><T v={steps[at].text} {live} /></p>
			</div>
		</div>
		<div class="steps" class:auto class:waiting={!onScreen}>
			{#each steps as step, i (step.word.en)}
				<button type="button" aria-pressed={i === at} onclick={() => pick(i)}>
					<span class="bar" class:past={i < at} onanimationend={next}></span>
					<T v={step.word} />
				</button>
			{/each}
		</div>
	</div>
</section>

<style>
	section {
		margin-top: var(--space-section);
		padding-block: clamp(36px, 4.5vw, 64px);
	}
	.wrap {
		display: grid;
		grid-template:
			'title figure' auto
			'story figure' 1fr
			'steps figure' auto / minmax(0, 1fr) minmax(0, 1fr);
		gap: clamp(20px, 3vw, 40px) clamp(24px, 4vw, 64px);
	}
	h2 {
		grid-area: title;
	}
	.figure {
		grid-area: figure;
		position: relative;
		height: clamp(380px, 56svh, 540px);
	}
	.story {
		grid-area: story;
		align-self: center;
		display: grid;
		/* scrambled words may be wider than their column for a moment */
		overflow-x: clip;
	}
	ol,
	li,
	.now {
		grid-area: 1 / 1;
		min-width: 0;
	}
	ol {
		display: grid;
		list-style: none;
		margin: 0;
		padding: 0;
		opacity: 0;
		pointer-events: none;
	}
	.word {
		margin-bottom: 18px;
		font-family: var(--stretchy);
		font-size: clamp(2rem, 3.9vw, 3.7rem);
		font-weight: 700;
		line-height: 1.05;
		letter-spacing: -0.035em;
		white-space: nowrap;
		transition: font-stretch 0.9s cubic-bezier(0.3, 0, 0.2, 1);
	}
	.story p {
		max-width: 38ch;
		font-size: 1.1rem;
		color: var(--muted);
		overflow-wrap: anywhere;
	}
	.steps {
		grid-area: steps;
		display: flex;
		gap: 12px;
	}
	button {
		position: relative;
		flex: 1 1 auto;
		min-height: 44px;
		padding: 14px 0 6px;
		border: 0;
		background: none;
		font: inherit;
		font-size: 0.92rem;
		line-height: 1.2;
		text-align: left;
		color: var(--muted);
		cursor: pointer;
		transition: color 0.2s;
	}
	button:hover,
	button[aria-pressed='true'] {
		color: var(--on-panel);
	}
	.bar {
		position: absolute;
		inset: 0 0 auto;
		height: 2px;
		background: var(--line);
	}
	.bar::after {
		content: '';
		display: block;
		height: 100%;
		background: var(--accent);
		transform: scaleX(0);
		transform-origin: left;
	}
	.auto .past::after,
	[aria-pressed='true'] .bar::after {
		transform: none;
	}
	/* the bar is the clock: when it is full, the next step comes */
	.auto [aria-pressed='true'] .bar::after {
		animation: fill 5.5s linear;
	}
	.waiting .bar::after {
		animation-play-state: paused !important;
	}
	@keyframes fill {
		from {
			transform: scaleX(0);
		}
	}
	@media (max-width: 899px) {
		.wrap {
			grid-template:
				'title' auto
				'figure' auto
				'story' auto
				'steps' auto / minmax(0, 1fr);
			gap: 20px;
		}
		.figure {
			height: clamp(230px, 34svh, 340px);
			margin-inline: calc(var(--gutter) * -1);
		}
		.story {
			align-self: start;
		}
		.word {
			margin-bottom: 10px;
			font-size: clamp(1.7rem, 8.8vw, 4.4rem);
		}
		.steps {
			gap: 10px;
		}
		button {
			font-size: clamp(0.74rem, 3.3vw, 0.92rem);
		}
	}
</style>
