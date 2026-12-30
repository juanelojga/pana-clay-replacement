<script lang="ts">
  import { tick } from 'svelte';
  import { HandlerError, type AccessTable, type Grant, type GrantRole } from '../lib/api';
  import { focus, pana } from '../lib/design';
  import Field from '../lib/Field.svelte';
  import { labelCount, message, type Leads } from '../lib/leads.svelte';
  import { when } from '../lib/values';

  let { store }: { store: Leads } = $props();
  const data = $derived(store.access!);
  const draft = $derived(store.accessDraft);
  const roles = [
    { value: 'viewer', label: 'Viewer' },
    { value: 'editor', label: 'Editor' },
  ] as const;
  const nameCounts = $derived.by(() => {
    const counts: Record<string, number> = Object.create(null);
    for (const { name } of data.tables) counts[name] = (counts[name] ?? 0) + 1;
    return counts;
  });
  const label = (t: AccessTable) => (nameCounts[t.name] > 1 ? t.name + ' · #' + t.id : t.name);
  const options = $derived(data.tables.map((t) => ({ value: String(t.id), label: label(t) })));
  const current = $derived(data.tables.find((t) => String(t.id) === draft.table));
  const visits = $derived(Object.fromEntries(data.teammates.map((t) => [t.email, t])));
  let view = $state('tables');
  let invalid = $state('');
  let issue = $state('');
  let feedback = $state('');
  const blocked = $derived(!!store.busy || !!store.problem);

  function savedRole(table: AccessTable, email: string) {
    return data.tables.find((t) => t.id === table.id)?.people.find((p) => p.email === email);
  }

  async function grant(table: AccessTable, email: string, role: GrantRole, adding = false) {
    if (blocked) return;
    const route = store.route;
    store.busy = adding ? 'grant' : 'change';
    invalid = issue = feedback = '';
    try {
      const result = await store.api
        .accessGranted({ table_id: table.id, email, role })
        .catch((err: unknown) => {
          if (err instanceof HandlerError) throw err;
          // The host may have committed before the connection dropped.
          return null;
        });
      if (route !== store.route) return;
      const address = email.trim().toLowerCase();
      await store.refresh();
      if (route !== store.route) return;
      const saved = savedRole(table, address);
      if (!result && (store.problem || saved?.role !== role)) {
        issue = "Couldn't confirm the change. Check access and try again.";
        return;
      }
      if (adding) draft.email = '';
      feedback =
        address +
        ' is now ' +
        (role === 'editor' ? 'an Editor' : 'a Viewer') +
        ' on ' +
        label(table) +
        '.' +
        (!(result ?? saved)?.seen
          ? ' Share Pana Leads in Pana so they can open it.'
          : role === 'editor' && visits[address]?.permission === 'read'
            ? ' Their read-only Pana share limits them to Viewer.'
            : '');
    } catch (err) {
      if (route !== store.route) return;
      const why = message(err, "Couldn't confirm the change. Check access and try again.");
      if (adding && why === 'Enter an email like name@example.com.') invalid = why;
      else issue = why;
    } finally {
      store.busy = '';
      await tick();
      if (route === store.route && (adding || issue))
        focus(issue ? 'access-result' : 'access-email');
    }
  }

  async function remove(table: AccessTable, person: Grant) {
    if (blocked) return;
    const route = store.route;
    const email = person.email;
    if (
      !(await store.confirm(
        'Remove ' + email + ' from ' + label(table) + '?',
        'Their runs on this table stop.',
        'Remove access',
      ))
    )
      return;
    if (route !== store.route || blocked) return;
    store.busy = 'remove-access';
    invalid = issue = feedback = '';
    try {
      const latest = await store.api.listAccess();
      if (route !== store.route) return;
      const target = latest.tables.find((t) => t.id === table.id);
      if (
        target?.name !== table.name ||
        target.people.find((p) => p.email === email)?.role !== person.role
      ) {
        store.access = latest;
        issue = 'Access changed. Review the table and role before removing access.';
        return;
      }
      const { stopped } = await store.api.accessRemoved({ table_id: table.id, email });
      if (route !== store.route) return;
      feedback =
        'Removed ' +
        email +
        ' from ' +
        label(table) +
        '. ' +
        labelCount(stopped, 'run') +
        ' stopped.';
      await store.refresh();
    } catch (err) {
      if (route !== store.route) return;
      await store.refresh();
      if (route !== store.route) return;
      if (!store.problem && !savedRole(table, email))
        feedback =
          email +
          ' no longer has a table role on ' +
          label(table) +
          '. The stopped run count is unavailable.';
      else issue = message(err, "Couldn't confirm removal. Check access and try again.");
    } finally {
      store.busy = '';
      await tick();
      if (route === store.route) focus('access-result');
    }
  }
</script>

