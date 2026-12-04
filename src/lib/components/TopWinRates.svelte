<script lang="ts">
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import ChampionIcon from '#lib/components/ChampionIcon.svelte';
	import Segmented from '#lib/components/Segmented.svelte';
	import Select from '#lib/components/Select.svelte';
	import WinRateBar from '#lib/components/WinRateBar.svelte';
	import WinRateCaption from '#lib/components/WinRateCaption.svelte';
	import { championPath } from '#lib/domain/champion-search.ts';
	import {
		RANK_OPTIONS,
		ROLES,
		championQuery,
		formatRate,
		rankLabel,
		rankValue,
		type ChampionFilter,
		type ChampionSort
	} from '#lib/domain/champion-stats.ts';
	import {
		cardFields,
		cardHeading,
		cardScope,
		formatCount,
		frontQuery,
		WIN_RATE_SPREAD,
		regionFields,
		type FrontCard,
		type TopChampions
	} from '#lib/domain/front-page.ts';

	/**
	 * The front page's top champions, every region summed: a patch, role and
	 * tier to slice by, win, pick or ban rate to rank by, over a floor of games
	 * (ADR-066, ADR-077). Links and a GET form, so it works without JavaScript;
	 * each control keeps the region and the others.
	 */
	let {
		top,
		card,
		region,
		patch
	}: {
		/** null when riot-proxy's analytics were unavailable. */
		top: TopChampions | null;
		card: FrontCard;
		/** The status card's region, kept by every control. */
		region: { slug: string };
		/** The Data Dragon version for icons; null when unavailable. */
		patch: string | null;
	} = $props();

	const id = $props.id();

	const heading = $derived(cardHeading(card.sort));
	const scope = $derived(cardScope(card.filter, top?.patch ?? null));
	const rank = $derived(card.filter.rank ? rankValue(card.filter.rank) : '');

	/** `/`, or `/?region=kr&role=mid`: this page with one part of the view changed. */
	const href = (filter: Partial<ChampionFilter>, sort: ChampionSort = card.sort) =>
		`/${frontQuery(region, { filter: { ...card.filter, ...filter }, sort })}`;

	const patchTabs = [
		{ patch: null, label: 'This patch' },
		{ patch: 'all', label: 'All patches' }
	] as const;
	const roleTabs = [{ slug: null, label: 'All roles', proxy: undefined }, ...ROLES];
	const columns: { sort: ChampionSort; label: string }[] = [
		{ sort: 'win', label: 'Win rate vs 50%' },
		{ sort: 'pick', label: 'Pick rate' },
		{ sort: 'ban', label: 'Ban rate' }
	];

	/** The tier form's hidden inputs: the region and the rest of the view. */
	const kept = $derived([
		...regionFields(region),
		...cardFields({ ...card, filter: { ...card.filter, rank: null } })
	]);

	const patchItems = $derived(
		patchTabs.map((option) => ({
			key: option.label,
			href: href({ patch: option.patch }),
			label: option.label,
			current: card.filter.patch === option.patch
		}))
	);
	const roleItems = $derived(
		roleTabs.map((option) => ({
			key: option.label,
			href: href({ role: option.slug }),
			label: option.label,
			current: card.filter.role === option.slug,
			position: option.proxy
		}))
	);

	const rates = (row: TopChampions['rows'][number]) => ({
		pick: row.pickRate,
		ban: row.banRate
	});

	const submit = (event: Event & { currentTarget: HTMLSelectElement }) =>
		event.currentTarget.form?.requestSubmit();
</script>

