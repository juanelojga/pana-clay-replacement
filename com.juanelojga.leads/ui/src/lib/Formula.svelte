<script lang="ts">
  import { untrack } from 'svelte';
  import { HandlerError, type FormulaPreviewReply } from './api';
  import type { Leads } from './leads.svelte';
  import Field from './Field.svelte';

  let {
    store,
    value = $bindable(),
    error,
    disabled,
    onchange,
  }: {
    store: Leads;
    value: string;
    error: string;
    disabled: boolean;
    onchange: () => void;
  } = $props();

  let preview = $state.raw<FormulaPreviewReply>();
  let invalid = $state('');
  let unavailable = $state(false);
  let retry = $state(0);
  let loading = $state(false);
  let chain = Promise.resolve();
  $effect(() => {
    const formula = value;
    const table_id = String(store.route.table);
    void store.columnRefresh;
    void retry;
    invalid = '';
    unavailable = false;
    if (!formula.trim()) {
      preview = undefined;
      loading = false;
      return;
    }
    let stale = false;
    loading = true;
    const timer = setTimeout(() => {
      chain = chain.then(async () => {
        if (stale) return;
        try {
          const result = await store.api.formulaPreview({ table_id, formula });
          if (!stale && JSON.stringify(result) !== JSON.stringify(preview)) preview = result;
        } catch (e) {
          if (stale) return;
          if (e instanceof HandlerError) {
            invalid = e.message;
            preview = undefined;
          } else unavailable = true;
        } finally {
          if (!stale) loading = false;
        }
      });
    }, 180);
    return () => {
      clearTimeout(timer);
      stale = true;
    };
  });

  // Discard an earlier expression's output immediately. Keep a good result during refresh.
  $effect(() => {
    void value;
    untrack(() => (preview = undefined));
  });
</script>

<Field
  id="formula"
  label="Formula"
  kind="textarea"
  {disabled}
  {onchange}
  bind:value
  error={error || invalid}
  placeholder={'JOIN({Name}, " · ", {Domain})'}
  hint="Use column names in braces, text in double quotes, numbers, JOIN, DOMAIN or IF. Up to 1,000 characters."
/>
{#if value.trim()}
  <section aria-label="Formula preview" aria-busy={loading} class="stack">
    {#if unavailable}
      <div class="pana-banner-frame" role="alert">
        <div class="pana-banner pana-banner--neutral">
          <div class="pana-banner__content">
            <div class="pana-banner__title">
              Couldn’t load the preview.{preview ? ' Showing earlier results.' : ''}
            </div>
          </div>
          <div class="pana-banner__end">
            <button
              type="button"
              class="pana-button pana-button--secondary pana-button--sm"
              onclick={() => retry++}
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    {/if}
    {#if preview?.items.length}
      <table class="pana-table pana-table--align-top" aria-label="First five rows">
        <thead><tr><th scope="col">Name</th><th scope="col">Result</th></tr></thead>
        <tbody>
          {#each preview.items as item (item.row_id)}
            <tr data-key={item.row_id}>
              <td>{item.name}</td>
              <td class="evidence">
                {item.error ? 'Failed · ' + item.error : item.result || 'Empty'}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    {:else if preview}
      <div class="pana-empty-state pana-empty-state--compact" role="status">
        <div class="pana-empty-state__text">
          <h2 class="pana-empty-state__title">The formula is valid</h2>
          <p class="pana-empty-state__description">
            Add a row to see a result. Ask Pana “Add {store.table?.kind === 'people'
              ? 'Alex'
              : 'Atlas at atlas.example'} to {store.table?.name}”.
          </p>
        </div>
      </div>
    {:else if loading}
      <div class="pana-skeleton" aria-hidden="true" style="--pana-skeleton-height: 32px"></div>
    {/if}
  </section>
{/if}
