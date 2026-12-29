<script lang="ts">
	import { MARK } from '#lib/gfx/mark.ts';
</script>

<!-- A G whose bar is the caret of a prompt. Drawn by type/mark.py -->
<svg viewBox="0 0 1000 1000" width="26" height="26" aria-hidden="true">
	<path fill="currentColor" d={MARK.ring} />
	<path fill="currentColor" d={MARK.chevron} />
	<path class="caret" d={MARK.caret} />
</svg>

<style>
	svg {
		flex: none;
	}
	.caret {
		fill: var(--ember);
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:global(a:hover) .caret {
			animation: blink 1s steps(2, jump-none) infinite;
		}
	}
	@keyframes blink {
		to {
			opacity: 0;
		}
	}
</style>
