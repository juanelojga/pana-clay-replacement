<script lang="ts">
  import { tick, onDestroy } from 'svelte';
  import { HandlerError, type Limits, type TregStatusReply } from '../lib/api';
  import { focus, pana, toast } from '../lib/design';
  import { labelCount, message, type Leads } from '../lib/leads.svelte';
  import NumberField from '../lib/NumberField.svelte';
  import { money } from '../lib/values';

  let { store, status }: { store: Leads; status: TregStatusReply } = $props();
  let feedback: ReturnType<typeof toast>;
  function acknowledge(text: string) {
    if (store.route.screen !== 'treg') return;
    feedback?.dismiss();
    feedback = toast(text);
  }
  onDestroy(() => feedback?.dismiss());
  const fields: [keyof Limits, string][] = [
    ['monthly_budget', 'Monthly budget'],
    ['max_per_run', 'Maximum per run'],
    ['max_per_check', 'Maximum per email check'],
    ['max_per_lookup', 'Maximum per lookup'],
  ];
  const amounts = $derived(store.amounts);
  const value = (key: keyof Limits) => amounts[key] ?? String(status.limits?.[key] ?? '');
  const pending = $derived(!!store.busy);
  const connected = $derived(status.connected && status.problem !== 'token');
  let connectionError = $state('');
  let limitError = $state('');
  let invalid = $state<keyof Limits>('monthly_budget');

  async function connect(e: SubmitEvent) {
    e.preventDefault();
    if (pending) return;
    const tokenField = (e.currentTarget as HTMLFormElement).querySelector('input')!;
    if (
      !status.mock &&
      tokenField.value.trim() &&
      !(await store.confirm(
        'Connect to treg?',
        'Pana Leads sends your token to treg.to to verify it and read the team balance. The token is saved in private instance data and can remain in Backstage backups. This step costs nothing.',
        'Verify and connect',
        false,
      ))
    )
      return;
    if (!tokenField.isConnected || store.busy) return;
    store.busy = 'connect';
    connectionError = '';
    // No binding, field name, or persistent draft. Clear even if the request throws.
    const token = tokenField.value;
    tokenField.value = '';
    try {
      await store.api.tregConnected({ token });
      await store.refresh();
      acknowledge('treg connected');
    } catch (error) {
      if (!(error instanceof HandlerError)) await store.refresh();
      const safeMessages = [
        'Paste the treg token.',
        'treg did not accept that token. Check it in treg and paste it again.',
        "Couldn't reach treg. Try again in a minute.",
      ];
      connectionError =
        error instanceof HandlerError && safeMessages.includes(error.message)
          ? error.message
          : "Couldn't confirm the connection. Check the status and try again.";
    } finally {
      store.busy = '';
      await tick();
      if (store.route.screen === 'treg') focus(connected ? 'screen-heading' : 'treg-token');
    }
  }
  async function save(e: SubmitEvent) {
    e.preventDefault();
    if (pending) return;
    limitError = '';
    const limits = {} as Limits;
    for (const [key] of fields) {
      invalid = key;
      const raw = value(key).trim();
      if (
        !/^(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)$/.test(raw) ||
        !Number.isFinite(Number(raw)) ||
        Number(raw) <= 0
      ) {
        limitError = 'Enter all four amounts in dollars, greater than zero.';
      } else if ((raw.split('.')[1]?.length ?? 0) > 6) {
        limitError = 'Use at most six decimal places.';
      }
      if (limitError) {
        await tick();
        focus(key);
        return;
      }
      limits[key] = Number(raw);
    }
    store.busy = 'limits';
    try {
      await store.api.tregLimitsSet(limits);
      await store.refresh();
      if (!store.problem) store.amounts = {};
      acknowledge('Spending limits saved');
    } catch (error) {
      limitError = message(error, "Couldn't save the limits. Check the connection and try again.");
      invalid = limitError.includes('per lookup')
        ? 'max_per_lookup'
        : limitError.includes('per check')
          ? 'max_per_check'
          : limitError.includes('per run')
            ? 'max_per_run'
            : 'monthly_budget';
    } finally {
      store.busy = '';
      await tick();
      if (limitError && store.route.screen === 'treg') focus(invalid);
    }
  }
  async function disconnect() {
    if (
      pending ||
      !(await store.confirm(
        'Disconnect treg?',
        'Paid runs pause and emails found from now on stay Probable. Runs with only Pana research left continue without treg.',
        'Disconnect',
      ))
    )
      return;
    store.busy = 'disconnect';
    connectionError = '';
    try {
      const { paused } = await store.api.tregDisconnected();
      await store.refresh();
      acknowledge(
        paused
          ? 'treg disconnected. ' + labelCount(paused, 'run') + ' paused.'
          : 'treg disconnected',
      );
      if (store.route.screen === 'treg') focus('screen-heading');
    } catch (error) {
      await store.refresh();
      if (store.route.screen === 'treg' && store.treg?.connected)
        store.notice = message(error, "Couldn't disconnect treg. Try again.");
    } finally {
      store.busy = '';
    }
  }
</script>

