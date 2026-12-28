<script lang="ts">
  import { labelCount, message, type Leads } from '../lib/leads.svelte';
  import type { Run } from '../lib/api';
  import { quotedRequest } from '../lib/run';
  let { store, run }: { store: Leads; run: Run } = $props();
  const resumable = $derived(run.stalled || run.state === 'stopped');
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
      run.left,
      run.stalled,
      run.description,
      run.resume_revision,
    ]);
  async function change(resume: boolean) {
    if (store.busy) return;
    const id = run.id,
      expected = runKey(),
      origin = store.route;
    if (resume) {
      const left = labelCount(run.left);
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
            ' Pana will research those rows using your allowance. No treg cost.',
          'Resume ' + left,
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
        await store.api.runResumed({ id, review: run });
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
  <div class="heading">
    <div class="secondary" role="status" aria-live="polite" aria-atomic="true">
      <p>
        {run.stalled
          ? 'Interrupted'
          : run.state === 'stopped'
            ? 'Stopped'
            : run.state === 'finished'
              ? 'Finished'
              : 'Running'} · {run.done} of {run.total} done{run.failed
          ? ', ' + run.failed + ' failed'
          : ''} · {labelCount(run.left)} left
      </p>
    </div>
    <div class="toolbar">
      {#if run.state === 'running'}
        <button
          type="button"
          class="pana-button pana-button--secondary pana-button--sm"
          disabled={!!store.busy}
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
          disabled={!!store.problem ||
            !!store.busy ||
            !!(store.running && store.running.id !== run.id)}
          aria-busy={store.busy === 'resume'}
          onclick={() => change(true)}
        >
          Resume
        </button>
      {/if}
    </div>
  </div>
  {#if problem}<p role="alert">{problem}</p>{/if}
</section>
