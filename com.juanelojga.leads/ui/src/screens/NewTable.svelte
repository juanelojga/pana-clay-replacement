<script lang="ts">
  import TryTreg from '../lib/TryTreg.svelte';
  import { sharingNotice, costChanged, priceText, runFor } from '../lib/run';
  import { HandlerError, type Pricing } from '../lib/api';
  import Import from './Import.svelte';
  import { tick } from 'svelte';
  import { message, type Leads } from '../lib/leads.svelte';
  import { newDraft, type Method } from '../lib/drafts';
  import Field from '../lib/Field.svelte';
  import { focus } from '../lib/design';
  let { store }: { store: Leads } = $props();
  // svelte-ignore state_referenced_locally
  const origin = store.route;
  // svelte-ignore state_referenced_locally
  const existing = store.route.table ?? 0;
  // svelte-ignore state_referenced_locally
  store.drafts.create[existing] ??= newDraft();
  // Read back the reactive draft so Back and the form share the same edits.
  // svelte-ignore state_referenced_locally
  const initial = store.drafts.create[existing];
  const methods: Method[] = existing
    ? ['Import CSV', 'Paste rows']
    : ['Find companies', 'Import CSV', 'Paste rows', 'Start empty'];
  if (existing && !methods.includes(initial.method)) initial.method = 'Import CSV';
  let draft = $state(initial);
  let problem = $state('');
  let invalid = $state('');
  const finding = $derived(draft.method === 'Find companies');
  function quote(status: Pricing | null, count: number) {
    if (!status?.connected || status.problem === 'token' || !status.limits) return null;
    const unit = status.limits.max_per_lookup;
    return {
      max_cost: (Math.round(unit * 1e6) * count) / 1e6,
      max_per_lookup: unit,
      calls: { lookups: count, checks: 0 },
      budget_left: status.left,
      mock: status.mock,
    };
  }
  const estimate = $derived(quote(store.pricing, Number(draft.maximum)));
  function missingPrice() {
    const connected = store.pricing?.connected && store.pricing.problem !== 'token';
    if (store.owner)
      return connected
        ? 'Set all four spending limits on the treg screen before starting a paid run.'
        : 'Connect treg before using it to fill gaps.';
    return connected
      ? 'Ask the owner to set the treg spending limits, or turn this off for a free search.'
      : 'Ask the owner to connect treg, or turn this off for a free search.';
  }
  const importing = $derived(draft.method === 'Import CSV' || draft.method === 'Paste rows');
  const kinds = [
    { value: 'companies', label: 'Companies' },
    { value: 'people', label: 'People' },
  ];
  async function ensureTable() {
    if (existing) return existing;
    if (!draft.tableId) {
      const table = await store.api.tableCreated({
        name: draft.name,
        kind: finding ? 'companies' : draft.kind,
      });
      draft.tableId = table.id;
      if (importing) {
        // A preview now belongs to this table, even after Back.
        store.drafts.create[table.id] = draft;
        if (store.drafts.create[0] === draft) delete store.drafts.create[0];
        if (store.route === origin) store.attachImport(table.id);
      }
    }
    return draft.tableId;
  }
  function done(id: number) {
    if (store.drafts.create[existing] === draft) delete store.drafts.create[existing];
    if (store.drafts.create[id] === draft) delete store.drafts.create[id];
    if (store.route !== origin) {
      void store.refresh();
      return;
    }
    if (existing) store.back({ screen: 'table', table: id });
    else void store.open({ screen: 'table', table: id }, true);
  }
  function fail(field: string, text: string) {
    invalid = field;
    problem = text;
    void tick().then(() => {
      if (store.route === origin) focus(field);
    });
  }
  const uncertain = 'Could not check whether the search started. Check its status before retrying.';
  async function checkSearch() {
    draft.checkRun = true;
    try {
      const { items } = await store.api.listRuns({ table_id: draft.tableId });
      // A rejected request never started. Another search can come from chat.
      const match = items.some(
        (run) =>
          run.id > draft.previousRun &&
          run.kind === 'company_search' &&
          run.description === draft.description.trim() &&
          run.total === Number(draft.maximum),
      );
      if (!draft.startError && match) {
        done(draft.tableId);
        return true;
      }
      draft.previousRun = Math.max(draft.previousRun, ...items.map((run) => run.id));
      draft.checkRun = false;
      if (
        draft.startError ||
        items.some((run) => run.state === 'running' || run.state === 'paused')
      ) {
        fail(
          'description',
          draft.startError ||
            'This table already has a run in progress. Stop it or wait for it to finish.',
        );
        return true;
      }
      return false;
    } catch (error) {
      if (error instanceof HandlerError && error.message === 'That table no longer exists.') {
        draft.tableId = 0;
        draft.checkRun = false;
        fail('new-name', error.message);
      } else problem = uncertain;
      return true;
    }
  }
  async function recheck() {
    if (store.busy) return;
    store.busy = 'check';
    try {
      if (!(await checkSearch()))
        fail('description', 'No search started. Review the description and try again.');
    } finally {
      store.busy = '';
    }
  }
  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (store.busy || importing || draft.checkRun) return;
    problem = '';
    invalid = '';
    const name = draft.name.trim(),
      description = draft.description.trim(),
      maximum = Number(draft.maximum);
    if (!existing && !name) return fail('new-name', 'Enter a table name.');
    if (Array.from(name).length > 200)
      return fail('new-name', 'Use 200 characters or fewer for the table name.');
    if (finding) {
      if (!description) return fail('description', 'Describe the companies to find.');
      if (Array.from(description).length > 1000)
        return fail('description', 'Use 1,000 characters or fewer for the description.');
      if (!Number.isInteger(maximum) || maximum < 1 || maximum > 100)
        return fail('maximum', 'Ask for 1 to 100 companies per run.');
    }
    let changed = '';
    while (store.route === origin) {
      const paid = finding && draft.tryTreg;
      const cost = paid ? (estimate?.max_cost ?? 0) : 0;
      if (paid && !estimate) return fail('try-treg', missingPrice());
      const details =
        paid && estimate
          ? priceText(estimate) + sharingNotice('company_search', true, estimate.mock)
          : 'No treg cost.';
      if (
        finding &&
        !(await store.confirm(
          'Find companies for “' + name + '”?',
          changed +
            description +
            ' · Up to ' +
            maximum +
            ' companies. Pana uses your research allowance. ' +
            details,
          paid ? runFor(cost) : 'Find ' + maximum + ' ' + (maximum === 1 ? 'company' : 'companies'),
          false,
        ))
      )
        return;
      if (store.route !== origin || store.busy) return;
      store.busy = 'create';
      try {
        const id = await ensureTable();
        if (finding)
          await store.api.companySearchStarted(
            {
              table_id: id,
              description,
              max_rows: maximum,
              try_treg: paid,
              expected_cost: cost,
            },
            store.me?.role,
          );
        done(id);
        return;
      } catch (err) {
        if (paid && err instanceof HandlerError && err.message === costChanged) {
          await store.refresh();
          if (store.problem) return;
          changed = 'The cost changed. ';
          continue;
        }
        if (finding && draft.tableId) {
          draft.startError = err instanceof HandlerError ? err.message : '';
          if (await checkSearch()) return;
        }
        fail(
          draft.tableId ? 'description' : 'new-name',
          message(err, "Couldn't save. Check your connection and try again."),
        );
      } finally {
        store.busy = '';
        await tick();
      }
      return;
    }
  }
