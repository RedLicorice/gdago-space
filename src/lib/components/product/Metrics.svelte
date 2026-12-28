<script lang="ts">
	import T from '../T.svelte';
	import type { Metric } from '#lib/content/types.ts';

	let { items }: { items: Metric[] } = $props();
</script>

<section class="wrap">
	<dl>
		{#each items as item (item.value.en)}
			<div>
				<dt><T v={item.label} /></dt>
				<dd><T v={item.value} /></dd>
			</div>
		{/each}
	</dl>
</section>

<style>
	section {
		padding-top: clamp(56px, 7vw, 104px);
	}
	dl {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
		gap: 32px clamp(20px, 2.4vw, 40px);
		margin: 0;
	}
	/* the value reads first on screen, the label first for assistive tech */
	div {
		display: flex;
		flex-direction: column-reverse;
		justify-content: flex-end;
		gap: 8px;
	}
	dt {
		max-width: 34ch;
		color: var(--muted);
	}
	dd {
		margin: 0;
		font-family: var(--display);
		font-stretch: 90%;
		font-weight: 680;
		font-size: clamp(2.6rem, 4.6vw, 4rem);
		line-height: 1;
		letter-spacing: -0.03em;
		white-space: nowrap;
	}
</style>
