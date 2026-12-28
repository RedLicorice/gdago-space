<script lang="ts">
	import T from './T.svelte';
	import type { Repo } from '#lib/content/types.ts';

	/** Public repositories, one row each. The whole row is the link. */
	let { repos }: { repos: Repo[] } = $props();
</script>

<ul>
	{#each repos as repo (repo.name)}
		<li>
			<a href={repo.href} target="_blank" rel="noopener">
				<h3>{repo.name}</h3>
				<p><T v={repo.text} /></p>
				<span class="mono">{repo.licence}</span>
			</a>
		</li>
	{/each}
</ul>

<style>
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
		border-bottom: 1px solid var(--line);
	}
	a {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 7fr) minmax(0, 1fr);
		align-items: baseline;
		gap: 8px 32px;
		padding-block: 24px;
		border-top: 1px solid var(--line);
		text-decoration: none;
	}
	h3 {
		font-size: 1.5rem;
	}
	p {
		max-width: 60ch;
		color: var(--muted);
	}
	span {
		white-space: nowrap;
		color: var(--muted);
	}
	@media (hover: hover) {
		a:hover h3 {
			color: var(--accent);
		}
	}
	@media (max-width: 899px) {
		a {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
