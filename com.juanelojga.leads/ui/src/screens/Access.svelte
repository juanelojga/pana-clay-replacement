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

  let actingOn = $state<{ table: number; email: string }>();
  const stoppedRuns = 'Their runs on this table stop.';

  async function stillCurrent(table: AccessTable, email: string, route: Leads['route']) {
    const latest = await store.api.listAccess();
    if (route !== store.route) return false;
    const target = latest.tables.find((t) => t.id === table.id);
    const previous = table.people.find((p) => p.email === email)?.role;
    if (
      target?.name !== table.name ||
      target.people.find((p) => p.email === email)?.role !== previous
    ) {
      store.access = latest;
      issue = 'Access changed. Review the table and role before trying again.';
      return false;
    }
    return true;
  }

  async function grant(
    table: AccessTable,
    email: string,
    role: GrantRole,
    opener?: HTMLSelectElement,
  ) {
    if (blocked) return;
    const address = email.trim().toLowerCase();
    const adding = !opener;
    const route = store.route;
    invalid = issue = feedback = '';
    if (!/^[^@\s,;<>]+@[^@\s]+\.[^@\s.]+$/.test(address)) {
      invalid = 'Enter an email like name@example.com.';
      await tick();
      focus('access-email');
      return;
    }
    const before = savedRole(table, address)?.role;
    const next = role === 'editor' ? 'Editor' : 'Viewer';
    const downgrade = before === 'editor' && role === 'viewer';
    const permission =
      role === 'editor'
        ? 'They can read, export, edit, approve people and run research using the owner’s budget.'
        : 'They can read and export the table.';
    const consequences = downgrade
      ? ' ' + stoppedRuns + ' Any Find people runs that need to write here also stop.'
      : '';
    if (
      !(await store.confirm(
        'Give ' + address + ' ' + next + ' access to ' + label(table) + '?',
        permission +
          consequences +
          (role === 'editor' && visits[address]?.permission === 'read'
            ? ' Their read-only Pana share limits them to Viewer until it changes.'
            : ''),
        before ? 'Change to ' + next : 'Grant ' + next + ' access',
        downgrade,
      ))
    )
      return;
    if (route !== store.route || blocked) return;
    actingOn = { table: table.id, email: address };
    store.busy = adding ? 'grant' : 'change';
    try {
      if (!(await stillCurrent(table, address, route))) return;
      const result = await store.api
        .accessGranted({ table_id: table.id, email: address, role })
        .catch((err: unknown) => {
          if (err instanceof HandlerError) throw err;
          // The host may have committed before the connection dropped.
          return null;
        });
      if (route !== store.route) return;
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
      actingOn = undefined;
      await tick();
      if (route === store.route) {
        if (issue) focus('access-result');
        else if (adding) focus('access-email');
        else if (opener?.isConnected) opener.focus();
        else focus('access-result');
      }
    }
  }

  async function remove(table: AccessTable, person: Grant) {
    if (blocked) return;
    const route = store.route;
    const email = person.email;
    if (
      !(await store.confirm(
        'Remove ' + email + ' from ' + label(table) + '?',
        stoppedRuns +
          ' Their Find people and Work email runs that need this table also stop. Their Pana share and any full access stay in place.',
        'Remove access',
      ))
    )
      return;
    if (route !== store.route || blocked) return;
    actingOn = { table: table.id, email };
    store.busy = 'remove-access';
    invalid = issue = feedback = '';
    try {
      if (!(await stillCurrent(table, email, route))) return;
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
      actingOn = undefined;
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
          void grant(current, draft.email, draft.role === 'editor' ? 'editor' : 'viewer');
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
        limits access to Viewer. Anyone with full access can still open every table.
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
        <p class="pana-empty-state__description">
          Ask Pana “Create a company table called Hospitals” or use New table.
        </p>
      </div>
      <div class="pana-empty-state__actions">
        <button
          type="button"
          id="access-new-table"
          class="pana-button pana-button--primary"
          onclick={() => store.open({ screen: 'new' })}
        >
          New table
        </button>
      </div>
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
          <p class="pana-empty-state__description">
            Use the form above to add a Viewer or Editor. Ask Pana “Who can see {label(
              data.tables[0],
            )}?”
          </p>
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
              {@const active = actingOn?.table === table.id && actingOn?.email === person.email}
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
                  {#if active && store.busy === 'change'}<span role="status">Saving…</span>{/if}
                  <select
                    aria-busy={active && store.busy === 'change'}
                    class="pana-selector"
                    aria-label="Role for {person.email} on {label(table)}"
                    disabled={blocked}
                    value={person.role}
                    onchange={(event) => {
                      const next = event.currentTarget.value;
                      event.currentTarget.value = person.role;
                      if (next !== person.role)
                        void grant(
                          table,
                          person.email,
                          next === 'editor' ? 'editor' : 'viewer',
                          event.currentTarget,
                        );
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
                    aria-busy={active && store.busy === 'remove-access'}
                    onclick={() => remove(table, person)}
                  >
                    {active && store.busy === 'remove-access' ? 'Removing…' : 'Remove'}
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
    <div class="pana-empty-state pana-empty-state--compact" role="status">
      <div class="pana-empty-state__text">
        <h2 class="pana-empty-state__title">No teammate visits yet</h2>
        <p class="pana-empty-state__description">
          Once a teammate opens Pana Leads, ask Pana “Who has visited Pana Leads?”
        </p>
      </div>
    </div>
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
