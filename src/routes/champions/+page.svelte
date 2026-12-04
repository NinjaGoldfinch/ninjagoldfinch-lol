<script lang="ts">
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import { page } from '$app/state';
	import AnalyticsFilters from '#lib/components/AnalyticsFilters.svelte';
	import ChampionIcon from '#lib/components/ChampionIcon.svelte';
	import LowSample from '#lib/components/LowSample.svelte';
	import WinRateBar from '#lib/components/WinRateBar.svelte';
	import WinRateCaption from '#lib/components/WinRateCaption.svelte';
	import { championPath } from '#lib/domain/champion-search.ts';
	import {
		LOW_SAMPLE_GAMES,
		championQuery,
		formatRate,
		isLowSample,
		parseSort,
		patchLabel,
		rateScope,
		scopeSentence,
		sortRows,
		tableMeta,
		type ChampionSort
	} from '#lib/domain/champion-stats.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// The sort lives in the URL but not in the load, so it changes without a
	// request: the rows are sorted here, on the server and in the browser alike.
	const sort = $derived(parseSort(page.url.searchParams.get('sort')));
	const rows = $derived(sortRows(data.table.rows, sort));
	const shownPatch = $derived(data.filter.patch ?? data.table.patch);
	const label = $derived(patchLabel(shownPatch));

	// The rows on the first screen load their icons at once and first, so none
	// paints as a blank tile; the rest stay lazy (UN-03, ADR-080).
	const EAGER_ROWS = 15;

	const columns: { sort: ChampionSort; label: string }[] = [
		{ sort: 'win', label: 'Win rate vs 50%' },
		{ sort: 'pick', label: 'Pick rate' },
		{ sort: 'ban', label: 'Ban rate' }
	];

	/** A rate cell's colour: muted on a low sample, else primary in the sorted column. */
	const cell = (column: ChampionSort, lowSample: boolean) =>
		lowSample ? 'text-muted' : sort === column ? 'text-text' : 'text-text-2';
</script>

<svelte:head>
	<title>Champions · {label}</title>
</svelte:head>

<div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 pt-2">
	<div>
		<h1 class="text-32 font-medium">Champions</h1>
		<p class="mt-1 text-text-2">{scopeSentence(data.filter.rank, shownPatch)}</p>
	</div>
	<p class="font-mono text-xs text-muted">{tableMeta(rows.length, sort)}</p>
</div>

<div class="mt-6">
	<AnalyticsFilters
		path="/champions"
		filter={data.filter}
		{shownPatch}
		patches={data.patches}
		{sort}
		version={data.ddragonVersion}
	/>
</div>

{#if rows.length === 0}
	<p class="mt-6 text-muted">
		No games recorded for this patch and role{data.filter.rank ? ' in this tier' : ''} yet.
	</p>
{:else}
	<!-- Narrow screens scroll the table inside its card, not the page. Wider,
	     the card clips without scrolling, so its header row sticks to the
	     top of the window. -->
	<div class="mt-4 overflow-x-auto card sm:overflow-clip">
		<table class="w-full">
			<caption class="sr-only">Champion win, pick and ban rates, {label}</caption>
			<thead class="sticky top-0 z-10 bg-surface text-left text-xs text-muted">
				<tr class="h-9 shadow-[inset_0_-1px_0_var(--color-border)]">
					<th scope="col" class="hidden w-12 px-4 font-normal sm:table-cell">#</th>
					<th scope="col" class="px-4 font-normal">Champion</th>
					{#each columns as column (column.sort)}
						<th
							scope="col"
							aria-sort={sort === column.sort ? 'descending' : undefined}
							class="px-4 text-right font-normal whitespace-nowrap"
						>
							<a
								href="/champions{championQuery(data.filter, column.sort)}"
								data-sveltekit-reset="false"
								data-sveltekit-replacestate
								class="inline-flex items-center gap-0.5 transition-colors {sort === column.sort
									? 'text-text'
									: 'hover:text-text'}"
								>{column.label}{#if sort === column.sort}<ArrowDown size={12} />{/if}</a
							>
						</th>
					{/each}
					<th scope="col" class="px-4 text-right font-normal">Games</th>
				</tr>
			</thead>
			<tbody>
				{#each rows as row, i (row.id)}
					{@const low = isLowSample(row.games)}
					<tr class="h-10 border-b border-border transition-colors last:border-0 hover:bg-text/3">
						<td class="hidden px-4 py-1 font-mono text-xs text-muted tabular-nums sm:table-cell"
							>{i + 1}</td
						>
						<th scope="row" class="px-4 py-1 text-left font-medium">
							<span class="flex items-center gap-3">
								{#if row.key}
									<ChampionIcon
										patch={data.ddragonVersion}
										id={row.key}
										name=""
										size={28}
										priority={i < EAGER_ROWS}
									/>
									<a
										href="{championPath({ id: row.key, name: row.name })}{championQuery(
											data.filter
										)}"
										class="decoration-border-strong underline-offset-3 hover:underline"
										>{row.name}</a
									>
								{:else}
									<span class="size-7 rounded-sm bg-raised" aria-hidden="true"></span>
									{row.name}
								{/if}
							</span>
						</th>
						<td class="px-4 py-1"><WinRateBar value={row.winRate * 100} muted={low} /></td>
						<td class="px-4 py-1 text-right tabular-nums {cell('pick', low)}"
							>{formatRate(row.pickRate)}</td
						>
						<td class="px-4 py-1 text-right tabular-nums {cell('ban', low)}"
							>{formatRate(row.banRate)}</td
						>
						<td class="px-4 py-1 text-right whitespace-nowrap text-text-2 tabular-nums"
							>{row.games.toLocaleString('en')}{#if low}<LowSample />{/if}</td
						>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="mt-3"><WinRateCaption key /></p>
	<p class="mt-2 text-xs text-muted">
		From archived ranked games. Each rate counts {rateScope(data.filter.rank)}. Low sample: fewer
		than {LOW_SAMPLE_GAMES}
		games, so its rates can swing widely.
	</p>
{/if}
