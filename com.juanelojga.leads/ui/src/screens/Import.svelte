<script lang="ts">
  import { SvelteSet } from 'svelte/reactivity';
  import { tick } from 'svelte';
  import Field from '../lib/Field.svelte';
  import { focus, pana } from '../lib/design';
  import { labelCount, message, type Leads } from '../lib/leads.svelte';
  import { maxImportBytes, selectFiles, type newDraft } from '../lib/drafts';
  import { isData } from '../lib/values';
  import type { Mapping } from '../lib/api';
  let {
    store,
    draft = $bindable(),
    ensureTable,
    done,
    fail,
  }: {
    store: Leads;
    draft: ReturnType<typeof newDraft>;
    ensureTable: () => Promise<number>;
    done: (id: number) => void;
    fail: (id: string, error: string) => void;
  } = $props();
  // svelte-ignore state_referenced_locally
  const origin = store.route;
  let problem = $state('');
  let invalid = $state('');
  function mappingError() {
    if (problem === 'Map a file column to Domain.')
      return (
        'map-' +
        Math.max(0, upload.preview?.headers.findIndex((h) => h.toLowerCase() === 'domain') ?? 0)
      );
    if (problem.includes('duplicates by')) return 'dedupe';
    const ids = new SvelteSet<number>();
    const names = new SvelteSet(upload.targets.map((c) => c.name.toLowerCase()));
    for (const [i, target] of upload.mapping.entries()) {
      if ('column_id' in target) {
        if (problem === 'Map each table column once.' && ids.has(target.column_id))
          return 'map-' + i;
        ids.add(target.column_id);
      } else if ('new' in target) {
        const name = target.new.name.trim().toLowerCase();
        if (
          (!name && problem === 'Enter a column name.') ||
          (Array.from(name).length > 200 && problem.startsWith('Use 200 characters')) ||
          (names.has(name) && problem.startsWith('This table already has a column')) ||
          (names.size >= 50 && problem.startsWith('A table can have up to 50 columns'))
        )
          return 'map-' + i;
        names.add(name);
      }
    }
    return '';
  }
  let sent = $state(0);
  const pasted = $derived(draft.method === 'Paste rows');
  const upload = $derived(pasted ? draft.paste : draft.csv);
  const reading = $derived(!pasted && draft.csv.reading);
  const fileError = $derived(draft.csv.error || problem);
  const field = $derived(pasted ? 'paste' : 'csv');
  const blocked = $derived(!!store.busy || reading);
  const preview = $derived(upload.preview);
  const domainId = $derived(upload.targets.find((c) => c.builtin === 'domain')?.id);
  const targets = $derived([
    { value: 'skip', label: 'Skip' },
    { value: 'new', label: 'New text column' },
    ...(draft.kind === 'people' || store.table?.kind === 'people'
      ? [{ value: 'email', label: 'New email column' }]
      : []),
    ...upload.targets.filter(isData).map((c) => ({ value: String(c.id), label: c.name })),
  ]);
  function shown(m: Mapping) {
    return 'skip' in m
      ? 'skip'
      : 'new' in m
        ? m.new.type === 'email'
          ? 'email'
          : 'new'
        : String(m.column_id);
  }
  function map(i: number, value: string) {
    invalid = '';
    problem = '';
    upload.mapping[i] =
      value === 'skip'
        ? { skip: true }
        : value === 'new' || value === 'email'
          ? {
              new: { name: upload.preview!.headers[i], type: value === 'email' ? 'email' : 'text' },
            }
          : { column_id: Number(value) };
  }
  function reset(text: string) {
    if (upload.text !== text) {
      upload.text = text;
      upload.preview = null;
      upload.importId = 0;
    }
    problem = '';
  }
  function files(node: HTMLElement) {
    const csv = draft.csv;
    // Restore the design system's removal controls without triggering another read.
    if (csv.files.length) window.PanaFileInput?.add(node, csv.files);
    const change = async (event: Event) => {
      const list = (event as CustomEvent<{ files: File[] }>).detail.files;
      const removed = list.length < csv.files.length;
      problem = '';
      invalid = '';
      void selectFiles(csv, list);
      if (removed) {
        await tick();
        if (!node.isConnected) return;
        const next = node.nextElementSibling?.querySelector<HTMLElement>(
          '.pana-file-input__remove',
        );
        if (next) next.focus();
        else focus('csv');
      }
    };
    node.addEventListener('pana-files', change);
    return { destroy: () => node.removeEventListener('pana-files', change) };
  }
  async function send() {
    if (blocked) return;
    if (!store.route.table && !draft.name.trim()) return fail('new-name', 'Enter a table name.');
    if (Array.from(draft.name).length > 200)
      return fail('new-name', 'Use 200 characters or fewer for the table name.');
    if (!upload.text.trim()) {
      problem = problem || 'This file is empty.';
      focus(field);
      return;
    }
    if (new TextEncoder().encode(upload.text).length > maxImportBytes) {
      problem = 'This file is too large to import.';
      focus(field);
      return;
    }
    store.busy = 'upload';
    sent = 0;
    problem = '';
    try {
      const table_id = await ensureTable();
      const { columns } = await store.api.getTable({ id: table_id });
      upload.targets = columns;
      if (!upload.importId)
        upload.importId = (await store.api.importStarted({ table_id })).import_id;
      const import_id = upload.importId;
      const text = upload.text;
      // Stay under the per-field cap even when every UTF-16 unit becomes a JSON escape.
      for (let start = 0, position = 0; start < text.length; position++) {
        let end = Math.min(start + 20000, text.length);
        if (end < text.length && /[\uD800-\uDBFF]/.test(text[end - 1])) end--;
        await store.api.importChunkAdded({ import_id, position, text: text.slice(start, end) });
        start = end;
        sent = Math.round((start * 100) / text.length);
      }
      const next = await store.api.importPreview({ import_id });
      if (JSON.stringify(next.headers) !== upload.sent) {
        upload.dedupe = '';
        upload.mapping = next.suggested;
        upload.sent = JSON.stringify(next.headers);
      }
      upload.preview = next;
    } catch (err) {
      problem = message(err, 'Could not send this file. Try again.');
      if (problem.includes('no longer exists')) upload.importId = 0;
    } finally {
      store.busy = '';
      await tick();
      if (store.route === origin) focus(problem ? field : 'preview-heading');
    }
  }
  async function finish() {
    if (blocked || !upload.preview) return;
    store.busy = 'import';
    problem = '';
    try {
      draft.result = await store.api.importFinished({
        import_id: upload.importId,
        mapping: JSON.stringify(upload.mapping),
        dedupe_by: upload.dedupe,
      });
      const tableId = draft.tableId || origin.table!;
      if (store.drafts.create[tableId] === draft) delete store.drafts.create[tableId];
      if (store.route !== origin) void store.refresh();
      upload.text = '';
      upload.preview = null;
      upload.mapping = [];
      draft.csv.files = [];
      draft.csv.reading = false;
    } catch (err) {
      problem = message(err, 'Couldn’t import. Retry the same mapping.');
      invalid = mappingError();
      if (problem.includes('no longer exists')) {
        upload.importId = 0;
        upload.preview = null;
        problem += ' Check the table for imported rows first.';
      }
    } finally {
      store.busy = '';
      await tick();
      if (store.route === origin)
        focus(problem ? (!upload.preview ? field : invalid || 'import-error') : 'import-result');
    }
  }
