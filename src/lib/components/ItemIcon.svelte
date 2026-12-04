<script lang="ts">
	import { itemIconUrl } from '#lib/assets.ts';

	/**
	 * An item's icon, named; repeats show their count on the corner.
	 * `bare` leaves out the backdrop and the no-shrink, as the build panel has it.
	 */
	let {
		version,
		item,
		count = 1,
		size = 28,
		bare = false
	}: {
		version: string;
		item: { id: number; name: string };
		count?: number;
		size?: number;
		bare?: boolean;
	} = $props();

	const name = $derived(`${count > 1 ? `${count} × ` : ''}${item.name}`);
</script>

<span class={bare ? 'relative block' : 'relative block shrink-0'}>
	<img
		src={itemIconUrl(version, item.id)}
		alt={name}
		title={name}
		width={size}
		height={size}
		loading="lazy"
		decoding="async"
		class={bare ? 'rounded' : 'rounded bg-raised'}
	/>
	{#if count > 1}
		<span
			aria-hidden="true"
			class="absolute -right-1 -bottom-1 min-w-4 rounded-sm border border-border-strong bg-bg px-0.5 text-center font-mono text-xs font-medium"
			>{count}</span
		>
	{/if}
</span>
