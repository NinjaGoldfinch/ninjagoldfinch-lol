<script lang="ts">
	import Segmented from '#lib/components/Segmented.svelte';
	import Select from '#lib/components/Select.svelte';
	import { withPick, type VsPick } from '#lib/domain/champion-page.ts';
	import {
		DEFAULT_SORT,
		RANK_OPTIONS,
		ROLES,
		championQuery,
		pickerPatches,
		rankLabel,
		rankValue,
		type ChampionFilter,
		type ChampionSort
	} from '#lib/domain/champion-stats.ts';

	/**
	 * Role tabs, and a patch and tier picker, for the champion pages. Each keeps
	 * the others and the sort.
	 */
	let {
		path,
		filter,
		shownPatch,
		patches,
		sort = DEFAULT_SORT,
		vs = null,
		version = null
	}: {
		/** The page the links and the form go to. */
		path: string;
		filter: ChampionFilter;
		/** The patch on screen: the filter's, or the one riot-proxy chose. */
		shownPatch: string | null;
		patches: string[];
		sort?: ChampionSort;
		/** A champion page's lane opponent, kept by every control; a role tab drops its lane. */
		vs?: VsPick | null;
		/** The Data Dragon version the role icons follow; none without it. */
		version?: string | null;
	} = $props();

	const roleTabs = [{ slug: null, label: 'All roles', proxy: undefined }, ...ROLES];
	const roleItems = $derived(
		roleTabs.map((tab) => ({
			key: tab.label,
			href: `${path}${withPick(
				championQuery({ ...filter, role: tab.slug }, sort),
				vs && { slug: vs.slug, lane: null }
			)}`,
			label: tab.label,
			current: filter.role === tab.slug,
			position: tab.proxy
		}))
	);
	const options = $derived(pickerPatches(shownPatch, patches));
	const rank = $derived(filter.rank ? rankValue(filter.rank) : '');

	const submit = (event: Event & { currentTarget: HTMLSelectElement }) =>
		event.currentTarget.form?.requestSubmit();
</script>

<div class="flex flex-wrap items-center justify-between gap-2">
	<Segmented label="Role" items={roleItems} {version} />

	<!-- GET, so every view has its own URL; the role and sort are kept. -->
	<form
		method="GET"
		action={path}
		aria-label="Patch and tier"
		class="flex flex-wrap items-center gap-2"
	>
		{#if filter.role}<input type="hidden" name="role" value={filter.role} />{/if}
		{#if sort !== DEFAULT_SORT}<input type="hidden" name="sort" value={sort} />{/if}
		{#if vs}<input type="hidden" name="vs" value={vs.slug} />{/if}
		{#if vs?.lane}<input type="hidden" name="lane" value={vs.lane} />{/if}
		<label>
			<span class="sr-only">Patch</span>
			<Select name="patch" onchange={submit}>
				<option value="all" selected={shownPatch === 'all'}>All patches</option>
				{#each options as patch (patch)}
					<option value={patch} selected={shownPatch === patch}>Patch {patch}</option>
				{/each}
			</Select>
		</label>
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