</script>

{#if draft.result}
  <div class="stack" role="status">
    <h2 tabindex="-1" id="import-result">Imported {labelCount(draft.result.imported)}</h2>
    {#each draft.result.skipped as skip (skip.reason)}<p>{skip.reason} · {skip.count}</p>{/each}
    <p>{labelCount(draft.result.dropped_values, 'invalid value')} left empty</p>
    <div class="actions">
      <button
        class="pana-button pana-button--primary"
        type="button"
        onclick={() => done(store.route.table || draft.tableId)}
      >
        View table
      </button>
    </div>
  </div>
{:else}
  {#if pasted}
    <Field
      id="paste"
      label="Rows with headings"
      hint="Use commas, semicolons or tabs. Up to 5 MiB."
      kind="textarea"
      value={upload.text}
      onchange={reset}
      disabled={blocked}
      error={!preview ? problem : ''}
    />
  {:else}
    <div class="pana-field">
      <label for="csv" class="pana-field__label">CSV file · up to 5 MiB</label>
      <label
        class="pana-file-input pana-file-input--dropzone"
        data-pana-file-input
        use:files
        inert={!!store.busy}
      >
        <span>
          {draft.csv.files.length === 1
            ? draft.csv.files[0].name
            : 'Drop a file here or choose a CSV'}
        </span>
        <input
          class="pana-file-input__native"
          type="file"
          accept=".csv,.tsv,.txt,text/csv"
          id="csv"
          aria-invalid={!!fileError && !preview}
          aria-describedby={fileError && !preview ? 'import-error' : undefined}
          disabled={blocked}
        />
      </label>
      <ul class="pana-file-input__files" inert={!!store.busy}></ul>
      {#if fileError && !preview}<p
          class="pana-field__status pana-field__status--error"
          role="alert"
          id="import-error"
        >
          {fileError}
        </p>{/if}
    </div>
  {/if}
  {#if preview}
    <h2 id="preview-heading" tabindex="-1">Preview · {labelCount(preview.rows)}</h2>
    <div class="pana-table-scroll" aria-label="First five rows" role="region">
      <table
        aria-label="First five rows"
        class="pana-table"
        data-pana-table
        use:pana={['PanaTable']}
      >
        <thead>
          <tr>
            {#each preview.headers as header, i (i)}<th
                scope="col"
                data-key={i}
                data-width="1fr"
                data-min-width="154"
              >
                {header || 'Unnamed'}
              </th>{/each}
          </tr>
        </thead>
        <tbody>
          {#each preview.sample as row, i (i)}<tr>
              {#each row as value, j (j)}<td>{value}</td>{/each}
            </tr>{/each}
        </tbody>
      </table>
    </div>
    <div class="fields">
      {#each preview.headers as header, i (i)}
        {@const mapping = upload.mapping[i]}
        <Field
          id="map-{i}"
          label="Map {header || 'column ' + (i + 1)}"
          options={targets}
          hint={'column_id' in mapping && mapping.column_id === domainId
            ? 'Only the hostname is saved. Duplicate domains are skipped. To keep full URLs, map a copy to a text or Link column.'
            : ''}
          error={invalid === 'map-' + i ? problem : ''}
          value={shown(mapping)}
          onchange={(v) => map(i, v)}
          disabled={blocked}
        />
      {/each}
    </div>
    <Field
      id="dedupe"
      label="Remove duplicates by"
      options={[
        { value: '', label: 'None' },
        ...preview.headers.map((label) => ({ value: label, label })),
      ]}
      bind:value={upload.dedupe}
      error={invalid === 'dedupe' ? problem : ''}
      disabled={blocked}
    />
    {#if problem && !invalid}<p role="alert" tabindex="-1" id="import-error">{problem}</p>{/if}
    <div class="actions">
      <button
        class="pana-button pana-button--primary"
        type="button"
        aria-busy={blocked}
        disabled={blocked}
        onclick={finish}
      >
        {blocked ? 'Importing…' : 'Import ' + labelCount(preview.rows)}
      </button>
    </div>
  {:else}
    <div class="actions">
      <button
        class="pana-button pana-button--primary"
        type="button"
        aria-busy={blocked}
        disabled={blocked}
        onclick={send}
      >
        {reading
          ? 'Reading…'
          : blocked
            ? 'Sending ' + sent + '%'
            : store.route.table || draft.tableId
              ? 'Preview rows'
              : 'Create table and preview'}
      </button>
    </div>
  {/if}
{/if}
