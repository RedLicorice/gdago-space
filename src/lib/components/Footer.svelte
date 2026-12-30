<script lang="ts">
	import T from './T.svelte';
	import Ask from './Ask.svelte';
	import Eye from './Eye.svelte';
	import ContactCard from './ContactCard.svelte';
	import { copy } from '#lib/content/copy.ts';
	import { etch } from '#lib/motion.ts';

	/** `eye` asks the closing question at full screen instead of as a heading */
	let { eye = false }: { eye?: boolean } = $props();
</script>

{#if eye}<Eye />{/if}
<footer class="on-ink" id="hello" class:eye>
	<div class="wrap">
		{#if !eye}<h2 use:etch><Ask /></h2>{/if}
		<div class="contacts">
			<ContactCard label={copy.footer.business} user="recruiting" domain="gdago.space" />
			<ContactCard label={copy.footer.play} user="contact" domain="gdago.space" />
			<noscript>
				<p class="mono">recruiting [at] gdago [dot] space<br />contact [at] gdago [dot] space</p>
			</noscript>
		</div>
		<div class="end">
			<svg viewBox="-60 -60 1120 1120" width="112" height="112" aria-hidden="true">
				<use href="/img/mark-etched.svg#mark" />
			</svg>
			<p><T v={copy.footer.signature} /></p>
		</div>
	</div>
</footer>

<style>
	footer {
		padding-block: clamp(72px, 10vw, 144px) max(32px, env(safe-area-inset-bottom));
	}
	/* same ink as the rings above, so they run into each other */
	.eye {
		padding-top: 24px;
		background: #141519;
	}
	.contacts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
		gap: 0 48px;
		margin-block: clamp(32px, 5vw, 64px) clamp(56px, 8vw, 112px);
	}
	.end {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: 24px;
		color: var(--muted);
	}
	.end svg {
		color: var(--on-panel);
	}
</style>
