<script lang="ts">
  import type { Cell } from './api';
  import { stateText } from './leads.svelte';
  import { emails } from './values';
  let { cell, id }: { cell?: Cell; id?: string } = $props();
  const status = $derived(cell?.email_status);
  const state = $derived(cell?.state ?? 'empty');
  const label = $derived(
    status ? emails[status] : state === 'empty' ? emails.never : stateText[state],
  );
</script>

<span
  {id}
  class="pana-badge"
  class:pana-badge--success={status === 'verified'}
  class:pana-badge--warning={status === 'risky'}
  class:pana-badge--info={status === 'probable'}
  class:pana-badge--purple={state === 'checking'}
  class:pana-badge--error={state === 'failed'}
>
  {label}
</span>
