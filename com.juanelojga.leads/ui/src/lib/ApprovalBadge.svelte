<script lang="ts">
  import type { Approval } from './api';
  import { approvals } from './values';
  let { approval }: { approval: Approval } = $props();
</script>

<span
  class="pana-badge"
  class:pana-badge--success={approval === 'approved'}
  class:pana-badge--error={approval === 'rejected'}
>
  {approvals[approval]}
</span>
