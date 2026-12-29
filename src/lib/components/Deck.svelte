<script lang="ts">
	import { onMount } from 'svelte';
	import T from './T.svelte';
	import Ascii from './Ascii.svelte';
	import AsciiPhoto from './AsciiPhoto.svelte';
	import ButtonLink from './ButtonLink.svelte';
	import Steps from './Steps.svelte';
	import { bi } from '#lib/content/bi.ts';
	import { copy } from '#lib/content/copy.ts';
	import { i18n } from '#lib/i18n.svelte.ts';
	import { reducedMotion } from '#lib/motion.ts';
	import type { CaseStudy } from '#lib/content/types.ts';

	/**
	 * The projects as a deck of cards. The front one arrives as a drawing made of characters, turns
	 * into its picture, then drops and leaves its place to the next, while the words beside it are
	 * rewritten. It goes round by itself until someone picks a card, by its bar or with a swipe.
	 */
	let { cases }: { cases: CaseStudy[] } = $props();

	const SECONDS = 7; // a card stays in front
	const DRAWN = 900; // ms it stays a drawing
	const SWIPE = 56; // px that count as one

	let deck: HTMLElement;
	let at = $state(0);
	/** the card that is dropping */
	let falling = $state(-1);
	/** the front card shows its picture */
	let open = $state(false);
	let onScreen = $state(false);
	let held = $state(false);
	let auto = $state(false);
	let live = $state(false);
	/** how far the finger has pulled the front card */
	let pull = $state(0);
	let start: { x: number; y: number } | undefined;
	let swiped = false;

	const place = (i: number) => (i - at + cases.length) % cases.length;

	onMount(() => {
		auto = live = !reducedMotion();
		const io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting), {
			threshold: 0.4
		});
		io.observe(deck);
		return () => io.disconnect();
	});

	$effect(() => {
		void at;
		open = !live;
		if (!onScreen || !live) return;
		const timer = setTimeout(() => (open = true), DRAWN);
		return () => clearTimeout(timer);
	});

	const show = (to: number) => {
		if (to === at) return;
		if (live) falling = at;
		at = to;
	};
	const pick = (to: number) => {
		auto = false;
		show(to);
	};
	const step = (by: number) => (at + by + cases.length) % cases.length;

	const onDown = (e: PointerEvent) => {
		swiped = false;
		if (e.pointerType !== 'mouse') start = { x: e.clientX, y: e.clientY };
	};
	const onMove = (e: PointerEvent) => {
		if (start) pull = e.clientX - start.x;
	};
	const onUp = () => {
		if (!start) return;
		start = undefined;
		swiped = Math.abs(pull) > 8;
		// the card that drops goes on from where the finger left it
		if (Math.abs(pull) > SWIPE) pick(step(pull < 0 ? 1 : -1));
		else pull = 0;
	};
	/** the page scrolls instead */
	const onCancel = () => {
		start = undefined;
		pull = 0;
	};
	const onClick = (e: MouseEvent) => {
		if (swiped) e.preventDefault();
	};
	const landed = () => {
		falling = -1;
		pull = 0;
	};
</script>

