<script lang="ts">
	import type { RankView } from '#lib/domain/ranks.ts';

	let { rank }: { rank: RankView } = $props();
</script>

<div class="card p-5">
	<p class="text-13 text-muted">{rank.queue}</p>
	<p class="mt-2 text-xl font-medium">
		{rank.tier}
		<span class="font-mono text-sm text-text-2 tabular-nums">{rank.leaguePoints} LP</span>
	</p>
	<p class="mt-1 text-text-2 tabular-nums">
		{rank.wins}W {rank.losses}L · <span class="text-text">{rank.winRate}%</span>
	</p>
</div>
