<script lang="ts">
	import { winRateCaption } from '#lib/domain/front-page.ts';

	/**
	 * The caption under a table of win-rate bars (UN-02). `key` puts a short
	 * lavender line before it, standing for the bars' line at 50 %.
	 */
	let { key = false }: { key?: boolean } = $props();
</script>

<span class="inline-flex items-center gap-2 text-xs text-muted">
	{#if key}<span
			data-win-rate-key
			class="h-3 w-0.5 shrink-0 rounded-[1px] bg-accent"
			aria-hidden="true"
		></span>{/if}
	{winRateCaption()}
</span>
