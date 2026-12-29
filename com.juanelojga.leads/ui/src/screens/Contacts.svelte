<script lang="ts">
  import { tick } from 'svelte';
  import { focus } from '../lib/design';
  import { message, type Leads } from '../lib/leads.svelte';
  import { when } from '../lib/values';
  import type { ContactEntry } from '../lib/api';
  import AddContacts from '../lib/AddContacts.svelte';
  import Field from '../lib/Field.svelte';

  let { store }: { store: Leads } = $props();
  const page = $derived(store.contactPage);
  const view = $derived(store.contactView);
  const form = $derived(store.contactDraft);
  let feedback = $state('');
  let corrections = $state<{ text: string; reason: string }>();
  async function open(retry = false) {
    if (retry && corrections) {
      form.text = corrections.text;
      form.reason = corrections.reason;
    }
    corrections = undefined;
    form.open = true;
    problem = feedback = '';
    await tick();
    focus('entries-text');
  }
  let problem = $state('');
  const label = (entry: ContactEntry) =>
    entry.kind === 'hash' ? 'Deleted person · entry ' + entry.id : entry.value;
  async function search(text: string, delay = 0) {
    store.changeContacts(text, [], delay);
    if (!delay) {
      await tick();
      focus('contact-search');
    }
  }
  async function remove(entry: ContactEntry) {
    if (store.busy || store.changing) return;
    const origin = store.route;
    const what = label(entry);
    const detail =
      entry.kind === 'hash'
        ? 'The deleted address could be added again. This does not restore deleted records.'
        : (entry.kind === 'domain' ? 'People at ' + what + ' and its subdomains' : what) +
          ' can be researched and exported again unless another entry applies. Approvals stay cleared.';
    if (!(await store.confirm('Remove ' + what + ' from Do not contact?', detail, 'Remove entry')))
      return;
    if (store.route !== origin || store.busy) return;
    const i = page.items.indexOf(entry);
    const next = page.items[i + 1] ?? page.items[i - 1];
    store.busy = 'remove-' + entry.id;
    problem = feedback = '';
    try {
      await store.api.doNotContactRemoved({ id: entry.id });
      feedback = 'Entry removed. Previous approvals stay cleared.';
      if (!next && view.cursors.length) view.cursors.pop();
    } catch (error) {
      problem = message(error, "Couldn't confirm removal. Check the list before trying again.");
    } finally {
      if (store.route === origin) await store.refresh();
      store.busy = '';
      await tick();
      if (store.route === origin) {
        const target = problem ? entry.id : next?.id;
        focus(
          page.items.some((item) => item.id === target) ? 'remove-' + target : 'contact-search',
        );
      }
    }
  }
  function pageTo(cursors: number[]) {
    store.changeContacts(view.search, cursors);
    focus('entries');
  }
</script>

<div class="stack">
  <div class="heading">
    <h1 id="screen-heading" tabindex="-1">Do not contact</h1>
    {#if !form.open}
      <button
        type="button"
        id="add-entries"
        class="pana-button pana-button--primary"
        disabled={!!store.busy}
        onclick={() => open()}
      >
        Add entries
      </button>
    {/if}
  </div>
  <p class="secondary">
    Every table skips these emails and domains in people searches, email checks and CSV exports. A
    domain also covers its subdomains.
  </p>
</div>
{#if form.open}
  <AddContacts {store} bind:feedback bind:corrections />
{/if}
{#if feedback}<p role="status">{feedback}</p>{/if}
{#if corrections}
  <div class="toolbar">
    <button
      type="button"
      class="pana-button pana-button--secondary"
      disabled={!!store.busy}
      onclick={() => open(true)}
    >
      Correct invalid entries
    </button>
  </div>
{/if}
<div class="stack">
  <div class="search">
    <Field
      id="contact-search"
      kind="search"
      label="Search entries"
      placeholder="Email, domain or reason"
      value={view.search}
      onchange={(text) => search(text, 180)}
    />
    {#if view.search}
      <button class="pana-button pana-button--secondary" type="button" onclick={() => search('')}>
        Clear search
      </button>
    {/if}
  </div>
  {#if problem}<p role="alert">{problem}</p>{/if}
  <section class="stack" id="entries" aria-label="Entries" tabindex="-1" aria-busy={store.changing}>
    {#if store.changing}
      {#if !store.problem}<div
          class="pana-skeleton"
          aria-hidden="true"
          style="--pana-skeleton-height: 48px"
        ></div>{/if}
    {:else if page.items.length}
      <ul
        class="pana-list pana-list--divided pana-list--wrap"
        role="list"
        aria-label="Do not contact entries"
      >
        {#each page.items as entry (entry.id)}
          <li class="pana-list__item">
            <div class="pana-list__content">
              <span class="pana-list__title">{label(entry)}</span>
              {#if entry.reason}<span class="pana-list__description">{entry.reason}</span>{/if}
              <span class="pana-list__description">
                {entry.added_by} · <time datetime={entry.added_at}>{when(entry.added_at)}</time>
              </span>
            </div>
            <span class="pana-list__end">
              <button
                type="button"
                class="pana-button pana-button--secondary pana-button--sm"
                id="remove-{entry.id}"
                aria-label="Remove {label(entry)}"
                disabled={!!store.busy}
                aria-busy={store.busy === 'remove-' + entry.id}
                onclick={() => remove(entry)}
              >
                {store.busy === 'remove-' + entry.id ? 'Removing…' : 'Remove'}
              </button>
            </span>
          </li>
        {/each}
      </ul>
    {:else}
      <div class="pana-empty-state" role="status">
        <div class="pana-empty-state__text">
          <h2 class="pana-empty-state__title">
            {view.search ? 'No matching entries' : 'No entries yet'}
          </h2>
          <p class="pana-empty-state__description">
            {view.search
              ? 'Try another search or clear your search.'
              : 'Ask Pana: ana@acme.example asked us to stop'}
          </p>
        </div>
      </div>
    {/if}
    {#if !store.changing && (page.next || view.cursors.length)}
      <nav class="heading" aria-label="Entry pages">
        <button
          class="pana-button pana-button--secondary"
          type="button"
          disabled={!view.cursors.length || !!store.busy}
          onclick={() => pageTo(view.cursors.slice(0, -1))}
        >
          Previous
        </button>
        <span class="secondary">Page {view.cursors.length + 1}</span>
        <button
          class="pana-button pana-button--secondary"
          type="button"
          disabled={!page.next || !!store.busy}
          onclick={() => pageTo([...view.cursors, page.next!])}
        >
          Next
        </button>
      </nav>
    {/if}
  </section>
</div>

<style>
  time {
    display: inline-block;
    max-width: 100%;
  }
</style>
