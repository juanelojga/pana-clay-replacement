<script lang="ts">
  import { labelCount, message, type Leads } from '../lib/leads.svelte';
  import type { Run } from '../lib/api';
  import { money, progressText } from '../lib/values';
  import RunCost from '../lib/RunCost.svelte';
  import { sharingNotice, quotedRequest } from '../lib/run';
  let { store, run }: { store: Leads; run: Run } = $props();
  const reasons = {
    balance: 'The treg balance is empty. Add credit in treg, then resume.',
    budget: "This month's budget is used up. Raise it or wait for next month, then resume.",
    token: 'treg no longer accepts the token. Connect treg again, then resume.',
    treg: 'treg had a problem. Resume in a few minutes.',
  };
  const sharedReasons = {
    balance: 'The treg balance is empty. Ask the owner to add credit.',
    budget: "This month's budget is used up. Ask the owner or wait for next month.",
    token: 'Ask the owner to reconnect treg.',
    treg: 'treg had a problem. An Editor can resume in a few minutes.',
  };
  const paused = $derived(run.state === 'paused');
  const resumable = $derived(paused || run.stalled || run.state === 'stopped');
  const processed = $derived(run.done + run.failed);
  const percent = $derived(Math.round((processed / Math.max(1, run.total)) * 100));
  const title = $derived(run.column_name || 'Company search');
  const destination = $derived(store.columns.find((c) => c.id === run.column_id)?.name);
  const renamed = $derived(
    destination && destination !== title ? ' (now named “' + destination + '”)' : '',
  );
  let problem = $state('');
  const identity = $derived(title + renamed + ' #' + run.id + ' · ' + run.scope);
  const runKey = () =>
    JSON.stringify([
      store.route.table,
      store.table?.name,
      identity,
      run.state,
      run.worker,
      run.started_by,
      run.left,
      run.stalled,
      run.description,
      run.resume_revision,
      run.resume_cost,
      run.resume_plan,
      run.limit_issue,
      run.cost_warning,
      run.real_cost,
    ]);
  async function change(resume: boolean) {
    if (store.busy) return;
    const id = run.id,
      origin = store.route;
    if (resume && run.resume_cost) {
      store.busy = 'review';
      try {
        await store.refresh();
        if (
          store.route !== origin ||
          store.problem ||
          !store.runs.some((r) => r.id === id) ||
          !resumable
        )
          return;
      } finally {
        store.busy = '';
      }
    }
    const expected = runKey();
    if (resume) {
      const left = labelCount(run.left);
      const cost = run.resume_cost ?? 0;
      const plan = run.resume_plan;
      const research =
        plan?.research === false
          ? ' No new Pana research.'
          : ' Pana uses your research allowance for the remaining research.';
      const owner = store.table?.role === 'owner';
      const actor = owner ? 'owner' : store.me?.email;
      const worker = run.worker === 'owner' ? 'the owner' : run.worker;
      const starter = run.started_by === 'owner' ? 'the owner' : run.started_by;
      const assignment =
        run.worker === actor
          ? ''
          : actor || run.worker === 'owner'
            ? (owner && store.me?.email ? ' The owner’s Pana will' : ' Your Pana will') +
              ' take over from ' +
              worker +
              '.'
            : ' Current worker · ' + worker + '. Your Pana will handle the remaining work.';
      const report = run.max_cost
        ? ' Any paid completion notice goes to ' + starter + ' while they have access.'
        : '';
      const decisions =
        run.kind === 'message_draft'
          ? ' A changed message returns the person to Pending and removes them from the approved export. Nothing is sent.'
          : '';
      const available =
        typeof plan?.budget_left === 'number'
          ? ' ' + money(plan.budget_left) + " of this month's budget is left after reservations."
          : '';
      const spending = cost
        ? ' Up to ' +
          money(cost) +
          ' more. That is the original ' +
          money(run.max_cost) +
          ' limit minus ' +
          money(run.real_cost) +
          ' spent.' +
          available +
          (run.mock ? ' Simulated charges.' : '') +
          sharingNotice(run.kind, !!plan?.lookup, run.mock)
        : ' No treg cost.';
      if (
        !(await store.confirm(
          'Resume ' + title + '?',
          identity +
            ' in “' +
            store.table?.name +
            '” has ' +
            left +
            ' left. Original request ' +
            quotedRequest(run.description) +
            assignment +
            research +
            spending +
            report +
            decisions,
          cost ? 'Resume for up to ' + money(cost) : 'Resume ' + left,
          false,
        ))
      )
        return;
    }
    store.busy = resume ? 'resume' : 'stop';
    problem = '';
    try {
      if (resume) {
        await store.refresh();
        if (
          store.route !== origin ||
          store.problem ||
          !store.runs.some((r) => r.id === id) ||
          runKey() !== expected
        ) {
          problem = 'The run changed. Check its progress before resuming.';
          return;
        }
        await store.api.runResumed({ id, review: run }, store.table?.role);
      } else await store.api.runStopped({ id });
    } catch (error) {
      problem = message(error, "Couldn't update the run. Check its progress and try again.");
    } finally {
      await store.refresh();
      store.busy = '';
    }
  }
