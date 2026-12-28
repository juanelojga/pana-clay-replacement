<script lang="ts">
  import { tick } from 'svelte';
  import Field from '../lib/Field.svelte';
  import { focus } from '../lib/design';
  import { fieldOptions, hint, kind, isData } from '../lib/values';
  import { message, type Leads } from '../lib/leads.svelte';
  let { store }: { store: Leads } = $props();
  // svelte-ignore state_referenced_locally
  const origin = store.route;
  // svelte-ignore state_referenced_locally
  const id = store.route.table!;
  // svelte-ignore state_referenced_locally
  store.drafts.rows[id] ??= {};
  // svelte-ignore state_referenced_locally
  const values = store.drafts.rows[id];
  const columns = $derived(store.columns.filter(isData));
  let problem = $state('');
  let invalid = $state(0);
  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (store.busy) return;
    store.busy = 'add';
    problem = '';
    invalid = 0;
    try {
      const entries = columns.map((c) => [
        c.id,
        values[c.id] ?? (c.type === 'checkbox' ? 'false' : ''),
      ]);
      await store.api.rowAdded({
        table_id: id,
        values: JSON.stringify(Object.fromEntries(entries)),
      });
      delete store.drafts.rows[id];
      if (store.route === origin) store.back({ screen: 'table', table: id });
      else void store.refresh();
    } catch (error) {
      problem = message(error, "Couldn't add the row. Check your connection and try again.");
      const field = columns.find((c) => problem.startsWith(c.name + ': '));
      if (field) {
        invalid = field.id;
        problem = problem.slice(field.name.length + 2);
      }
    } finally {
      store.busy = '';
      await tick();
      if (store.route === origin && problem) focus('value-' + invalid);
    }
  }
</script>

<div>
  <h1 id="screen-heading" tabindex="-1">Add row</h1>
  <p class="secondary">{store.table?.name}</p>
</div>
<form class="stack" onsubmit={save} novalidate>
  {#each columns as col (col.id)}
    <Field
      id="value-{col.id}"
      label={col.name}
      kind={kind(col)}
      options={fieldOptions(col)}
      hint={hint(col)}
      bind:value={values[col.id]}
      error={invalid === col.id ? problem : ''}
      disabled={!!store.busy}
    />
  {/each}
  {#if problem && !invalid}<p id="value-0" tabindex="-1" role="alert">{problem}</p>{/if}
  <div class="actions">
    <button
      type="submit"
      class="pana-button pana-button--primary"
      disabled={!!store.busy}
      aria-busy={!!store.busy}
    >
      {store.busy ? 'Saving…' : 'Save row'}
    </button>
  </div>
</form>
