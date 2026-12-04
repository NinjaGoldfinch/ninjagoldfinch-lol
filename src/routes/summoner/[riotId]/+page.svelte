<script lang="ts">
	import { CDRAGON_ORIGIN } from '#lib/assets.ts';
	import { page } from '$app/state';
	import ChampionSummary from '#lib/components/ChampionSummary.svelte';
	import MatchFilters from '#lib/components/MatchFilters.svelte';
	import MatchRow from '#lib/components/MatchRow.svelte';
	import Pagination from '#lib/components/Pagination.svelte';
	import ProfileHeader from '#lib/components/ProfileHeader.svelte';
	import RankBlock from '#lib/components/RankBlock.svelte';
	import { summariseChampions } from '#lib/domain/champion-summary.ts';
	import { describeError } from '#lib/domain/error-view.ts';
	import { actionUrl } from '#lib/domain/match-filters.ts';
	import {
		RANKED_SOLO_QUEUE,
		describeRanks,
		recentSoloResults,
		soloRankLabel
	} from '#lib/domain/ranks.ts';
	import { rememberSearch } from '#lib/recent-storage.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	// After a refresh, the action's result is the freshest copy.
	const profile = $derived(form?.profile ?? data);
	const ranks = $derived(profile.ranks && describeRanks(profile.ranks));
	const champions = $derived(profile.matches && summariseChampions(profile.matches));
	const matchesError = $derived(
		profile.matchesError &&
			describeError(profile.matchesError.status, profile.matchesError.retryAfter)
	);
	// The Solo/Duo block's newest games, from the matches on screen: only when
	// they are the newest of every champion, so the first page, unfiltered or
	// filtered to Solo/Duo (UN-05). Otherwise "last 10" would not be true.
	const recent = $derived(
		profile.matches &&
			profile.filter.page === 1 &&
			profile.filter.champion === null &&
			(profile.filter.queue === null || profile.filter.queue === RANKED_SOLO_QUEUE)
			? recentSoloResults(profile.matches)
			: null
	);
	const queueName = $derived(profile.queueOptions.find((q) => q.id === profile.filter.queue)?.name);

	// Runs again when one profile leads to another (SvelteKit keeps this
	// component and only its data changes) and when a refresh's result arrives:
	// a refresh counts as a view (ADR-073). The icon, region and rank make the
	// front page's card (ADR-068).
	$effect(() => {
		rememberSearch({
			...profile.riotId,
			region: profile.region.slug,
			profileIconId: profile.summoner?.profileIconId,
			rank: soloRankLabel(profile.ranks),
			viewedAt: Date.now()
		});
	});
</script>

<svelte:head>
	<!-- Lane badges and stat shards come from CommunityDragon (SPD-10). -->
	<link rel="preconnect" href={CDRAGON_ORIGIN} />
	<title>{profile.riotId.gameName}#{profile.riotId.tagLine} · {profile.region.label}</title>
</svelte:head>

<ProfileHeader
	riotId={profile.riotId}
	regionLabel={profile.region.label}
	summoner={profile.summoner}
	patch={profile.patch}
	fetchedAgeSeconds={profile.fetchedAgeSeconds}
	refreshAvailableIn={profile.refreshAvailableIn}
	refreshAction={actionUrl(profile.filter, 'refresh')}
/>

<!-- Wide screens: rank and champions beside the match list. -->
<div class="mt-8 grid gap-8 lg:grid-cols-[18rem_minmax(0,1fr)]">
	<aside class="flex flex-col gap-4">
		<!-- Each block names its queue, so the section's heading is for screen readers (UN-05). -->
		<section aria-labelledby="ranks">
			<h2 id="ranks" class="sr-only">Rank</h2>
			{#if ranks === null}
				<p class="card p-5 text-muted">Rank is unavailable right now.</p>
			{:else if ranks.length === 0}
				<div class="card p-5">
					<p class="text-13 text-muted">Ranked Solo/Duo</p>
					<p class="mt-2 text-2xl font-medium">Unranked</p>
				</div>
			{:else}
				<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
					{#each ranks as rank (rank.queue)}
						<RankBlock {rank} recent={rank.queue === 'Ranked Solo/Duo' ? recent : null} />
					{/each}
				</div>
			{/if}
		</section>

		{#if champions && profile.matches}
			<ChampionSummary {champions} patch={profile.patch} matchCount={profile.matches.length} />
		{/if}
	</aside>

	<section class="min-w-0" aria-labelledby="matches">
		<div class="mb-3 flex flex-wrap items-center justify-between gap-3">
			<h2 id="matches" class="text-base font-medium">Recent matches</h2>
			<MatchFilters
				filter={profile.filter}
				queues={profile.queueOptions}
				champions={profile.championOptions}
			/>
		</div>
		{#if profile.matches === null}
			<div role="status" class="card px-5 py-4">
				<p class="font-medium">Match history: {matchesError?.title}</p>
				<p class="mt-1 text-text-2">{matchesError?.detail}</p>
			</div>
		{:else}
			<ul class="space-y-2">
				{#each profile.matches as match (match.matchId)}
					<li>
						<MatchRow {match} patch={profile.patch} player={profile.riotId} />
					</li>
				{:else}
					<li class="text-muted">
						{queueName ? `No ${queueName} matches here.` : 'No matches here.'}
					</li>
				{/each}
			</ul>
			{#if profile.archiveComplete === false}
				<p class="mt-2 text-xs text-muted">
					Showing archived games only; older games are still loading.
				</p>
			{/if}
			{#if profile.customHidden}
				<p class="mt-2 text-xs text-muted">Custom games are not shown.</p>
			{/if}
			<Pagination path={page.url.pathname} filter={profile.filter} hasMore={profile.hasMore} />
		{/if}
	</section>
</div>
