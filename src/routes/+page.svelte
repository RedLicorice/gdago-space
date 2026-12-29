<script lang="ts">
	import Hero from '#lib/components/Hero.svelte';
	import Section from '#lib/components/Section.svelte';
	import CaseCard from '#lib/components/CaseCard.svelte';
	import Path from '#lib/components/Path.svelte';
	import Carousel from '#lib/components/Carousel.svelte';
	import RepoList from '#lib/components/RepoList.svelte';
	import ProjectCard from '#lib/components/ProjectCard.svelte';
	import Vision from '#lib/components/Vision.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { copy } from '#lib/content/copy.ts';
	import { builds, cases, playgrounds } from '#lib/content/projects.ts';
	import { openSource } from '#lib/content/repos.ts';
</script>

<Seo title="Giuseppe D’Agostino, gdago" description={copy.hero.lede} path="/" />

<Hero />

<Section id="work" title={copy.work.title} desc={copy.work.desc}>
	{#each cases as study (study.slug)}
		<CaseCard {study} />
	{/each}
</Section>

<Path />

<Section id="builds" title={copy.builds.title} desc={copy.builds.desc}>
	<Carousel>
		{#each builds as project (project.slug)}
			<ProjectCard {project} />
		{/each}
	</Carousel>
</Section>

<Section id="open-source" title={copy.open.title} desc={copy.open.desc} steel>
	<RepoList repos={openSource} />
</Section>

<Section id="play" title={copy.playgrounds.title} desc={copy.playgrounds.desc}>
	<Carousel>
		{#each playgrounds as project (project.slug)}
			<ProjectCard {project} />
		{/each}
	</Carousel>
</Section>

<Vision />
<Footer eye />
