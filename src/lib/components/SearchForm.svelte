<script lang="ts">
	import SearchIcon from '@lucide/svelte/icons/search';

	let {
		query = '',
		message = null,
		champions = [],
		size = 'default'
	}: {
		query?: string;
		/** Why the last search found nothing, shown under the box. */
		message?: string | null;
		/** Champion names to suggest; none when the page has no Data Dragon names. */
		champions?: string[];
		/**
		 * `large` for the front page's hero; `compact` for the header, where Enter
		 * submits and there is no button; `default` everywhere else.
		 */
		size?: 'default' | 'large' | 'compact';
	} = $props();

	const id = $props.id();
	const large = $derived(size === 'large');
</script>

<!-- A plain GET form, so search works without JavaScript. A query with # is a
     Riot ID, whose region riot-proxy finds (ADR-037); anything else is a
     champion's name. -->
<form method="GET" action="/search" role="search" class="flex w-full flex-col gap-1 sm:flex-1">
	<div class="flex w-full gap-2">
		<label class="relative min-w-0 flex-1">
			<span class="sr-only">Riot ID or champion</span>
			<SearchIcon
				class="pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted {large
					? 'left-4'
					: 'left-3'}"
			/>
			<input
				name="q"
				value={query}
				required
				autocomplete="off"
				placeholder="Game name #TAG or champion"
				list={champions.length > 0 ? `${id}-champions` : undefined}
				aria-invalid={message ? 'true' : undefined}
				aria-describedby={message ? `${id}-message` : undefined}
				class="w-full control {large ? 'h-12 pr-4 pl-11 text-base' : 'h-9 pr-3 pl-9 text-sm'}"
			/>
		</label>
		{#if size !== 'compact'}
			<button type="submit" class="btn btn-primary {large ? 'h-12 px-5 text-15' : ''}">
				Search
			</button>
		{/if}
	</div>
	{#if champions.length > 0}
		<datalist id="{id}-champions">
			{#each champions as name (name)}<option value={name}></option>{/each}
		</datalist>
	{/if}
	{#if message}
		<p id="{id}-message" class="text-sm text-loss">{message}</p>
	{/if}
</form>