<section aria-labelledby={id} class="flex flex-col card">
	<div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 pt-5">
		<h2 {id} class="text-base font-medium">{heading}</h2>
		{#if top}
			<span class="font-mono text-xs text-muted"
				>{scope} · min. {formatCount(top.minGames)} games</span
			>
		{/if}
	</div>

	<div class="flex flex-wrap items-center gap-2 px-5 py-4">
		<Segmented label="Patch" items={patchItems} keepScroll />
		<Segmented label="Role" items={roleItems} version={patch} keepScroll />
		<!-- GET, so every view has its own URL; the region and the rest of the view are kept. -->
		<form
			method="GET"
			action="/"
			aria-label="Tier"
			data-sveltekit-reset="false"
			class="ml-auto flex items-center gap-2"
		>
			{#each kept as [name, value] (name)}
				<input type="hidden" {name} {value} />
			{/each}
			<label>
				<span class="sr-only">Tier</span>
				<Select name="rank" onchange={submit}>
					<option value="" selected={rank === ''}>All tiers</option>
					{#each [{ label: 'Tier and above', ranks: RANK_OPTIONS.ranges }, { label: 'One tier', ranks: RANK_OPTIONS.tiers }] as group (group.label)}
						<optgroup label={group.label}>
							{#each group.ranks as option (rankValue(option))}
								<option value={rankValue(option)} selected={rank === rankValue(option)}
									>{rankLabel(option)}</option
								>
							{/each}
						</optgroup>
					{/each}
				</Select>
			</label>
			<noscript>
				<button type="submit" class="btn h-8 btn-secondary px-3">Apply</button>
			</noscript>
		</form>
	</div>

	{#if top === null}
		<p class="px-5 pb-5 text-muted">Champion stats are unavailable right now.</p>
	{:else if top.rows.length === 0}
		<p class="px-5 pb-5 text-muted">
			No champion has {formatCount(top.minGames)} games for {scope} yet.
		</p>
	{:else}
		<!-- Narrow screens scroll the table inside the card, not the page. -->
		<div class="overflow-x-auto">
			<table class="w-full">
				<caption class="sr-only"
					>{heading}, {scope}, over {formatCount(top.minGames)} games or more</caption
				>
				<thead class="text-xs text-muted">
					<tr class="h-9 border-y border-border">
						<th scope="col" class="w-12 px-4 text-left font-normal">#</th>
						<th scope="col" class="px-4 text-left font-normal">Champion</th>
						{#each columns as column (column.sort)}
							{@const current = card.sort === column.sort}
							<th
								scope="col"
								aria-sort={current ? 'descending' : undefined}
								class="px-4 text-right font-normal whitespace-nowrap"
							>
								<a
									href={href({}, column.sort)}
									data-sveltekit-reset="false"
									data-sveltekit-replacestate
									class="inline-flex items-center gap-0.5 transition-colors {current
										? 'text-text'
										: 'hover:text-text'}"
									>{column.label}{#if current}<ArrowDown size={12} />{/if}</a
								>
							</th>
						{/each}
						<th scope="col" class="hidden px-4 text-right font-normal sm:table-cell">Games</th>
					</tr>
				</thead>
				<tbody>
					{#each top.rows as row, i (row.id)}
						<tr class="h-11 border-b border-border transition-colors hover:bg-text/3">
							<td class="px-4 font-mono text-xs text-muted tabular-nums">{i + 1}</td>
							<th scope="row" class="px-4 text-left font-medium">
								<span class="flex min-w-0 items-center gap-3">
									{#if row.key && patch}
										<ChampionIcon {patch} id={row.key} name={row.name} size={28} />
									{:else}
										<span class="size-7 shrink-0 rounded-sm bg-raised" aria-hidden="true"></span>
									{/if}
									{#if row.key}
										<a
											href={championPath({ id: row.key, name: row.name })}
											class="truncate decoration-border-strong underline-offset-3 hover:underline"
											>{row.name}</a
										>
									{:else}
										<span class="truncate">{row.name}</span>
									{/if}
								</span>
							</th>
							<td class="px-4"><WinRateBar value={row.winRate * 100} /></td>
							{#each ['pick', 'ban'] as const as sort (sort)}
								<td
									class="px-4 text-right tabular-nums {card.sort === sort
										? 'text-text'
										: 'text-text-2'}">{formatRate(rates(row)[sort])}</td
								>
							{/each}
							<td class="hidden px-4 text-right text-text-2 tabular-nums sm:table-cell"
								>{formatCount(row.games)}</td
							>
						</tr>
					{/each}
				</tbody>
				<tfoot class="hidden sm:table-footer-group" aria-hidden="true">
					<tr>
						<td colspan="2"></td>
						<td class="px-4 pt-2 pb-1 text-right">
							<!-- The bar's scale, under its track; the value column beside it is 48px plus the gap. -->
							<span class="mr-15 inline-flex w-40 justify-between font-mono text-xs text-muted"
								><span>{50 - WIN_RATE_SPREAD}</span><span>50</span><span
									>{50 + WIN_RATE_SPREAD}</span
								></span
							>
						</td>
						<td colspan="3"></td>
					</tr>
				</tfoot>
			</table>
		</div>
	{/if}
	<div
		class="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border px-5 py-4"
	>
		{#if top && top.rows.length > 0}
			<WinRateCaption />
		{/if}
		<a
			href="/champions{championQuery(card.filter, card.sort)}"
			class="ml-auto inline-flex items-center gap-1 text-text-2 transition-colors hover:text-text"
			>All champions<ArrowRight /></a
		>
	</div>
</section>
