<script lang="ts">
	import Select from '#lib/components/Select.svelte';
	import type { MatchFilter } from '#lib/domain/match-filters.ts';

	type Option = { id: number; name: string };

	let {
		filter,
		queues,
		champions
	}: { filter: MatchFilter; queues: Option[]; champions: Option[] } = $props();

	const submit = (event: Event & { currentTarget: HTMLSelectElement }) =>
		event.currentTarget.form?.requestSubmit();
</script>

<!-- GET, so every filtered view has its own URL. Changing a filter resets to page 1. -->
<form method="GET" class="flex flex-wrap items-center gap-2">
	<label>
		<span class="sr-only">Queue</span>
		<Select name="queue" onchange={submit}>
			<option value="" selected={filter.queue === null}>All queues</option>
			{#each queues as option (option.id)}
				<option value={option.id} selected={filter.queue === option.id}>{option.name}</option>
			{/each}
		</Select>
	</label>
	<label>
		<span class="sr-only">Champion</span>
		<Select name="champion" class="max-w-40" onchange={submit}>
			<option value="" selected={filter.champion === null}>All champions</option>
			{#each champions as option (option.id)}
				<option value={option.id} selected={filter.champion === option.id}>{option.name}</option>
			{/each}
		</Select>
	</label>
	<noscript>
		<button type="submit" class="btn h-8 btn-secondary px-3">Apply</button>
	</noscript>
</form>
