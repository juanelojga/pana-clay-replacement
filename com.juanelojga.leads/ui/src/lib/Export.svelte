<script lang="ts">
  import { onDestroy, tick } from 'svelte';
  import type { ExportScope } from './api';
  import { focus } from './design';
  import { prepareCsv } from './csv';
  import { message, type Leads } from './leads.svelte';
  import Icon from './Icon.svelte';

  let { store }: { store: Leads } = $props();
  const table = $derived(store.table!);
  const draft = $derived(store.columns.find((c) => c.type === 'work_email' && c.draft));
  const loading = $derived(store.busy === 'export');
  let problem = $state('');
  let scope = $state<ExportScope>('all');
  let progress = $state({ count: 0, total: 0 });
  let ready = $state.raw<{
    file: File;
    url: string;
    generation: number;
    summary: string;
    canShare: boolean;
  }>();
  let sharing = $state(false);
  let shareProblem = $state('');
  const controller = new AbortController();

  function attach(node: HTMLElement) {
    const items = [{ label: 'Full table', value: 'all' }];
    if (table.kind === 'people') items.push({ label: 'Approved people', value: 'approved' });
    const menu = window.PanaMenu?.attach(
      node,
      items,
      (value) => void start(value === 'approved' ? 'approved' : 'all'),
    );
    return {
      destroy() {
        menu?.close();
        menu?.el.remove();
      },
    };
  }

  function clear() {
    if (ready) URL.revokeObjectURL(ready.url);
    ready = undefined;
    problem = shareProblem = '';
  }

  onDestroy(() => {
    controller.abort();
    clear();
  });

  // Invalidate a prepared file on refresh. A later visit needs a fresh list check.
  $effect(() => {
    if (ready && ready.generation !== store.tableGeneration) {
      if (document.activeElement?.closest('#csv-result'))
        focus(store.busy || sharing || store.problem ? 'screen-heading' : 'export');
      clear();
    }
  });

  $effect.pre(() => {
    // A failed refresh disables Export. Move before the browser blurs the button.
    if (store.problem && document.activeElement?.id === 'export') focus();
  });

  async function start(next: ExportScope) {
    if (store.busy || store.decision || sharing) return;
    clear();
    store.notice = '';
    const generation = store.tableGeneration;
    scope = next;
    const route = store.route;
    progress = { count: 0, total: 0 };
    store.busy = 'export';
    try {
      const { file, exported, left_out } = await prepareCsv(
        store.api,
        table,
        scope,
        (count, total) => {
          progress = { count, total };
        },
        controller.signal,
      );
      if (store.route !== route || controller.signal.aborted) return;
      if (generation !== store.tableGeneration) {
        problem = 'The table refreshed during export. No file was created.';
        return;
      }
      const label =
        table.kind === 'people'
          ? exported.toLocaleString() + (exported === 1 ? ' person' : ' people')
          : exported.toLocaleString() + (exported === 1 ? ' company' : ' companies');
      const summary =
        'Exported ' + label + '. ' + left_out.toLocaleString() + ' left out for Do not contact.';
      let canShare = false;
      try {
        canShare = !!navigator.share && !!navigator.canShare?.({ files: [file] });
      } catch {
        // The embedded browser can reject file sharing while allowing Blob downloads.
      }
      ready = { file, generation, url: URL.createObjectURL(file), summary, canShare };
    } catch (error) {
      if (!controller.signal.aborted)
        problem = message(error, "Couldn't export the table. No file was created.");
    } finally {
      store.busy = '';
      await tick();
      if (store.route === route && !controller.signal.aborted)
        focus(ready?.canShare ? 'share-csv' : ready ? 'download-csv' : 'retry-export');
    }
  }

  async function share() {
    if (!ready?.canShare || sharing || store.busy) return;
    sharing = true;
    shareProblem = '';
    try {
      // Keep this call in the original tap. No fetching or Blob creation here.
      await navigator.share({ files: [ready.file] });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError'))
        shareProblem = "Couldn't share the file. Download the CSV or open this table in a browser.";
    } finally {
      sharing = false;
    }
  }
</script>

<button
  type="button"
  class="pana-button pana-button--secondary pana-button--sm"
  id="export"
  aria-describedby={draft ? 'draft-email-export' : undefined}
  use:attach
  disabled={!!store.busy || sharing || !!store.problem}
  aria-busy={loading}
>
  {loading ? 'Exporting…' : 'Export'}
  <Icon name="arrow-down-01" />
</button>
{#if draft}
  <p class="secondary" id="draft-email-export">
    Save the {draft.name} column to include its addresses in CSV files.
  </p>
{/if}
{#if loading && progress.total}
  <div
    class="pana-progress-bar setup"
    style:--pana-progress={(100 * progress.count) / progress.total + '%'}
  >
    <div class="pana-progress-bar__header">
      <span class="pana-progress-bar__label" id="csv-progress">Preparing CSV</span>
      <span class="pana-progress-bar__value" aria-hidden="true">
        {progress.count} / {progress.total}
      </span>
    </div>
    <div class="pana-progress-bar__track-box">
      <div
        class="pana-progress-bar__track"
        role="progressbar"
        aria-labelledby="csv-progress"
        aria-valuenow={progress.count}
        aria-valuemin="0"
        aria-valuemax={progress.total}
      >
        <div class="pana-progress-bar__fill"></div>
      </div>
    </div>
  </div>
{:else if problem}
  <div class="toolbar setup">
    <p role="alert">{problem}</p>
    <button
      type="button"
      id="retry-export"
      class="pana-button pana-button--secondary pana-button--sm"
      disabled={!!store.busy}
      onclick={() => start(scope)}
    >
      Retry export
    </button>
  </div>
{:else if ready}
  <section id="csv-result" class="stack setup" aria-label="CSV export">
    <p role="status">{ready.summary}</p>
    <div class="toolbar">
      {#if ready.canShare}
        <button
          type="button"
          id="share-csv"
          class="pana-button pana-button--primary"
          disabled={sharing}
          aria-busy={sharing}
          onclick={share}
        >
          {sharing ? 'Sharing…' : 'Share CSV'}
        </button>
      {/if}
      <a
        id="download-csv"
        class="pana-button pana-button--secondary"
        download={ready.file.name}
        href={ready.url}
      >
        Download CSV
      </a>
      <button
        type="button"
        class="pana-button pana-button--ghost"
        onclick={() => {
          clear();
          focus('export');
        }}
      >
        Dismiss
      </button>
    </div>
    {#if shareProblem}<p role="alert">{shareProblem}</p>
    {:else if !ready.canShare}<p class="secondary">
        If the download doesn’t open, use a browser or a computer.
      </p>{/if}
  </section>
{/if}
