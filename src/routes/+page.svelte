<script lang="ts">
	import { PUBLIC_SITE_NAME } from '$app/env/public';
	import RecentSearches from '#lib/components/RecentSearches.svelte';
	import SearchForm from '#lib/components/SearchForm.svelte';
	import StatusCard from '#lib/components/StatusCard.svelte';
	import TopWinRates from '#lib/components/TopWinRates.svelte';
	import { EXAMPLE_SEARCHES, cardFields, formatCount } from '#lib/domain/front-page.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	/** `Ahri, Jinx or NinjaGoldfinch#OCENZ`. */
	const separator = (i: number) =>
		i === 0 ? '' : i === EXAMPLE_SEARCHES.length - 1 ? ' or ' : ', ';
</script>

<svelte:head>
	<title>{PUBLIC_SITE_NAME}: League of Legends stats</title>
</svelte:head>

<section class="pt-10 pb-12">
	<h1 class="text-32 font-medium text-balance sm:text-44">Look up any League player</h1>
	<p class="mt-4 max-w-xl text-lg text-text-2">
		Type a Riot ID and we find the region. Or type a champion for builds and matchups.
	</p>
	<div class="mt-8 max-w-[560px]">
		<SearchForm size="large" champions={data.championNames} />
	</div>
	<p class="mt-3 text-sm text-muted">
		Try {#each EXAMPLE_SEARCHES as example, i (example.href)}{separator(i)}<a
				href={example.href}
				class="text-text-2 underline decoration-border-strong underline-offset-3 transition-colors hover:text-text"
				>{example.label}</a
			>{/each}
	</p>
	{#if data.patchLabel !== null || data.totalGames !== null}
		<dl class="mt-8 flex flex-wrap gap-6">
			{#if data.patchLabel !== null}
				<div>
					<dt class="text-xs text-muted">Current patch</dt>
					<dd class="mt-1 font-mono text-xl font-medium tabular-nums">{data.patchLabel}</dd>
				</div>
			{/if}
			{#if data.totalGames !== null}
				<div>
					<dt class="text-xs text-muted">Ranked games analysed</dt>
					<dd class="mt-1 font-mono text-xl font-medium tabular-nums">
						{formatCount(data.totalGames)}
					</dd>
				</div>
			{/if}
		</dl>
	{/if}
</section>

<div class="max-w-2xl">
	<RecentSearches patch={data.patch} />
</div>

<div class="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
	<div class="grid min-w-0 grid-cols-1 lg:col-span-2">
		<TopWinRates top={data.top} card={data.card} region={data.region} patch={data.patch} />
	</div>
	<StatusCard
		status={data.status}
		statusPage={data.statusPage}
		checkedSeconds={data.statusCheckedSeconds}
		region={data.region}
		keep={cardFields(data.card)}
	/>
</div>