<div class="stack">
  <div>
    <h1 id="screen-heading" tabindex="-1">Access</h1>
    <p class="secondary">
      Share Pana Leads in Pana first. Then give each teammate access to the tables they need.
    </p>
  </div>
  {#if data.tables.length}
    <form
      class="stack setup"
      novalidate
      onsubmit={(event) => {
        event.preventDefault();
        if (current)
          void grant(current, draft.email, draft.role === 'editor' ? 'editor' : 'viewer', true);
      }}
    >
      <Field
        id="access-table"
        label="Table"
        {options}
        bind:value={draft.table}
        disabled={!!store.busy}
        error={current ? '' : 'Choose an available table.'}
      />
      <div class="grant">
        <Field
          id="access-email"
          label="Teammate email"
          kind="email"
          placeholder="name@example.com"
          bind:value={draft.email}
          disabled={!!store.busy}
          error={invalid}
          onchange={() => (invalid = '')}
        />
        <Field
          id="access-role"
          label="Role"
          options={[...roles]}
          bind:value={draft.role}
          disabled={!!store.busy}
        />
      </div>
      <p class="secondary">
        Viewers can read and export. Editors can also make changes, run research and approve people.
        Changing an Editor to Viewer stops their runs on that table. A read-only share in Pana
        limits access to Viewer.
      </p>
      <div class="actions">
        <button
          type="submit"
          class="pana-button pana-button--primary"
          disabled={blocked || !current}
          aria-busy={store.busy === 'grant'}
        >
          {store.busy === 'grant' ? 'Saving…' : 'Give access'}
        </button>
      </div>
    </form>
  {:else}
    <div class="pana-empty-state" role="status">
      <div class="pana-empty-state__text">
        <h2 class="pana-empty-state__title">No tables yet</h2>
        <p class="pana-empty-state__description">Create a table to give teammates access.</p>
      </div>
      <button
        type="button"
        class="pana-button pana-button--primary"
        onclick={() => store.open({ screen: 'new' })}
      >
        New table
      </button>
    </div>
  {/if}
</div>

<div class="stack">
  <div
    class="pana-segmented pana-segmented--fill"
    role="radiogroup"
    aria-label="Show access by"
    use:pana={['PanaSegmented']}
    onchange={(e) => {
      if (e instanceof CustomEvent) view = e.detail.value;
    }}
  >
    {#each ['tables', 'visits'] as value (value)}
      <button
        type="button"
        role="radio"
        class="pana-segmented__item"
        aria-checked={view === value}
        tabindex={view === value ? 0 : -1}
        data-value={value}
      >
        {value === 'tables' ? 'Tables' : 'Last visits'}
      </button>
    {/each}
  </div>
  {#if issue || feedback}
    <p id="access-result" tabindex="-1" role={issue ? 'alert' : 'status'}>{issue || feedback}</p>
  {/if}
  {#if view === 'tables'}
    {#if data.tables.length && !data.tables.some((t) => t.people.length)}
      <div class="pana-empty-state" role="status">
        <div class="pana-empty-state__text">
          <h2 class="pana-empty-state__title">No teammates yet</h2>
          <p class="pana-empty-state__description">Use the form above to add a Viewer or Editor.</p>
        </div>
      </div>
    {/if}
    {#each data.tables as table (table.id)}
      <section aria-labelledby="sharing-{table.id}">
        <h2 id="sharing-{table.id}">{label(table)}</h2>
        <p class="secondary">
          Created by {table.created_by === 'owner' ? 'the owner' : table.created_by}
        </p>
        {#if table.people.length}
          <ul
            class="pana-list pana-list--divided pana-list--wrap"
            role="list"
            aria-label="Access to {label(table)}"
          >
            {#each table.people as person (person.email)}
              {@const visit = visits[person.email]}
              <li class="pana-list__item">
                <div class="pana-list__content">
                  <span class="pana-list__title">{person.email}</span>
                  {#if !person.seen}<span class="pana-list__description">
                      Hasn't opened Pana Leads yet
                    </span>
                  {:else if visit}
                    <span class="pana-list__description">
                      Last visit <time datetime={visit.last_seen}>{when(visit.last_seen)}</time>
                    </span>
                    {#if visit.permission === 'read'}<span class="pana-list__description">
                        Read-only in Pana · Viewer until their share allows changes
                      </span>{/if}
                  {/if}
                </div>
                <span class="pana-list__end">
                  <select
                    class="pana-selector"
                    aria-label="Role for {person.email} on {label(table)}"
                    disabled={blocked}
                    value={person.role}
                    onchange={(event) => {
                      const next = event.currentTarget.value;
                      event.currentTarget.value = person.role;
                      if (next !== person.role)
                        void grant(table, person.email, next === 'editor' ? 'editor' : 'viewer');
                    }}
                  >
                    {#each roles as role (role.value)}<option value={role.value}>
                        {role.label}
                      </option>{/each}
                  </select>
                  <button
                    type="button"
                    class="pana-button pana-button--secondary pana-button--sm"
                    disabled={blocked}
                    aria-label="Remove {person.email} from {label(table)}"
                    onclick={() => remove(table, person)}
                  >
                    Remove
                  </button>
                </span>
              </li>
            {/each}
          </ul>
        {:else}
          <p class="secondary">No table roles assigned.</p>
        {/if}
      </section>
    {/each}
  {:else if data.teammates.length}
    <ul
      class="pana-list pana-list--divided pana-list--wrap"
      role="list"
      aria-label="Teammate visits"
    >
      {#each data.teammates as person (person.email)}
        <li class="pana-list__item">
          <div class="pana-list__content">
            <span class="pana-list__title">{person.email}</span>
            <time class="pana-list__description" datetime={person.last_seen}>
              {when(person.last_seen)}
            </time>
          </div>
          <span class="pana-list__end">
            <span class="pana-badge">
              {person.permission === 'read' ? 'Read-only' : 'Can write'}
            </span>
          </span>
        </li>
      {/each}
    </ul>
  {:else}
    <p role="status">No teammates have opened Pana Leads yet.</p>
  {/if}
</div>

<style>
  .grant {
    display: grid;
    gap: var(--pana-space-3);
    grid-template-columns: minmax(0, 1fr) minmax(115px, auto);
  }
  .pana-list__item {
    flex-wrap: wrap;
    row-gap: var(--pana-space-2);
  }
  .pana-list__content {
    flex: 1 1 190px;
    min-width: 0;
  }
  .pana-list__end {
    display: flex;
    gap: var(--pana-space-2);
    align-items: center;
    flex-wrap: wrap;
  }
  .pana-list__end select {
    width: auto;
  }
  @media (max-width: 440px) {
    .grant {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
