<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { normalizeDomain } from './lib/domain';
  import { HandlerError, type Api, type Company } from './lib/api';
  import { CompanyStore } from './lib/companies.svelte';
  import { pana, toast } from './lib/design';
  import Icon from './lib/Icon.svelte';

  let { api }: { api: Api } = $props();

  // The api never changes for the life of the page, so read it once.
  // svelte-ignore state_referenced_locally
  const store = new CompanyStore(api);
  onMount(() => {
    void store.refresh();
    return store.watch();
  });

  let search = $state('');
  const matches = $derived.by(() => {
    const term = search.trim().toLowerCase();
    const domain = normalizeDomain(term) || term;
    return store.items.filter(
      (c) => c.name.toLowerCase().includes(term) || c.domain.includes(domain),
    );
  });
  const initials = (name: string) =>
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => Array.from(word)[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  let adding = $state(false);
  let saving = $state(false);
  let problem = $state('');
  let invalid = $state<'name' | 'domain' | null>(null);
  let nameInput = $state<HTMLInputElement>();
  let addButton = $state<HTMLButtonElement>();

  async function showForm(open: boolean) {
    adding = open;
    problem = '';
    invalid = null;
    await tick();
    if (open) nameInput?.focus();
    else addButton?.focus();
  }

  async function save(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    if (saving) return;
    const fields = new FormData(event.currentTarget);
    saving = true;
    problem = '';
    invalid = null;
    try {
      await api.companyAdded({
        name: String(fields.get('name')),
        domain: String(fields.get('domain')),
      });
      search = '';
      await showForm(false);
      await store.refresh();
    } catch (error) {
      if (error instanceof HandlerError) {
        problem = error.message;
        if (problem.includes('domain')) invalid = 'domain';
        if (problem.includes('company name')) invalid = 'name';
      } else {
        problem = 'Could not save this company. Check your connection and try again.';
      }
    } finally {
      saving = false;
    }
  }

  // Removing is destructive: confirm that exact company first (docs/frontend.md §4).
  let dialog: HTMLDialogElement;
  let pending = $state<Company | null>(null);
  let removing = $state<number | null>(null);

  const short = (text: string) => (text.length > 40 ? `${text.slice(0, 39)}…` : text);

  function askRemove(company: Company) {
    pending = company;
    // returnValue outlives a close: Escape would otherwise reuse the last 'confirm'.
    dialog.returnValue = '';
    dialog.showModal();
  }

  async function onDialogClose() {
    const company = pending;
    pending = null;
    if (dialog.returnValue !== 'confirm' || !company) return;
    removing = company.id;
    try {
      await store.remove(company.id);
      toast(`Removed "${short(company.name)}"`);
    } catch (error) {
      console.error('company_removed failed', error);
      toast("Couldn't remove that company. Try again");
    } finally {
      removing = null;
    }
  }
</script>

<div class="page">
  {#if store.status === 'loading'}
    <div class="loading" aria-busy="true" aria-label="Loading your companies">
      {#each [0, 1, 2, 3] as i (i)}
        <div
          class="pana-skeleton"
          aria-hidden="true"
          style="--pana-skeleton-height: 20px; --pana-skeleton-index: {i}"
        ></div>
      {/each}
    </div>
  {:else if store.status === 'error'}
    <div class="pana-empty-state" role="alert">
      <div class="pana-empty-state__icon" aria-hidden="true">
        <Icon name="alert-02" class="pana-icon pana-icon--lg pana-icon--secondary" />
      </div>
      <div class="pana-empty-state__text">
        <h2 class="pana-empty-state__title">Couldn't load your companies</h2>
        <p class="pana-empty-state__description">Check your connection, then try again.</p>
      </div>
      <div class="pana-empty-state__actions">
        <button type="button" class="pana-button pana-button--primary" onclick={store.retry}>
          Try again
        </button>
      </div>
    </div>
  {:else}
    <div class="heading">
      <h1>Companies <span class="count">{store.items.length}</span></h1>
      {#if !adding}
        <button
          bind:this={addButton}
          class="pana-button pana-button--primary pana-button--sm"
          onclick={() => showForm(true)}
        >
          <Icon name="add-01" /> Add company
        </button>
      {/if}
    </div>
    {#if adding}
      <form class="add" onsubmit={save}>
        <div class="fields">
          <div class="pana-field">
            <div class="pana-field__labels">
              <label class="pana-field__label" for="company-name">Company name</label>
            </div>
            <div class="pana-field__control">
              <div class="pana-text-input" use:pana={['PanaTextInput']}>
                <input
                  bind:this={nameInput}
                  id="company-name"
                  name="name"
                  aria-invalid={invalid === 'name' || undefined}
                  aria-describedby={invalid === 'name' ? 'save-error' : undefined}
                  class="pana-text-input__input"
                  type="text"
                  placeholder="Atlas"
                  required
                  readonly={saving}
                />
              </div>
            </div>
          </div>
          <div class="pana-field">
            <div class="pana-field__labels">
              <label class="pana-field__label" for="domain">Domain</label>
            </div>
            <div class="pana-field__control">
              <div class="pana-text-input" use:pana={['PanaTextInput']}>
                <input
                  id="domain"
                  name="domain"
                  aria-invalid={invalid === 'domain' || undefined}
                  aria-describedby={invalid === 'domain' ? 'save-error' : undefined}
                  type="text"
                  class="pana-text-input__input"
                  placeholder="atlas.example"
                  autocapitalize="none"
                  spellcheck="false"
                  required
                  readonly={saving}
                />
              </div>
            </div>
          </div>
        </div>
        {#if problem}<div
            class="pana-field__status pana-field__status--error"
            role="alert"
            id="save-error"
          >
            {problem}
          </div>{/if}
        <div class="actions">
          <button
            class="pana-button pana-button--secondary pana-button--sm"
            type="button"
            disabled={saving}
            onclick={() => showForm(false)}
          >
            Cancel
          </button>
          <button
            class="pana-button pana-button--primary pana-button--sm"
            type="submit"
            aria-busy={saving}
            disabled={saving}
          >
            Save company
          </button>
        </div>
      </form>
    {/if}
    {#if store.items.length === 0 && !adding}
      <div class="pana-empty-state" role="status">
        <div class="pana-empty-state__icon" aria-hidden="true">
          <Icon name="inbox" class="pana-icon pana-icon--lg pana-icon--secondary" />
        </div>
        <div class="pana-empty-state__text">
          <h2 class="pana-empty-state__title">No companies yet</h2>
          <p class="pana-empty-state__description">Ask Pana to add Atlas at atlas.example.</p>
        </div>
      </div>
    {:else if store.items.length}
      <div class="pana-text-input" use:pana={['PanaTextInput']}>
        <Icon name="search-01" class="pana-icon pana-icon--sm pana-icon--secondary" />
        <input
          type="search"
          aria-label="Search companies"
          class="pana-text-input__input"
          placeholder="Search by name or domain"
          bind:value={search}
        />
        <button
          type="button"
          class="pana-button pana-button--ghost pana-button--sm pana-icon-button pana-text-input__clear"
          aria-label="Clear search"
          hidden={!search}
        >
          <Icon name="cancel-01" />
        </button>
      </div>
    {/if}
    {#if store.stale}
      <div class="pana-banner-frame" role="status">
        <div class="pana-banner pana-banner--warning">
          <div class="pana-banner__content">
            <div class="pana-banner__description">
              Couldn't refresh your companies. These may be out of date.
            </div>
          </div>
          <div class="pana-banner__end">
            <button
              type="button"
              class="pana-button pana-button--secondary pana-button--sm"
              onclick={store.retry}
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    {/if}

    {#if matches.length}
      <ul class="pana-list pana-list--divided pana-list--wrap" role="list" aria-label="Companies">
        {#each matches as company (company.id)}
          <li class="pana-list__item">
            <span class="pana-list__start">
              <span class="pana-avatar pana-avatar--rounded" aria-hidden="true">
                <span class="pana-avatar__initials">{initials(company.name)}</span>
              </span>
            </span>
            <span class="pana-list__content">
              <span class="pana-list__title">{company.name}</span>
              <span class="pana-list__description">{company.domain}</span>
            </span>
            <span class="pana-list__end">
              <button
                type="button"
                class="pana-button pana-button--ghost pana-icon-button"
                aria-label="Remove {company.name} ({company.domain})"
                aria-disabled={removing === company.id}
                aria-busy={removing === company.id}
                use:pana={['PanaTooltip', 'Remove company']}
                onclick={() => removing === null && askRemove(company)}
              >
                <Icon name="delete-02" />
              </button>
            </span>
          </li>
        {/each}
      </ul>
    {:else if store.items.length}
      <div class="pana-empty-state" role="status">
        <div class="pana-empty-state__text">
          <h2 class="pana-empty-state__title">No matching companies</h2>
        </div>
        <div class="pana-empty-state__actions">
          <button class="pana-button pana-button--secondary" onclick={() => (search = '')}>
            Clear search
          </button>
        </div>
      </div>
    {/if}
  {/if}
</div>

<dialog
  bind:this={dialog}
  onclose={onDialogClose}
  class="pana-dialog pana-dialog--alert"
  id="confirm-remove"
  role="alertdialog"
  aria-labelledby="confirm-remove-title"
  aria-describedby="confirm-remove-text"
  style="--pana-dialog-width: 400px"
>
  <form method="dialog" class="pana-dialog__form">
    <div class="pana-dialog__header">
      <div class="pana-dialog__titles">
        <h2 class="pana-dialog__title" id="confirm-remove-title">
          Remove "{short(pending?.name ?? '')}"?
        </h2>
      </div>
    </div>
    <div class="pana-dialog__content">
      <span id="confirm-remove-text">This removes {pending?.domain} from your company list.</span>
    </div>
    <div class="pana-dialog__footer">
      <!-- AlertDialog puts autofocus on the least destructive button. -->
      <!-- svelte-ignore a11y_autofocus -->
      <button class="pana-button pana-button--secondary" value="cancel" autofocus>Cancel</button>
      <button class="pana-button pana-button--destructive" value="confirm" data-pana-haptic="press">
        Remove
      </button>
    </div>
  </form>
</dialog>
