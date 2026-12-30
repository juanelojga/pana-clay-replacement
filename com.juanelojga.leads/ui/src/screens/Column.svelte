<script lang="ts">
  import { tick } from 'svelte';
  import Formula from '../lib/Formula.svelte';
  import TryTreg from '../lib/TryTreg.svelte';
  import NumberField from '../lib/NumberField.svelte';
  import Choices from '../lib/Choices.svelte';
  import Progress from './Progress.svelte';
  import Evidence from '../lib/Evidence.svelte';
  import { launch } from '../lib/run';
  import { HandlerError, type RunInput } from '../lib/api';
  import Field from '../lib/Field.svelte';
  import { focus } from '../lib/design';
  import { message, type Leads } from '../lib/leads.svelte';
  import {
    conditions,
    operators,
    typeOptions,
    types,
    isResearch,
    fieldOptions,
  } from '../lib/values';
  import {
    acknowledgeColumn,
    chatValue,
    columnDraft,
    columnFields,
    columnKey,
    resolveColumn,
  } from '../lib/drafts';
  let { store }: { store: Leads } = $props();
  // svelte-ignore state_referenced_locally
  const origin = store.route;
  // svelte-ignore state_referenced_locally
  const id = store.route.table!;
  const col = $derived(store.columns.find((c) => c.id === origin.column));
  let key = $state(columnKey(id, origin.column));
  // svelte-ignore state_referenced_locally
  store.drafts.columns[key] ??= columnDraft(col);
  // svelte-ignore state_referenced_locally
  const draft = store.drafts.columns[key];
  const people = $derived(store.table?.kind === 'people');
  const typesForTable = $derived(
    typeOptions.filter(({ value }) => {
      if (value === 'work_email' || value === 'message_draft')
        return people && !store.columns.some((c) => c.type === value);
      if (['fit_score', 'find_people'].includes(value)) return !people;
      return true;
    }),
  );
  const research = $derived(isResearch(draft.type));
  const sources = $derived(
    store.columns.filter(
      (c) => c.id !== origin.column && (!c.draft || c.id === Number(draft.condition)),
    ),
  );
  const source = $derived(sources.find((c) => String(c.id) === draft.condition));
  const answers = [
    { value: 'text', label: 'Text' },
    { value: 'number', label: 'Number' },
    { value: 'yes_no', label: 'Yes or no' },
    { value: 'choice', label: 'One of a list' },
  ];
  let problem = $state('');
  let invalid = $state('');
  const errorAt = (field: string) => (invalid === field ? problem : '');
  const test = $derived(store.testRun);
  const testing = $derived(test?.state === 'running');
  const locked = $derived(!!store.busy);
  const nameId = $derived(store.columns.find((c) => c.builtin === 'name')?.id);
  const conflict = $derived(draft.conflicts.length > 0);
  async function resolve(useChat: boolean) {
    resolveColumn(draft, useChat);
    problem = '';
    await tick();
    focus('column-name');
  }
  function done() {
    delete store.drafts.columns[key];
    if (store.route === origin) store.back({ screen: 'table', table: id });
    else void store.refresh();
  }
  function fieldFor(error: string) {
    if (
      draft.type === 'formula' &&
      !error.includes('column name') &&
      !error.includes('column with that name')
    )
      return 'formula';
    if (error.includes('message should') || error.includes('instructions')) return 'instructions';
    if (error.includes('words')) return 'max-words';
    if (error.includes('job title')) return 'titles';
    if (error.includes('people per company')) return 'max-people';
    if (error.includes('Connect treg')) return 'try-treg';
    if (error.includes('question')) return 'question';
    if (error.includes('kind of answer')) return 'answer';
    if (error.includes('choice') || error.includes('5,000')) return 'choices';
    if (error.includes('ideal customer')) return 'ideal';
    if (error.includes('Only run if')) return 'only';
    if (error.includes('type') || error.includes('Fit score works')) return 'type';
    return 'column-name';
  }
  async function persist() {
    const payload = columnFields(draft);
    if (origin.column) {
      if (!col) throw new HandlerError('That column no longer exists.');
      if (JSON.stringify(columnFields(columnDraft(col))) !== JSON.stringify(payload)) {
        const { name, settings, only_run_if } = col;
        await store.api.columnChanged({
          ...payload,
          id: origin.column,
          settings: JSON.stringify({
            ...JSON.parse(payload.settings),
            _if_current: { name, settings, only_run_if },
          }),
        });
        acknowledgeColumn(draft);
      }
      return origin.column;
    }
    const created = await store.api.columnAdded({ ...payload, table_id: id, type: draft.type });
    if (created.draft) {
      acknowledgeColumn(draft);
      delete store.drafts.columns[key];
      key = columnKey(id, created.id);
      store.drafts.columns[key] = draft;
      if (store.route === origin) store.attachColumn(created.id);
    }
    return created.id;
  }
  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (store.busy || conflict) return;
    store.busy = 'column';
    problem = '';
    try {
      const column = await persist();
      if (research && (!col || col.draft)) await store.api.columnSaved({ id: column });
      done();
    } catch (error) {
      problem = message(error, "Couldn't save the column. Check your connection and try again.");
      invalid = fieldFor(problem);
      // The edit may have committed even if publishing the draft then failed.
      if (origin.column) await store.refresh();
    } finally {
      store.busy = '';
      await tick();
      if (store.route === origin && problem) focus(invalid);
    }
  }
  async function testColumn() {
    if (locked || conflict || store.running || store.decision || store.problem) return;
    problem = '';
    store.busy = 'test';
    let preparing = true;
    try {
      const column_id = await persist();
      preparing = false;
      await store.refresh();
      if (store.route !== origin || store.problem || store.running || conflict) return;
      const input: RunInput = { column_id, scope: 'test', row_ids: '[]', redo: draft.redo };
      const preview = await store.api.runPreview(input);
      if (store.route !== origin) return;
      store.busy = '';
      await tick();
      if (store.route !== origin) return;
      if ((await launch(store, input, preview)) && store.route === origin) {
        draft.redo = false;
        await tick();
        focus('test-answers');
      }
    } catch (error) {
      problem = message(
        error,
        preparing
          ? "Couldn't save the draft. Try again."
          : "Couldn't preview the run. No run started. Try the test again.",
      );
      invalid = preparing ? fieldFor(problem) : 'test';
      if (preparing && origin.column) await store.refresh();
    } finally {
      store.busy = '';
      await tick();
      if (store.route === origin && problem) focus(invalid);
    }
  }
  async function remove() {
    if (!col || store.busy) return;
    const { name, id } = col;
    const tableName = store.table?.name;
    const affected =
      col.type === 'message_draft'
        ? 'a message'
        : col.type === 'work_email'
          ? 'a work email result'
          : '';
    const decisions = affected
      ? ' People with ' + affected + ' return to Pending and leave the approved export.'
      : '';
    if (
      !(await store.confirm(
        'Remove “' + name + '”?',
        'This removes the column and all its values from “' + tableName + '”.' + decisions,
        'Remove column',
      ))
    )
      return;
    store.busy = 'remove';
    problem = '';
    try {
      const latest = await store.api.getTable({ id: origin.table! });
      if (store.route !== origin) return;
      if (
        latest.table.name !== tableName ||
        !latest.columns.some((c) => c.id === id && c.name === name)
      ) {
        await store.refresh();
        invalid = 'remove';
        problem = 'The table or column changed. Review the column before removing it.';
        return;
      }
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
{#snippet saveButton()}
  <button
    type="submit"
    class="pana-button pana-button--primary"
    disabled={locked || conflict}
    aria-busy={store.busy === 'column'}
  >
    {store.busy === 'column' ? 'Saving…' : research ? 'Save' : 'Save column'}
  </button>
{/snippet}
<form class="stack" onsubmit={save} novalidate>
  {#if conflict}
    <div class="stack">
      <div role="alert">
        <p>This column changed in chat. Choose which edits to keep before continuing.</p>
        {#each draft.conflicts as group (group)}
          <p>{group} in chat · {chatValue(draft, group, store.columns)}</p>
        {/each}
      </div>
      <div class="actions">
        <button
          type="button"
          class="pana-button pana-button--secondary"
          onclick={() => resolve(false)}
        >
          Keep my edits
        </button>
        <button
          type="button"
          class="pana-button pana-button--secondary"
          onclick={() => resolve(true)}
        >
          Use chat changes
        </button>
      </div>
    </div>
  {/if}
  <Field
    id="column-name"
    label="Column name"
    placeholder="Country"
    disabled={locked}
    bind:value={draft.name}
    error={errorAt('column-name')}
  />
  {#if origin.column}<p>Type · {types[draft.type]}{col?.draft ? ' · Draft' : ''}</p>
  {:else}
    <Field
      id="type"
      label="Column type"
      bind:value={draft.type}
      options={typesForTable}
      disabled={locked}
      error={errorAt('type')}
      onchange={() => {
        problem = '';
        if (draft.type !== 'message_draft' && draft.condition === 'approved') draft.condition = '';
      }}
    />
  {/if}
  {#if draft.type === 'formula'}
    <Formula
      {store}
      bind:value={draft.formula}
      error={errorAt('formula')}
      disabled={locked}
      onchange={() => (problem = '')}
    />
  {:else if draft.type === 'message_draft'}
    <Field
      id="instructions"
      label="Instructions"
      kind="textarea"
      bind:value={draft.instructions}
      disabled={locked}
      error={errorAt('instructions')}
      hint="Include the language and purpose in up to 2,000 characters. Pana uses only sourced facts about each person and company."
    />
    <NumberField
      id="max-words"
      label="Maximum words"
      min={20}
      max={300}
      value={draft.maxWords}
      onchange={(v) => (draft.maxWords = v)}
      disabled={locked}
      error={errorAt('max-words')}
    />
    <p class="secondary">
      Choose 20 to 300 words. Changing a message returns the person to Pending. Pana Leads cannot
      send messages.
    </p>
  {:else if draft.type === 'ai'}
    <Field
      id="question"
      label="Question"
      kind="textarea"
      bind:value={draft.question}
      hint={'Refer to a column by name, like {Name} or {Domain}.'}
      disabled={locked}
      error={errorAt('question')}
    />
    <Field
      id="answer"
      label="Kind of answer"
      options={answers}
      bind:value={draft.answer}
      disabled={locked}
      error={errorAt('answer')}
      onchange={() => (problem = '')}
    />
    {#if draft.answer === 'choice'}
      <Choices
        bind:choices={draft.choices}
        bind:typed={draft.typed}
        error={errorAt('choices')}
        disabled={locked}
      />
    {/if}
  {:else if draft.type === 'fit_score'}
    <Field
      id="ideal"
      label="Ideal customer"
      kind="textarea"
      bind:value={draft.ideal}
      hint="Pana gives each company a Fit, Maybe or No fit score with a reason."
      disabled={locked}
      error={errorAt('ideal')}
    />
  {:else if draft.type === 'find_people'}
    <Choices
      titles
      bind:choices={draft.titles}
      bind:typed={draft.nextTitle}
      error={errorAt('titles')}
      disabled={locked}
    />
    <NumberField
      id="max-people"
      label="People per company"
      value={draft.maximum}
      onchange={(v) => (draft.maximum = v)}
      error={errorAt('max-people')}
      disabled={locked}
    />
    <p class="secondary">
      Choose 1 to 10. People from tests and runs go into the same linked people table.
    </p>
  {:else if draft.type === 'work_email'}
    <p class="secondary">
      {store.pricing?.connected
        ? 'treg checks up to three candidates per person. Checks can cost money.'
        : 'treg is not connected, so emails will stay Probable.'}
    </p>
  {:else if draft.type === 'choice'}
    <Field
      id="choices"
      label="Choices"
      hint="One choice per line, up to 50."
      bind:value={draft.choices}
      kind="textarea"
      disabled={locked}
      error={errorAt('choices')}
    />
  {/if}
  {#if draft.type === 'work_email' || draft.type === 'find_people'}
    <TryTreg
      status={store.pricing}
      owner={store.table?.role === 'owner'}
      bind:checked={draft.tryTreg}
      disabled={locked}
      error={errorAt('try-treg')}
    />
  {/if}
  {#if research}
    <Field
      id="only"
      label="Only run if"
      bind:value={draft.condition}
      disabled={locked}
      options={[
        { label: 'No condition', value: '' },
        ...(draft.type === 'message_draft'
          ? [{ label: 'Approval is Approved', value: 'approved' }]
          : []),
        ...sources.map((c) => ({ value: String(c.id), label: c.name })),
      ]}
      error={errorAt('only')}
      onchange={() => {
        draft.value = '';
        problem = '';
      }}
    />
    {#if draft.condition && draft.condition !== 'approved'}
      <div class="fields">
        <Field
          id="condition"
          label="Condition"
          options={operators(conditions)}
          bind:value={draft.op}
          disabled={locked}
        />
        {#if !draft.op.endsWith('empty')}
          <Field
            id="condition-value"
            label="Value"
            options={source && draft.op.startsWith('is') ? fieldOptions(source) : undefined}
            bind:value={draft.value}
            disabled={locked}
          />
        {/if}
      </div>
    {/if}
  {/if}
  {#if research && (!col || col.draft)}
    {#if test}
      <div class="pana-checkbox-input">
        <label class="pana-checkbox-input__row">
          <input
            type="checkbox"
            class="pana-checkbox"
            bind:checked={draft.redo}
            disabled={locked || !!store.running}
          />
          <span class="pana-checkbox-input__labels">
            <span class="pana-checkbox-input__label">Redo previous answers</span>
          </span>
        </label>
      </div>
    {/if}
    <div class="heading">
      <button
        id="test"
        type="button"
        class="pana-button pana-button--secondary"
        onclick={testColumn}
        disabled={locked || conflict || !!store.running || !!store.problem}
        aria-busy={store.busy === 'test' || store.busy === 'run'}
      >
        {testing && test
          ? 'Testing · ' + (test.done + test.failed) + ' of ' + test.total
          : store.busy === 'test'
            ? 'Checking rows…'
            : store.busy === 'run'
              ? 'Starting…'
              : 'Test on 5 rows'}
      </button>
      {#if !test}{@render saveButton()}{/if}
      {#if store.running && !testing}<p class="secondary">
          Wait for this table’s run to finish or stop it first.
        </p>{/if}
      {#if errorAt('test')}<p role="alert">{problem}</p>{/if}
    </div>
  {/if}
  {#if col && test}
    <h2 tabindex="-1" id="test-answers">Test answers</h2>
    <Progress {store} run={test} />
    <ul class="pana-list pana-list--divided pana-list--wrap" role="list" aria-label="Test answers">
      {#each store.testRows as row (row.id)}
        {@const cell = row.cells[col.id]}
        <li class="pana-list__item">
          <div class="pana-list__content">
            <span class="pana-list__description">
              {(nameId && row.cells[nameId]?.value) || 'Row ' + row.id}
            </span>
            {#if cell}<Evidence {cell} type={col.type} />{:else}<span class="pana-list__title">
                Empty
              </span>{/if}
          </div>
        </li>
      {/each}
    </ul>
  {/if}
  {#if test || !research || (col && !col.draft)}<div class="actions">
      {@render saveButton()}
    </div>{/if}
</form>
{#if col}
  <div class="danger">
    <button
      type="button"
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
