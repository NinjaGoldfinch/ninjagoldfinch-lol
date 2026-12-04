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

<section class="mx-auto max-w-2xl pt-6 text-center sm:pt-12">
	{#if data.patchLabel !== null || data.totalGames !== null}
		<p class="mb-4 flex flex-wrap justify-center gap-2 text-xs">
			{#if data.patchLabel !== null}
				<span class="rounded-full border border-border px-3 py-0.5 text-text-2"
					>Patch {data.patchLabel}</span
				>
			{/if}
			{#if data.totalGames !== null}
				<span class="rounded-full border border-border px-3 py-0.5 text-muted"
					>{formatCount(data.totalGames)} ranked games analysed</span
				>
			{/if}
		</p>
	{/if}
	<h1 class="text-32 font-medium sm:text-44">Look up any League player</h1>
	<p class="mt-4 text-lg text-text-2">
		Type a Riot ID and we find the region. Or type a champion for builds and matchups.
	</p>
	<div class="mt-6">
		<SearchForm size="large" champions={data.championNames} />
	</div>
	<p class="mt-3 text-sm text-muted">
		Try {#each EXAMPLE_SEARCHES as example, i (example.href)}{separator(i)}<a
				href={example.href}
				class="text-text-2 underline decoration-border-strong underline-offset-3 hover:text-text"
				>{example.label}</a
			>{/each}
	</p>
</section>

<div class="mx-auto max-w-2xl">
	<RecentSearches patch={data.patch} />
</div>

<div class="mt-12 grid gap-4 lg:grid-cols-3">
	<div class="grid lg:col-span-2">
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
