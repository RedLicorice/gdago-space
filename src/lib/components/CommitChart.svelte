<script lang="ts">
	import { onMount } from 'svelte';
	import T from './T.svelte';
	import { commits, copy } from '#lib/content/copy.ts';
	import { i18n } from '#lib/i18n.svelte.ts';
	import { gsap, reducedMotion } from '#lib/motion.ts';

	const max = Math.max(...commits.map((c) => c.count));
	const month = (m: string) =>
		new Intl.DateTimeFormat(i18n.lang, { month: 'short', timeZone: 'UTC' }).format(
			new Date(`2026-${m}-01`)
		);
	const count = (n: number) => n.toLocaleString(i18n.lang, { useGrouping: 'always' });
	let list: HTMLOListElement;

	onMount(() => {
		if (reducedMotion()) return;
		const ctx = gsap.context(() => {
			gsap.from('.bar', {
				clipPath: 'inset(100% 0 0 0)',
				duration: 1.1,
				stagger: 0.07,
				ease: 'power3.out',
				scrollTrigger: { trigger: list, start: 'top 75%' }
			});
		}, list);
		return () => ctx.revert();
	});
</script>

<figure>
	<h3><T v={copy.path.chartTitle} /></h3>
	<ol bind:this={list}>
		{#each commits as c (c.month)}
			<li>
				<span class="count">{count(c.count)}</span>
				<div class="bar" style:height="{(c.count / max) * 100}%"></div>
				<span class="month">{month(c.month)}</span>
			</li>
		{/each}
	</ol>
	<figcaption><T v={copy.path.chartNote} /></figcaption>
</figure>

<style>
	figure {
		margin: 0;
	}
	ol {
		display: flex;
		gap: clamp(4px, 1vw, 14px);
		height: clamp(240px, 32vw, 400px);
		margin: 28px 0 20px;
		padding: 0;
		list-style: none;
	}
	li {
		flex: 1 1 0;
		min-width: 0;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		align-items: center;
		gap: 6px;
		font-family: var(--mono);
		font-size: clamp(0.62rem, 1vw, 0.85rem);
		line-height: 1.3;
		font-variant-numeric: tabular-nums;
	}
	/* a flat colour dithered to half tone */
	.bar {
		flex-shrink: 1;
		width: 100%;
		min-height: 3px;
		background:
			conic-gradient(var(--panel) 25%, transparent 0 50%, var(--panel) 0 75%, transparent 0) 0 0 / 6px
				6px,
			var(--accent);
	}
	li:nth-child(n + 8) .bar {
		background: var(--accent);
	}
	.month {
		color: var(--muted);
	}
	figcaption {
		max-width: 68ch;
		font-size: 0.95rem;
		color: var(--muted);
	}
</style>
