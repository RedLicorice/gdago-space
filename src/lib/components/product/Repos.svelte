<script lang="ts">
	import Block from './Block.svelte';
	import RepoList from '../RepoList.svelte';
	import type { Bi, Repo } from '#lib/content/types.ts';

	let { title, repos }: { title: Bi; repos: Repo[] } = $props();
</script>

<Block {title}><RepoList {repos} /></Block>