</script>

<h1 id="screen-heading" tabindex="-1">
  {existing ? 'Import into ' + store.table?.name : 'New table'}
</h1>
<form class="stack" onsubmit={submit} novalidate>
  <div class="pana-field" role="radiogroup" aria-labelledby="method-label">
    <div class="pana-field__labels">
      <span id="method-label" class="pana-field__label">How would you like to start?</span>
    </div>
    <div class="pana-radio-list">
      {#each methods as method (method)}
        <label class="pana-radio-list__item">
          <input
            class="pana-radio"
            type="radio"
            name="method"
            value={method}
            bind:group={draft.method}
            disabled={!!store.busy || !!draft.result || (!!draft.tableId && !existing)}
            onchange={() => {
              problem = '';
              invalid = '';
            }}
          />
          <span class="pana-radio-list__content">
            <span class="pana-radio-list__label">{method}</span>
          </span>
        </label>
      {/each}
    </div>
  </div>
  {#if !existing}
    <Field
      id="new-name"
      label="Table name"
      placeholder="Hospital software"
      bind:value={draft.name}
      disabled={!!draft.tableId || !!store.busy}
      error={invalid === 'new-name' ? problem : ''}
    />
    {#if !finding}<Field
        id="kind"
        label="Table type"
        bind:value={draft.kind}
        options={kinds}
        disabled={!!draft.tableId || !!store.busy}
      />{/if}
  {/if}
  {#if finding}
    <Field
      id="description"
      label="Companies to find"
      kind="textarea"
      placeholder="Hospital software companies in Texas and Mexico"
      bind:value={draft.description}
      disabled={!!store.busy || draft.checkRun}
      error={invalid === 'description' ? problem : ''}
    />
    <Field
      id="maximum"
      label="Maximum companies"
      hint="1 to 100 per run. Try 5 first."
      kind="number"
      bind:value={draft.maximum}
      disabled={!!store.busy || draft.checkRun}
      error={invalid === 'maximum' ? problem : ''}
    />
    <TryTreg
      status={store.pricing}
      owner={store.owner}
      bind:checked={draft.tryTreg}
      disabled={!!store.busy || draft.checkRun}
      error={draft.tryTreg && !estimate && invalid === 'try-treg' ? problem : ''}
    />
    {#if draft.tryTreg && estimate && Number.isInteger(Number(draft.maximum)) && Number(draft.maximum) > 0 && Number(draft.maximum) <= 100}
      <p class="secondary">{priceText(estimate)}</p>
    {/if}
  {/if}
  {#if importing}
    {#key draft.method}
      <Import {store} bind:draft {ensureTable} {done} {fail} />
    {/key}
  {:else}
    {#if draft.tableId && !draft.checkRun}
      <p class="secondary">The table already exists. You can retry here or start another table.</p>
      <button
        type="button"
        class="pana-button pana-button--secondary"
        disabled={!!store.busy}
        onclick={() => {
          draft.tableId = 0;
          draft.checkRun = false;
          invalid = '';
          problem = '';
        }}
      >
        Use a new table
      </button>
    {/if}
    {#if draft.checkRun}
      <p role="alert">{problem || uncertain}</p>
      <button
        type="button"
        class="pana-button pana-button--secondary"
        disabled={!!store.busy}
        aria-busy={store.busy === 'check'}
        onclick={recheck}
      >
        {store.busy === 'check' ? 'Checking…' : 'Check search status'}
      </button>
    {:else}
      <div class="actions">
        <button
          type="submit"
          class="pana-button pana-button--primary"
          disabled={!!store.busy}
          aria-busy={!!store.busy}
        >
          {store.busy ? 'Saving…' : finding ? 'Find companies' : 'Create table'}
        </button>
      </div>
    {/if}
  {/if}
</form>
