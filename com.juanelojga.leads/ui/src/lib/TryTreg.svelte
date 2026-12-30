<script lang="ts">
  import type { Pricing } from './api';
  let {
    status,
    owner,
    checked = $bindable(),
    disabled = false,
    error = '',
  }: {
    status: Pricing | null;
    owner: boolean;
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
    disabled={disabled || (!available && !checked)}
  />
  <span class="pana-switch-field__labels">
    <span class="pana-switch-field__label" id="try-treg-label">
      If Pana finds nothing, try treg<span aria-hidden="true">{checked ? ' · On' : ' · Off'}</span>
    </span>
    <span
      class="pana-switch-field__description"
      id="try-treg-note"
      role={error ? 'alert' : undefined}
    >
      {error ||
        (!available
          ? (owner ? 'Connect treg to use this' : 'Ask the owner to connect treg to use this') +
            (checked ? '. Turn this off to continue without treg.' : '')
          : status?.mock
            ? 'Offline preview. Lookup costs are simulated.'
            : 'Lookups can cost money, even without a match.')}
    </span>
  </span>
</label>
