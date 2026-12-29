<script lang="ts">
  import type { Run } from './api';
  import { labelCount } from './leads.svelte';
  import { money, dateLabel } from './values';
  let { run }: { run: Run } = $props();
</script>

{#if run.cost_warning}
  <p role="alert">{run.cost_warning}</p>
{/if}
{#if run.unsaved}
  <p>
    {run.unsaved === 1 ? '1 company' : run.unsaved + ' companies'} from treg {run.unsaved === 1
      ? 'was'
      : 'were'} not saved: no readable name or website. The lookup may still have cost money.
  </p>
{/if}
<p class="secondary">
  Started by {run.started_by} · <time datetime={run.created_at}>{dateLabel(run.created_at)}</time>
</p>
<p class="secondary">
  {labelCount(run.checks ?? 0, 'check')} · {labelCount(run.lookups ?? 0, 'lookup')} · {money(
    run.real_cost,
  )}{run.mock && run.max_cost ? ' simulated' : ''}{run.reserved
    ? ' · ' + money(run.reserved) + ' reserved'
    : ''}
</p>
