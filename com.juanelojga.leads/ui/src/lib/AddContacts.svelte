<script lang="ts">
  import { tick } from 'svelte';
  import { focus } from './design';
  import { message, type Leads } from './leads.svelte';
  import { newDraft, selectFiles } from './drafts';
  import Field from './Field.svelte';

  let {
    store,
    feedback = $bindable(),
  }: {
    store: Leads;
    feedback: string;
  } = $props();
  const draft = $derived(store.contactDraft);
  const file = $derived(draft.file);
  const entries = $derived(
    [draft.text, file.text]
      .join('\n')
      .split(/\r\n?|\n/)
      .map((t) => t.trim())
      .filter(Boolean),
  );
  const pending = $derived(file.reading || !!store.busy);
  let problem = $state('');
  let invalid = $state('');
  function files(node: HTMLElement) {
    if (file.files.length) window.PanaFileInput?.add(node, file.files);
    const change = async (e: Event) => {
      const list = (e as CustomEvent<{ files: File[] }>).detail.files;
      const removed = list.length < file.files.length;
      problem = invalid = '';
      await selectFiles(file, list);
      if (node.isConnected && (removed || file.error)) focus('entries-file');
    };
    node.addEventListener('pana-files', change);
    return { destroy: () => node.removeEventListener('pana-files', change) };
  }
  async function fail(field: string, why: string) {
    invalid = field;
    problem = why;
    await tick();
    focus(field);
  }
  async function close(text = '', reason = '') {
    store.contactDraft = { open: false, text, reason, file: newDraft().csv };
    await tick();
    if (store.route.screen === 'contacts') focus('add-entries');
  }
  async function add(event: SubmitEvent) {
    event.preventDefault();
    if (pending || store.decision) return;
    const route = store.route;
    const field = file.files.length ? 'entries-file' : 'entries-text';
    if (file.error) return fail('entries-file', file.error);
    if (!entries.length) return fail(field, 'Add at least one email or domain.');
    if (entries.length > 1000) return fail(field, 'Add up to 1,000 entries at a time.');
    if (Array.from(draft.reason.trim()).length > 200)
      return fail('entries-reason', 'Use 200 characters or fewer for the reason.');
    const payload = { entries: JSON.stringify(entries), reason: draft.reason };
    // Pana passes a JSON string in one environment variable. Include escaping overhead.
    const encoded = JSON.stringify(payload.entries).replace(/[\u0080-\uffff]/g, 'xxxxxx');
    if (encoded.length > 120 * 1024)
      return fail(
        field,
        'These entries are too long for one import. Split the list and try again.',
      );
    problem = invalid = '';
    const title = entries.length === 1 ? entries[0] : entries.length.toLocaleString() + ' entries';
    if (
      !(await store.confirm(
        'Add ' + title + ' to Do not contact?',
        'Matching people in every table lose approval. These entries will be excluded from searches and exports.',
        'Add entries to list',
        false,
      ))
    )
      return;
    if (route !== store.route || store.busy) return;
    store.busy = 'add-entries';
    try {
      const result = await store.api.doNotContactAdded(payload);
      feedback =
        result.added +
        ' added · ' +
        result.already_listed +
        ' already listed · ' +
        result.invalid.length +
        ' invalid · ' +
        result.unapproved +
        (store.owner ? ' lost approval.' : ' lost approval in tables you can see.');
      // Keep only the lines that still need work, including across host Back.
      store.contactView.cursors = [];
      await close(result.invalid.join('\n'), result.invalid.length ? payload.reason : '');
      if (route === store.route) await store.refresh();
    } catch (err) {
      if (route !== store.route) return;
      await store.refresh();
      if (route !== store.route) return;
      await fail(
        field,
        message(err, "Couldn't confirm the changes. Check the list and try again."),
      );
    } finally {
      store.busy = '';
      await tick();
      if (route === store.route) focus(problem ? field : 'add-entries');
    }
  }
</script>

<form class="stack setup" onsubmit={add} novalidate>
  <Field
    id="entries-text"
    label="Emails or domains"
    kind="textarea"
    bind:value={draft.text}
    hint="Type or paste one per line, or choose a UTF-8 file. Up to 1,000 entries in total."
    disabled={!!store.busy}
    error={invalid === 'entries-text' ? problem : ''}
  />
  <div class="pana-field">
    <label class="pana-file-input" data-pana-file-input use:files inert={!!store.busy}>
      <span class="pana-file-input__text">Choose a list file</span>
      <input
        class="pana-file-input__native"
        type="file"
        id="entries-file"
        accept=".txt,.csv,text/plain,text/csv"
        disabled={pending}
        aria-invalid={!!file.error || (invalid === 'entries-file' && !!problem)}
        aria-describedby={file.error || invalid === 'entries-file' ? 'list-file-error' : undefined}
      />
    </label>
    <ul class="pana-file-input__files" inert={!!store.busy}></ul>
    {#if file.error || invalid === 'entries-file'}<p id="list-file-error" role="alert">
        {file.error || problem}
      </p>{/if}
  </div>
  <Field
    id="entries-reason"
    label="Reason (optional)"
    hint="Up to 200 characters. Applies to all new entries."
    bind:value={draft.reason}
    disabled={!!store.busy}
    error={invalid === 'entries-reason' ? problem : ''}
  />
  <div class="actions">
    <button
      class="pana-button pana-button--secondary"
      type="button"
      disabled={!!store.busy}
      onclick={() => close()}
    >
      Cancel
    </button>
    <button
      class="pana-button pana-button--primary"
      type="submit"
      disabled={pending}
      aria-busy={pending}
    >
      {file.reading ? 'Reading…' : store.busy === 'add-entries' ? 'Adding…' : 'Add to list'}
    </button>
  </div>
</form>
