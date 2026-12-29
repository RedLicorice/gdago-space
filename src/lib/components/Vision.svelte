<script lang="ts">
	import T from './T.svelte';
	import { copy } from '#lib/content/copy.ts';
	import { etch } from '#lib/motion.ts';
</script>

<section id="vision" class="wrap">
	<h2 use:etch><T v={copy.vision.quote} /></h2>
	<p><T v={copy.vision.body} /></p>
</section>

<style>
	section {
		display: grid;
		grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		align-items: end;
		gap: 28px clamp(32px, 6vw, 96px);
		padding-block: var(--space-section);
	}
	p {
		max-width: 52ch;
		font-size: 1.1rem;
		color: var(--muted);
	}
	@media (max-width: 899px) {
		section {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