{#snippet words(study: CaseStudy, live: boolean)}
	<h3><T v={bi(study.name, study.name)} {live} /></h3>
	<p class="headline"><T v={study.product.headline} {live} /></p>
	<p class="desc"><T v={study.desc} {live} /></p>
	<p class="topics">{study.tags.join(', ')}</p>
	<div class="more">
		<ButtonLink cta={{ label: copy.work.read, href: `/${study.slug}/` }} />
		<small><T v={study.status} {live} /></small>
	</div>
{/snippet}

<div
	class="deck"
	bind:this={deck}
	role="group"
	aria-label={copy.work.title[i18n.lang]}
	onpointerenter={(e) => (held = e.pointerType === 'mouse')}
	onpointerleave={() => (held = false)}
>
	<div class="number" aria-hidden="true" style:--at={at}>
		<div>
			{#each cases as study, i (study.slug)}<span>{String(i + 1).padStart(2, '0')}</span>{/each}
		</div>
	</div>

	<div class="story">
		<!-- every project: keeps the room the longest one needs, and is there without scripts -->
		<ol>
			{#each cases as study (study.slug)}
				<li>{@render words(study, false)}</li>
			{/each}
		</ol>
		<div class="now">{@render words(cases[at], live)}</div>
	</div>

	<!-- the swipe is a shortcut: the bars below do the same from a keyboard -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="stack"
		onpointerdown={onDown}
		onpointermove={onMove}
		onpointerup={onUp}
		onpointercancel={onCancel}
	>
		{#each cases as study, i (study.slug)}
			{@const front = i === at}
			<div
				class="card"
				class:falling={i === falling}
				class:pulled={front && falling < 0 && pull !== 0}
				style:--place={place(i)}
				style:--pull="{front && falling >= 0 ? 0 : front || i === falling ? pull : 0}px"
				style:--lean={pull > 0 ? 1 : -1}
				style:z-index={i === falling ? cases.length + 1 : cases.length - place(i)}
				inert={!front}
				onanimationend={(e) => e.target === e.currentTarget && landed()}
			>
				{#if study.cover}
					<AsciiPhoto
						scene={study.scene}
						picture={study.cover}
						playing={front}
						open={(front && open) || i === falling}
					/>
				{:else}
					<div class="drawing on-ink" class:open={(front && open) || i === falling}>
						<Ascii scene={study.scene} />
					</div>
				{/if}
				<!-- the same link as the button beside it -->
				<a
					href="/{study.slug}/"
					tabindex="-1"
					aria-hidden="true"
					draggable="false"
					onclick={onClick}>{study.name}</a
				>
			</div>
		{/each}
	</div>

	<div class="picker">
		<Steps
			count={cases.length}
			{at}
			seconds={SECONDS}
			{auto}
			waiting={!onScreen || held}
			{pick}
			full={() => show(step(1))}
		>
			{#snippet label(i)}
				<span class="index">{String(i + 1).padStart(2, '0')}</span>
				<span class="name">{cases[i].name}</span>
			{/snippet}
		</Steps>
	</div>
</div>

<style>
	.deck {
		--peek: clamp(14px, 1.8vw, 24px); /* how much of each card behind sticks out */
		display: grid;
		grid-template:
			'number stack' auto
			'story stack' 1fr
			'picker picker' auto / minmax(0, 5fr) minmax(0, 7fr);
		gap: clamp(16px, 2vw, 28px) clamp(28px, 4vw, 64px);
	}

	/* the digits roll, as on a counter */
	.number {
		grid-area: number;
		height: 1em;
		overflow: hidden;
		font: 400 clamp(3.4rem, 7.4vw, 6.6rem) / 1 var(--etched);
		font-variation-settings: 'ETCH' 100;
		color: var(--accent);
	}
	.number div {
		transform: translateY(calc(var(--at) * -1em));
		transition: transform 0.8s cubic-bezier(0.3, 0, 0.1, 1);
	}
	.number span {
		display: block;
		height: 1em;
	}

	.story {
		grid-area: story;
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
		visibility: hidden;
	}
	/* the words may take more lines while they are rewritten: that must not push the page down */
	.now {
		height: 0;
	}
	li,
	.now {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	h3 {
		font-size: clamp(1.75rem, 3vw, 2.7rem);
		line-height: 1.05;
	}
	.headline {
		font-size: 1.25rem;
		font-weight: 560;
		line-height: 1.35;
	}
	.headline,
	.desc {
		overflow-wrap: anywhere;
	}
	.desc {
		color: var(--muted);
	}
	.topics {
		font-family: var(--mono);
		font-size: 0.82rem;
		color: var(--muted);
	}
	.more {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 20px;
		padding-top: 6px;
	}
	small {
		font-size: 0.88rem;
		color: var(--muted);
	}

	.stack {
		grid-area: stack;
		position: relative;
		z-index: 1; /* a card drops in front of the bars */
		align-self: start;
		display: grid;
		padding-top: calc(var(--peek) * 2);
	}
	.card {
		--behind: min(var(--place), 2);
		grid-area: 1 / 1;
		position: relative;
		min-width: 0;
		border-radius: 14px;
		box-shadow: 0 18px 40px -18px rgb(0 0 0 / 0.45);
		transform: translate(var(--pull), calc(var(--behind) * -1 * var(--peek)))
			rotate(calc(var(--pull) / 1px * 0.02deg)) scale(calc(1 - var(--behind) * 0.07));
		transform-origin: top;
		opacity: clamp(0, 3 - var(--place), 1);
		transition:
			transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1),
			opacity 0.5s;
	}
	/* seen from behind a card is blank, and the further back the closer to the page */
	.card::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		border: 1px solid var(--line);
		background: color-mix(in srgb, var(--paper) calc((var(--behind) - 1) * 55%), var(--paper-2));
		opacity: min(var(--behind), 1);
		pointer-events: none;
		transition: opacity 0.8s;
	}
	.pulled {
		transition: none;
	}
	/* its place at the back is already set: the animation covers the jump */
	.falling {
		opacity: 1;
		pointer-events: none;
		transition: none;
		animation: fall 0.75s cubic-bezier(0.5, 0, 0.9, 0.6) both;
	}
	.falling::after {
		opacity: 0;
		transition: none;
	}
	@keyframes fall {
		from {
			transform: translate(var(--pull), 0) rotate(calc(var(--pull) / 1px * 0.02deg));
		}
		50% {
			opacity: 1;
		}
		to {
			transform: translate(calc(var(--pull) * 2.2), 78%) rotate(calc(var(--lean) * 7deg));
			filter: blur(7px);
			opacity: 0;
		}
	}
	.card a {
		position: absolute;
		inset: 0;
		border-radius: inherit;
		overflow: hidden;
		text-indent: 200%;
		white-space: nowrap;
		-webkit-user-drag: none;
		-webkit-touch-callout: none;
	}
	/* no picture: the drawing itself takes the colour */
	.drawing {
		display: grid;
		align-content: center;
		height: 100%;
		border-radius: 14px;
		overflow: hidden;
		transition:
			background-color 0.9s,
			color 0.9s;
	}
	.drawing.open {
		background: light-dark(#2436f0, #ff4b4b);
		color: light-dark(#ffffff, #0b0b0d);
	}

	.picker {
		grid-area: picker;
	}
	.picker :global(button) {
		flex-basis: 0;
	}
	.index {
		font-family: var(--mono);
		font-size: 0.85em;
	}
	.name {
		margin-left: 0.5em;
	}

	@media (max-width: 899px) {
		.deck {
			grid-template:
				'stack' auto
				'picker' auto
				'number' auto
				'story' auto / minmax(0, 1fr);
			gap: 14px;
		}
		.number {
			margin-top: 6px;
		}
		.name {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.card,
		.card::after,
		.number div,
		.drawing {
			transition: none;
		}
	}
</style>
