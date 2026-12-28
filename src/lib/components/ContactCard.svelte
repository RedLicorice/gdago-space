<script lang="ts">
	import T from './T.svelte';
	import { copy } from '#lib/content/copy.ts';
	import type { Bi } from '#lib/content/types.ts';

	// the address never appears whole in the markup or the source: user and domain are
	// separate parts, joined only on click, then swapped for a real mailto: link.
	let { label, user, domain }: { label: Bi; user: string; domain: string } = $props();

	let address = $state<string | null>(null);
</script>

{#if address}
	<a class="contact" href={'mailto:' + address}>
		<span class="contact-label"><T v={label} /></span>
		<span class="contact-val">{address}</span>
	</a>
{:else}
	<button type="button" class="contact" onclick={() => (address = user + '@' + domain)}>
		<span class="contact-label"><T v={label} /></span>
		<span class="contact-val"><T v={copy.footer.reveal} /></span>
	</button>
{/if}

<style>
	.contact {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 4px;
		width: 100%;
		padding: 20px 0;
		border: 0;
		border-top: 1px solid var(--line);
		background: none;
		color: inherit;
		font: inherit;
		text-align: left;
		text-decoration: none;
		cursor: pointer;
	}
	.contact-label {
		color: var(--muted);
	}
	.contact-val {
		font-size: clamp(1.15rem, 2vw, 1.5rem);
		font-weight: 560;
		color: var(--accent);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 6px;
	}
	@media (hover: hover) {
		.contact:hover .contact-val {
			color: inherit;
		}
	}
</style>