</script>

<section class="progress">
  <div class="pana-progress-bar" style:--pana-progress="{percent}%">
    <div class="pana-progress-bar__header">
      <span class="pana-progress-bar__label" id="progress-{run.id}" tabindex="-1">{identity}</span>
      <span class="pana-progress-bar__value" aria-hidden="true">{processed} / {run.total}</span>
    </div>
    <div class="pana-progress-bar__track-box">
      <div
        class="pana-progress-bar__track"
        role="progressbar"
        aria-labelledby="progress-{run.id}"
        aria-valuemin="0"
        aria-valuemax={run.total}
        aria-valuenow={processed}
      >
        <div class="pana-progress-bar__fill"></div>
      </div>
    </div>
  </div>
  {#if run.limit_issue && !run.cost_warning}
    <p role="status">{run.limit_issue} {labelCount(run.left)} left.</p>
  {:else if paused && run.paused_reason && !run.cost_warning}
    <div class="pana-banner-frame" role="status">
      <div class="pana-banner pana-banner--neutral">
        <div class="pana-banner__content">
          <div class="pana-banner__title">
            {(store.table?.role === 'owner' ? reasons : sharedReasons)[run.paused_reason]}
            {labelCount(run.left)} left.
          </div>
        </div>
      </div>
    </div>
  {/if}
  <div class="heading">
    <div class="secondary" role="status" aria-live="polite" aria-atomic="true">
      <p>
        {paused
          ? 'Paused'
          : run.stalled
            ? 'Interrupted'
            : run.state === 'stopped'
              ? 'Stopped'
              : run.state === 'finished'
                ? 'Finished'
                : 'Running'} · {progressText(run)}{run.failed ? ', ' + run.failed + ' failed' : ''} ·
        {labelCount(run.left)} left
      </p>
    </div>
    <div class="toolbar">
      {#if run.state === 'running' || paused}
        <button
          type="button"
          class="pana-button pana-button--secondary pana-button--sm"
          disabled={store.viewer || !!store.busy}
          aria-busy={store.busy === 'stop'}
          onclick={() => change(false)}
        >
          Stop
        </button>
      {/if}
      {#if resumable}
        <button
          type="button"
          class="pana-button pana-button--secondary pana-button--sm"
          disabled={store.viewer ||
            !!store.problem ||
            !!(store.running && store.running.id !== run.id)}
          aria-disabled={!!store.busy || undefined}
          aria-busy={store.busy === 'resume' || store.busy === 'review'}
          onclick={() => change(true)}
        >
          Resume
        </button>
      {/if}
    </div>
  </div>
  {#if run.max_cost || run.real_cost}<RunCost {run} />{/if}
  {#if problem}<p role="alert">{problem}</p>{/if}
</section>
