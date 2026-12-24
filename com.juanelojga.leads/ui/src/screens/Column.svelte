<script lang="ts">
  import { tick } from 'svelte';
  import Field from '../lib/Field.svelte';
  import { focus } from '../lib/design';
  import { message, type Leads } from '../lib/leads.svelte';
  import { typeOptions, types } from '../lib/values';
  import { columnDraft } from '../lib/drafts';
  let { store }: { store: Leads } = $props();
  // svelte-ignore state_referenced_locally
  const origin = store.route;
  // svelte-ignore state_referenced_locally
  const id = store.route.table!;
  // svelte-ignore state_referenced_locally
  const columnId = store.route.column;
  const col = $derived(store.columns.find((c) => c.id === columnId));
  const key = id + '-' + (columnId ?? 'new');
  // svelte-ignore state_referenced_locally
  store.drafts.columns[key] ??= col
    ? { name: col.name, type: col.type, choices: col.settings.choices?.join('\n') ?? '' }
    : columnDraft();
  // svelte-ignore state_referenced_locally
  const draft = store.drafts.columns[key];
  let problem = $state('');
  let invalid = $state('');
  function done() {
    delete store.drafts.columns[key];
    if (store.route === origin) store.back({ screen: 'table', table: id });
    else void store.refresh();
  }
  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (store.busy) return;
    store.busy = 'column';
    problem = '';
    try {
      const settings =
        draft.type === 'choice'
          ? {
              choices: draft.choices
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean),
            }
          : {};
      const payload = { name: draft.name, settings: JSON.stringify(settings), only_run_if: '' };
      if (columnId) await store.api.columnChanged({ ...payload, id: columnId });
      else await store.api.columnAdded({ ...payload, table_id: id, type: draft.type });
      done();
    } catch (error) {
      problem = message(error, "Couldn't save the column. Check your connection and try again.");
      invalid = problem.includes('choice')
        ? 'choices'
        : problem.includes('type')
          ? 'type'
          : 'column-name';
    } finally {
      store.busy = '';
      await tick();
      if (store.route === origin && problem) focus(invalid);
    }
  }
  async function remove() {
    if (!col || store.busy) return;
    const { name, id } = col;
    if (
      !(await store.confirm(
        'Remove “' + name + '”?',
        'This removes the column and all its values from “' + store.table?.name + '”.',
        'Remove column',
      ))
    )
      return;
    store.busy = 'remove';
    problem = '';
    try {
      await store.api.columnRemoved({ id });
      done();
    } catch (error) {
      invalid = 'remove';
      problem = message(error, "Couldn't remove the column. Try again.");
    } finally {
      store.busy = '';
    }
  }
</script>

<div>
  <h1 id="screen-heading" tabindex="-1">{col ? 'Edit column' : 'Add column'}</h1>
  <p class="secondary">{store.table?.name}</p>
</div>
<form class="stack" onsubmit={save} novalidate>
  <Field
    id="column-name"
    label="Column name"
    placeholder="Country"
    bind:value={draft.name}
    error={invalid === 'column-name' ? problem : ''}
  />
  {#if col}<p>Type · {types[col.type]}</p>
  {:else}<Field
      id="type"
      label="Column type"
      bind:value={draft.type}
      options={typeOptions}
      error={invalid === 'type' ? problem : ''}
    />{/if}
  {#if draft.type === 'choice'}<Field
      id="choices"
      label="Choices"
      hint="One choice per line, up to 50."
      bind:value={draft.choices}
      kind="textarea"
      error={invalid === 'choices' ? problem : ''}
    />{/if}
  <div class="actions">
    <button
      type="submit"
      class="pana-button pana-button--primary"
      disabled={!!store.busy}
      aria-busy={store.busy === 'column'}
    >
      {store.busy === 'column' ? 'Saving…' : 'Save column'}
    </button>
  </div>
</form>
{#if col}
  <div class="danger">
    <button
      class="pana-button pana-button--destructive"
      disabled={!!store.busy}
      aria-busy={store.busy === 'remove'}
      onclick={remove}
    >
      Remove column
    </button>
    {#if invalid === 'remove' && problem}<p role="alert">{problem}</p>{/if}
  </div>
{/if}