<div>
  <div class="heading">
    <h1 id="screen-heading" tabindex="-1">Treg</h1>
    {#if connected}<span class="pana-badge pana-badge--success">Connected</span>{/if}
  </div>
  {#if status.mock}<p class="secondary">
      Offline preview · All results and charges are simulated. Use a test token only.
    </p>{/if}
</div>
{#if status.cost_warning}<p role="alert">{status.cost_warning}</p>{/if}
{#if !connected}
  <form class="stack" onsubmit={connect} autocomplete="off">
    {#if status.problem === 'token'}
      <p role="alert">treg no longer accepts the token. Connect treg again, then resume.</p>
    {:else}
      <div>
        <h2>treg is not connected.</h2>
        <p class="secondary">Connect to check work emails and fill gaps in Pana’s research.</p>
      </div>
    {/if}
    <div class="pana-field" class:pana-field--disabled={pending}>
      <div class="pana-field__labels">
        <label class="pana-field__label" for="treg-token">treg token</label>
      </div>
      <div class="pana-field__control">
        <div
          class="pana-text-input"
          class:pana-text-input--error={!!connectionError}
          class:pana-text-input--disabled={pending}
          use:pana={['PanaTextInput']}
        >
          <input
            id="treg-token"
            class="pana-text-input__input"
            type="password"
            autocomplete="off"
            readonly={pending}
            aria-disabled={pending || undefined}
            aria-invalid={connectionError ? true : undefined}
            aria-describedby="token-info"
          />
        </div>
        <div
          id="token-info"
          role={connectionError ? 'alert' : undefined}
          class="pana-field__status"
          class:pana-field__status--error={!!connectionError}
        >
          {connectionError || 'Paste it here only. Never share your token in chat.'}
        </div>
      </div>
    </div>
    {#if !status.mock}<p class="secondary">
        The token stays in this instance’s private data and Backstage backups. Revoke old tokens in
        treg when you disconnect.
      </p>{/if}
    <div class="actions">
      <button
        type="submit"
        class="pana-button pana-button--primary"
        disabled={pending}
        aria-busy={store.busy === 'connect'}
      >
        {store.busy === 'connect' ? 'Connecting…' : 'Connect'}
      </button>
    </div>
  </form>
{/if}
{#if status.problem === 'unreachable'}
  <div class="pana-banner-frame" role="alert">
    <div class="pana-banner pana-banner--neutral">
      <div class="pana-banner__content">
        <div class="pana-banner__title">
          Couldn't reach treg. Showing the last known balance. Try again in a minute.
        </div>
      </div>
      <div class="pana-banner__end">
        <button
          type="button"
          class="pana-button pana-button--secondary pana-button--sm"
          disabled={pending}
          onclick={() => store.refresh()}
        >
          Try again
        </button>
      </div>
    </div>
  </div>
{/if}
{#if status.connected || status.limits || status.spent || status.reserved}
  <section class="stack" aria-labelledby="this-month">
    <div>
      <h2 id="this-month">This month</h2>
      <p class="secondary">
        {new Date(status.month + '-01T00:00:00Z').toLocaleDateString(undefined, {
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        })} · UTC
      </p>
    </div>
    <dl class="balances">
      {#each [['Balance', status.balance], ['Spent', status.spent], ['Reserved', status.reserved], ['Budget left', status.left]] as [label, amount] (label)}
        <div>
          <dt class="secondary">{label}</dt>
          <dd>{typeof amount === 'number' ? money(amount) : '—'}</dd>
        </div>
      {/each}
    </dl>
    {#if status.balance_at}<p class="secondary">
        Balance checked {new Date(status.balance_at).toLocaleString()}.
      </p>{/if}
    {#if status.balance === 0}<p role="alert">
        The treg balance is empty. Add credit in treg, then resume.
      </p>{/if}
    {#if status.left === 0}<p role="alert">
        This month's budget is used up. Raise it or wait for next month, then resume.
      </p>{/if}
  </section>
{/if}
<form class="stack" onsubmit={save} onfocusin={() => feedback?.dismiss()}>
  <div>
    <h2>Spending limits</h2>
    <p class="secondary">Enter all four amounts in US dollars, with up to six decimal places.</p>
  </div>
  {#if !status.limits}
    <div class="pana-banner-frame" role="status">
      <div class="pana-banner pana-banner--info">
        <div class="pana-banner__content">
          <div class="pana-banner__description">
            Paid runs cannot start until you set all four limits.
          </div>
        </div>
      </div>
    </div>
  {/if}
  <div class="fields">
    {#each fields as [key, label] (key)}
      <NumberField
        id={key}
        {label}
        usd
        disabled={store.busy === 'limits'}
        value={value(key)}
        error={invalid === key ? limitError : ''}
        onchange={(text) => {
          amounts[key] = text;
          if (invalid === key) limitError = '';
        }}
      />
    {/each}
  </div>
  <div class="actions">
    <button
      type="submit"
      class="pana-button"
      class:pana-button--primary={connected}
      class:pana-button--secondary={!connected}
      disabled={pending}
      aria-busy={store.busy === 'limits'}
    >
      {store.busy === 'limits' ? 'Saving…' : 'Save limits'}
    </button>
  </div>
</form>
{#if status.connected}
  <div class="danger">
    <button
      type="button"
      class="pana-button pana-button--secondary"
      disabled={pending}
      aria-busy={store.busy === 'disconnect'}
      onclick={disconnect}
    >
      {store.busy === 'disconnect' ? 'Disconnecting…' : 'Disconnect'}
    </button>
  </div>
{/if}

<style>
  .balances {
    margin: 0;
    background: var(--pana-color-background-card-muted);
    padding: var(--pana-space-4);
    border-radius: var(--pana-radius-element);
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--pana-space-4);
  }
  dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
    font-weight: var(--pana-font-weight-heading);
  }
  @media (min-width: 600px) {
    .balances {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
</style>
