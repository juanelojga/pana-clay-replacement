<script lang="ts">
  import type { RunInput, RunPreviewReply } from '../lib/api';
  import { labelCount, message, type Leads } from '../lib/leads.svelte';
  import { isResearch } from '../lib/values';
  import { launch, skippedText, researchRequest, priceText } from '../lib/run';
  import { focus } from '../lib/design';
  import Field from '../lib/Field.svelte';
  import { tick } from 'svelte';
  let { store }: { store: Leads } = $props();
  // svelte-ignore state_referenced_locally
  const origin = store.route;
  const table = origin.table!;
  // svelte-ignore state_referenced_locally
  store.drafts.runs[table] ??= { selected: '', scope: 'test', redo: false };
  // svelte-ignore state_referenced_locally
  const draft = store.drafts.runs[table];
  let preview = $state.raw<RunPreviewReply>();
  let problem = $state('');
  let retry = $state(0);
  let chain = Promise.resolve();
  const columns = $derived(store.columns.filter((c) => !c.draft && isResearch(c.type)));
  const column = $derived(columns.find((c) => String(c.id) === draft.selected) ?? columns[0]);
  const ids = $derived(store.selectedIds);
  const request = $derived<RunInput>({
    column_id: column?.id,
    scope: draft.scope,
    redo: draft.redo,
    row_ids: draft.scope === 'selected' ? JSON.stringify(ids) : '[]',
  });
  $effect(() => {
    const input = request;
    // Refresh the preview when the page changes, even if the scope stayed the same.
    void store.page;
    void retry;
    preview = undefined;
    problem = '';
    if (!column || store.changing || store.running || store.problem) return;
    if (draft.scope === 'selected' && !ids.length) {
      problem = 'Choose at least one row.';
      return;
    }
    let stale = false;
    chain = chain.then(async () => {
      if (stale) return;
      try {
        const result = await store.api.runPreview(input);
        if (!stale) preview = result;
      } catch (error) {
        if (!stale)
          problem = message(
            error,
            "Couldn't preview the run. No run started. Your choices are saved.",
          );
      }
    });
    return () => {
      stale = true;
    };
  });
  async function review() {
    if (!preview?.rows || store.busy) return;
    problem = '';
    try {
      if (await launch(store, request, preview)) {
        delete store.drafts.runs[table];
        if (store.route !== origin) return;
        store.view.runOpen = false;
        await tick();
        if (store.route === origin)
          focus(store.running ? 'progress-' + store.running.id : 'run-toggle');
      }
    } catch (error) {
      problem = message(
        error,
        "Couldn't finish the review. No run started. Choose Review run to try again.",
      );
    }
  }
</script>

<section class="stack setup" id="run-setup" aria-label="Run research">
  {#if column}
    <div class="fields">
      <Field
        id="run-column"
        label="Column to run"
        value={String(column.id)}
        onchange={(v) => (draft.selected = v)}
        options={columns.map((c) => ({ value: String(c.id), label: c.name }))}
        disabled={!!store.busy}
      />
      <Field
        id="scope"
        label="Scope"
        bind:value={draft.scope}
        disabled={!!store.busy}
        options={[
          { value: 'test', label: '5 test rows' },
          { value: 'selected', label: 'Selected rows (' + ids.length + ')' },
          { value: 'all', label: 'All rows' },
        ]}
      />
    </div>
    <p class="secondary">{researchRequest(column)}</p>
    <div class="pana-checkbox-input">
      <label class="pana-checkbox-input__row">
        <input
          type="checkbox"
          class="pana-checkbox"
          aria-label="Redo"
          aria-describedby="redo-note"
          bind:checked={draft.redo}
          disabled={!!store.busy}
        />
        <span class="pana-checkbox-input__labels">
          <span class="pana-checkbox-input__label">Redo</span>
          <span class="pana-checkbox-input__description" id="redo-note">
            Replace previous answers. Keep manual changes.
          </span>
        </span>
      </label>
    </div>
    <div class="heading">
      <div
        role="status"
        aria-label="Rows to research"
        aria-busy={!preview && !problem && !store.problem}
      >
        {#if preview}
          <strong>{labelCount(preview.rows)} to run</strong>
          <p class="secondary">{skippedText(preview)}</p>
          {#if preview.max_cost || preview.unpaid || column.type === 'message_draft'}<p>
              {priceText(preview)}
            </p>{/if}
          {#if !preview.rows}<p>No rows need this column right now.</p>{/if}
        {:else if !problem && !store.problem}Counting rows…{/if}
      </div>
      <button
        type="button"
        id="review-run"
        class="pana-button pana-button--primary"
        onclick={review}
        aria-busy={store.busy === 'run'}
        disabled={!!store.busy || !!store.problem || !preview?.rows}
      >
        {store.busy === 'run' ? 'Starting…' : 'Review run'}
      </button>
    </div>
    {#if problem}
      <div class="toolbar">
        <p role="alert">{problem}</p>
        {#if !preview && (draft.scope !== 'selected' || ids.length)}
          <button type="button" class="pana-button pana-button--secondary" onclick={() => retry++}>
            Retry preview
          </button>
        {/if}
      </div>
    {/if}
  {:else}
    <p>Add a research column to run it here. You can test a draft from Columns.</p>
  {/if}
</section>
