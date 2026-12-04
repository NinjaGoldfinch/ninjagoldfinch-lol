<script lang="ts">
	import { WIN_RATE_SPREAD, winRateSpan } from '#lib/domain/front-page.ts';

	/**
	 * A win rate drawn around 50 % (UN-02): a bar from the middle of its track,
	 * right above 50 and left below, clamped at `50 ± spread`, with a lavender
	 * line at 50 that is always there. The value, to one decimal, sits beside
	 * it. The bar is decoration: the value is the text. Below `sm` only the
	 * value shows.
	 */
	let {
		value,
		spread = WIN_RATE_SPREAD,
		muted = false
	}: {
		/** The win rate in percent: 52.6. */
		value: number;
		/** Percentage points shown either side of 50. */
		spread?: number;
		/** A low sample's value, in the muted colour. */
		muted?: boolean;
	} = $props();

	const span = $derived(winRateSpan(value, spread));
</script>

<span class="flex items-center justify-end gap-3">
	<span
		data-win-rate-bar
		aria-hidden="true"
		class="relative hidden h-1.5 w-40 shrink-0 rounded-[3px] bg-text/6 sm:block"
	>
		<span
			class="absolute inset-y-0 rounded-[3px] {span.side === 'up'
				? 'left-1/2 bg-text-2'
				: 'right-1/2 bg-text/30'}"
			style:width="{span.width}%"
		></span>
		<span class="absolute -inset-y-1 left-[calc(50%-1px)] w-0.5 rounded-[1px] bg-accent"></span>
	</span>
	<span class="w-12 text-right font-medium tabular-nums {muted ? 'text-muted' : 'text-text'}"
		>{value.toFixed(1)}%</span
	>
</span>
