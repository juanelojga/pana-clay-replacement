<script lang="ts">
  import type { TregStatusReply } from './api';
  let {
    status,
    checked = $bindable(),
    disabled = false,
    error = '',
  }: {
    status: TregStatusReply | null;
    checked: boolean;
    disabled?: boolean;
    error?: string;
  } = $props();
  const available = $derived(status?.connected && status.problem !== 'token');
</script>

<label class="pana-switch-field">
  <input
    type="checkbox"
    role="switch"
    class="pana-switch"
    id="try-treg"
    aria-labelledby="try-treg-label"
    aria-describedby="try-treg-note"
    bind:checked
    disabled={disabled || !available}
  />
  <span class="pana-switch-field__labels">
    <span class="pana-switch-field__label" id="try-treg-label">
      If Pana finds nothing, try treg
    </span>
    <span
      class="pana-switch-field__description"
      id="try-treg-note"
      role={error ? 'alert' : undefined}
    >
      {error ||
        (!available
          ? 'Connect treg to use this'
          : status?.mock
            ? 'Offline preview. Lookup costs are simulated.'
            : 'Lookups can cost money, even without a match.')}
    </span>
  </span>
</label>
