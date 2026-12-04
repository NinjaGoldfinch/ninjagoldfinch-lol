<script lang="ts">
	import { itemIconUrl } from '#lib/assets.ts';
	import { itemSlots, type MatchRow } from '#lib/domain/matches.ts';

	let {
		items,
		roleBoundItem,
		version,
		size = 34
	}: Pick<MatchRow, 'items' | 'roleBoundItem'> & { version: string; size?: number } = $props();

	const slots = $derived(itemSlots({ items, roleBoundItem }));
	const TRINKET_SLOT = 6;
</script>

<ul class="flex shrink-0 gap-1" aria-label="Items">
	<!-- Inventory packed left, then the trinket, then the role quest slot. -->
	{#each slots as item, i (i)}
		<!-- The trinket, the seventh slot, stands 4px further off (UN-02). -->
		<li class={i === TRINKET_SLOT ? 'ml-1' : undefined}>
			{#if item}
				<img
					src={itemIconUrl(version, item.id)}
					alt={item.name}
					title={item.roleQuest ? `Role quest: ${item.name}` : item.name}
					width={size}
					height={size}
					loading="lazy"
					decoding="async"
					class="rounded"
				/>
			{:else}
				<span
					class="block rounded bg-raised ring-1 ring-border ring-inset"
					style:width="{size}px"
					style:height="{size}px"
				></span>
			{/if}
		</li>
	{/each}
</ul>
