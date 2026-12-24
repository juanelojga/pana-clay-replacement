<script lang="ts">
  import { onMount } from 'svelte';
  import type { Decision } from './leads.svelte';
  let { decision }: { decision: Decision } = $props();
  let dialog: HTMLDialogElement;
  let cancel: HTMLButtonElement;
  let settled = false;
  function finish(ok = false) {
    if (settled) return;
    settled = true;
    if (dialog.open) dialog.close();
    decision.resolve(ok);
  }
  onMount(() => {
    const opener = document.activeElement;
    dialog.showModal();
    cancel.focus();
    return () => {
      finish();
      const target =
        opener instanceof HTMLElement &&
        opener.isConnected &&
        opener !== document.body &&
        !opener.matches(':disabled')
          ? opener
          : document.getElementById('screen-heading');
      target?.focus({ preventScroll: true });
    };
  });
</script>

<dialog
  bind:this={dialog}
  class="pana-dialog pana-dialog--alert"
  role="alertdialog"
  aria-labelledby="decision-title"
  aria-describedby="decision-text"
  style="--pana-dialog-width: 420px"
  oncancel={() => finish()}
  onclose={() => finish()}
>
  <form method="dialog" class="pana-dialog__form" onsubmit={(e) => e.preventDefault()}>
    <div class="pana-dialog__header">
      <div class="pana-dialog__titles">
        <h2 id="decision-title" class="pana-dialog__title">{decision.title}</h2>
      </div>
    </div>
    <div class="pana-dialog__content"><span id="decision-text">{decision.detail}</span></div>
    <div class="pana-dialog__footer">
      <!-- svelte-ignore a11y_autofocus -->
      <button
        bind:this={cancel}
        type="button"
        class="pana-button pana-button--secondary"
        autofocus
        onclick={() => finish()}
      >
        Cancel
      </button>
      <button
        type="button"
        class="pana-button"
        class:pana-button--destructive={decision.destructive}
        class:pana-button--primary={!decision.destructive}
        data-pana-haptic="press"
        onclick={() => finish(true)}
      >
        {decision.action}
      </button>
    </div>
  </form>
</dialog>
