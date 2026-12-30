<script lang="ts">
  import { removeRows } from '../lib/remove';
  import { type Leads, labelCount, stateText } from '../lib/leads.svelte';
  import type { LeadRow, Column, Cell } from '../lib/api';
  import { progressText, display, link, rowName, money } from '../lib/values';
  import { pana } from '../lib/design';
  import RunCost from '../lib/RunCost.svelte';
  import Progress from './Progress.svelte';
  import Filters from './Filters.svelte';
  import RunSetup from './RunSetup.svelte';
  import Columns from './Columns.svelte';
  import BulkApproval from '../lib/BulkApproval.svelte';
  import Export from '../lib/Export.svelte';
  import ApprovalBadge from '../lib/ApprovalBadge.svelte';
  import EmailBadge from '../lib/EmailBadge.svelte';
  import Icon from '../lib/Icon.svelte';
  let { store }: { store: Leads } = $props();
  const table = $derived(store.table!);
  const v = $derived(store.view);
  const page = $derived(store.page);
  const visible = $derived(store.columns.filter((c) => !c.hidden && !c.draft));
  const name = $derived(store.columns.find((c) => c.builtin === 'name')!);
  const mobileResults = $derived(
    visible.filter(
      (c) =>
        c.type === 'find_people' ||
        c.type === 'fit_score' ||
        c.type === 'formula' ||
        (c.type === 'ai' && c.id === store.runs[0]?.column_id),
    ),
  );
  // A test run saves addresses while the column is still a draft.
  const email = $derived(store.columns.find((c) => c.type === 'work_email'));
  const domain = $derived(store.columns.find((c) => c.builtin === 'domain'));
  const totalPages = $derived(Math.ceil(page.matching / 100));
  const current = $derived(Math.floor(v.offset / 100) + 1);
  const hasFilters = $derived(!!(v.search || v.filters.length));
  let width = $state(window.innerWidth);
  let problem = $state('');
  const cellText = (cell: Cell | undefined, col: Column) =>
    cell?.state === 'failed' && cell.note
      ? 'Failed · ' + cell.note
      : cell?.state === 'done'
        ? display(cell, col.type)
        : stateText[cell?.state ?? 'empty'];
  function openLabel(row: LeadRow, col: Column) {
    const label = 'Open ' + rowName(row, name);
    return col.id === name.id ? label : label + ' · ' + cellText(row.cells[col.id], col);
  }
  const onPage = $derived(page.items.filter((row) => store.selectedIds.includes(row.id)).length);
  function select(rows: LeadRow[], control: HTMLInputElement) {
    const keep = v.selected.filter((row) => !rows.some((r) => r.id === row.id));
    const selected = control.checked ? [...keep, ...rows] : keep;
    if (selected.length > 500 || store.busy || store.changing || store.decision) {
      // The native checkbox changed before this event. Restore the reviewed selection.
      const count = v.selected.length - keep.length;
      control.checked = count === rows.length;
      control.indeterminate = count > 0 && count < rows.length;
      if (selected.length > 500) problem = 'Select up to 500 people at a time.';
      return;
    }
    problem = '';
    v.selected = selected;
  }
  function sort(col: Column) {
    store.changeView({
      sort: String(col.id),
      direction: v.sort === String(col.id) && v.direction === 'asc' ? 'desc' : 'asc',
    });
  }
  function pagination(node: HTMLElement) {
    const change = (e: Event) =>
      store.changeView({ offset: ((e as CustomEvent).detail.page - 1) * 100 });
    node.addEventListener('pana-page', change);
    return { destroy: () => node.removeEventListener('pana-page', change) };
  }
  async function remove() {
    problem = await removeRows(store);
  }
</script>

<svelte:window bind:innerWidth={width} />
{#snippet value(cell: Cell | undefined, col: Column)}
  {@const text = cellText(cell, col)}
  {#if col.type === 'work_email'}
    <span class="email-cell">
      <EmailBadge {cell} />{#if cell?.value}<span>{text}</span>{/if}
    </span>
  {:else if cell?.state === 'done'}
    {#if col.type === 'text' || col.type === 'ai' || col.type === 'formula' || col.type === 'message_draft'}
      <span class="value-preview">{text}</span>
    {:else}{text}{/if}
  {:else}<span class="secondary">{text}</span>{/if}
{/snippet}
{#snippet match(row: LeadRow)}
  {@const status = row.cells[name.id]?.company_match}
  {#if status}
    <span class="pana-badge" class:pana-badge--warning={status === 'candidate'}>
      {status === 'candidate' ? 'Candidate' : 'Confirmed match'}
    </span>
  {/if}
{/snippet}
{#snippet checkbox(row: LeadRow)}
  <input
    type="checkbox"
    class="pana-checkbox"
    aria-label="Select {rowName(row, name)}"
    disabled={store.viewer || store.changing || !!store.busy}
    checked={store.selectedIds.includes(row.id)}
    onchange={(e) => select([row], e.currentTarget)}
  />
{/snippet}
<div class="heading">
  <div>
    <h1 id="screen-heading" tabindex="-1">{table.name}</h1>
    {#if table.role !== 'owner'}
      <div class="toolbar">
        <span class="pana-badge">{store.viewer ? 'Viewer' : 'Editor'}</span>
        {#if store.viewer}<span class="secondary" id="viewer-notice">
            You can view this table
          </span>{/if}
      </div>
    {/if}
    <p class="secondary">
      {table.kind === 'companies' ? 'Companies' : 'People'} · {hasFilters
        ? page.matching.toLocaleString() + ' of '
        : ''}{labelCount(page.total)}
    </p>
    {#if table.people_table_id || table.company_table_id}
      <button
        id="linked-table"
        class="cell-link"
        type="button"
        onclick={() =>
          store.open({ screen: 'table', table: table.people_table_id ?? table.company_table_id! })}
      >
        {table.people_table_id ? 'View people' : 'View companies'}
      </button>
    {/if}
  </div>
  <div class="toolbar">
    <button
      type="button"
      class="pana-button pana-button--secondary"
      id="import"
      disabled={store.viewer}
      aria-describedby={store.viewer ? 'viewer-notice' : undefined}
      onclick={() => store.open({ screen: 'new', table: table.id })}
    >
      Import
    </button>
    <button
      type="button"
      class="pana-button pana-button--secondary"
      id="add-column"
      disabled={store.viewer}
      aria-describedby={store.viewer ? 'viewer-notice' : undefined}
      onclick={() => store.open({ screen: 'column', table: table.id })}
    >
      Add column
    </button>
    <button
      type="button"
      class="pana-button pana-button--primary"
      id="add-row"
      disabled={store.viewer}
      aria-describedby={store.viewer ? 'viewer-notice' : undefined}
      onclick={() => store.open({ screen: 'add', table: table.id })}
    >
      <Icon name="add-01" />Add row
    </button>
  </div>
</div>
{#each store.runs.filter((r, i) => i === 0 || r.state !== 'finished') as run (run.id)}
  <Progress {store} {run} />
{/each}
<div class="stack">
  {#if page.total || hasFilters}<Filters {store} />{/if}
  <div class="tools">
    <button
      type="button"
      id="run-toggle"
      class="pana-button pana-button--secondary pana-button--sm"
      aria-expanded={v.runOpen && !store.running}
      aria-controls={v.runOpen && !store.running ? 'run-setup' : undefined}
      disabled={store.viewer || !!store.busy || !!store.running}
      onclick={() => {
        v.runOpen = !v.runOpen;
        if (v.runOpen) v.columnsOpen = false;
      }}
    >
      Run <Icon name="arrow-down-01" />
    </button>
    {#if !store.viewer && v.runOpen && !store.running}<RunSetup {store} />{/if}
    <Columns {store} />
    <Export {store} />
    {#if store.runs.length}
      <details class="panel" bind:open={v.historyOpen}>
        <summary class="pana-button pana-button--secondary pana-button--sm" id="history">
          Run history
        </summary>
        {#if v.historyOpen}
          {@const spending = store.tableSpending}
          {#if spending?.spent}
            <p class="secondary">
              This table · {money(spending.spent)} this month (UTC){store.runs[0]?.mock
                ? ' · simulated'
                : ''}
              {#if spending.earlier}
                · {money(spending.earlier)} from earlier runs{/if}
              {#if spending.uncertain}
                · {money(spending.uncertain)} pending confirmation{/if}
            </p>
          {/if}
          <ul
            class="pana-list pana-list--divided pana-list--wrap"
            role="list"
            aria-label="Run history"
          >
            {#each store.runs as run (run.id)}
              <li class="pana-list__item">
                <div class="pana-list__content">
                  <span class="pana-list__title">
                    {run.column_name || 'Company search'} · #{run.id} · {run.state}
                  </span>
                  <span class="pana-list__description">{run.description}</span>
                  <span class="pana-list__description">
                    {progressText(run)}
                  </span>
                  <RunCost {run} />
                </div>
              </li>
            {/each}
          </ul>
        {/if}
      </details>
    {/if}
  </div>
  {#if v.selected.length && !store.viewer}
    <div class="toolbar">
      <span role="status">
        {v.selected.length} selected{table.kind === 'people' && page.matching > 100
          ? ' across pages'
          : ' on this page'}
      </span>
      {#if table.kind === 'people'}<BulkApproval {store} {email} />{/if}
      <button
        type="button"
        class="pana-button pana-button--secondary pana-button--sm"
        disabled={!!store.busy}
        onclick={() => {
          v.selected = [];
          problem = '';
        }}
      >
        Clear selection
      </button>
      <button
        id="remove-rows"
        type="button"
        class="pana-button pana-button--destructive pana-button--sm"
        disabled={!!store.busy}
        aria-busy={store.busy === 'remove'}
        onclick={remove}
      >
        Remove
      </button>
    </div>
  {/if}
  {#if problem}<p role="alert">{problem}</p>{/if}
  {#if !page.matching && !store.changing}
    <div class="pana-empty-state" role="status">
      <div class="pana-empty-state__text">
        <h2 class="pana-empty-state__title">{hasFilters ? 'No matching rows' : 'No rows yet'}</h2>
        <p class="pana-empty-state__description">
          {hasFilters
            ? 'Try another search or clear your filters.'
            : store.viewer
              ? 'Rows will appear here when an Editor adds them. Ask Pana “Which columns are in this table?”'
              : table.kind === 'companies'
                ? 'Ask Pana: Add Atlas at atlas.example to ' + table.name
                : 'Ask Pana: Add Alex to ' + table.name}
        </p>
      </div>
    </div>
  {/if}
  {#if store.changing && store.problem}
    <p role="status">Results unavailable.</p>
  {:else}
    {#if width >= 620}
      {#key visible.map((c) => c.id).join(',')}
        <div
          class="pana-table-scroll grid"
          id="grid"
          aria-busy={store.changing}
          role="region"
          aria-label="Rows in {table.name}"
        >
          <table
            aria-label="Rows in {table.name}"
            class="pana-table pana-table--hover"
            data-pana-table
            use:pana={['PanaTable']}
          >
            <thead>
              <tr>
                <th scope="col" data-key="select" data-width="48px">
                  <input
                    type="checkbox"
                    class="pana-checkbox"
                    aria-label="Select all rows on this page"
                    disabled={store.viewer || !page.items.length || store.changing || !!store.busy}
                    checked={!!page.items.length && onPage === page.items.length}
                    indeterminate={!!onPage && onPage < page.items.length}
                    onchange={(e) => select(page.items, e.currentTarget)}
                  />
                </th>
                {#if table.kind === 'people'}<th scope="col" data-key="approval" data-width="148px">
                    Approval
                  </th>{/if}
                {#each visible as col (col.id)}
                  <th
                    scope="col"
                    data-key={col.id}
                    data-width={col.type === 'work_email' ? '240px' : '1fr'}
                    data-min-width="168"
                    aria-sort={String(col.id) === v.sort
                      ? v.direction === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : undefined}
                  >
                    <button type="button" class="cell-link" onclick={() => sort(col)}>
                      {col.name}{#if String(col.id) === v.sort}<Icon
                          name={v.direction === 'asc' ? 'arrow-up-01' : 'arrow-down-01'}
                        />{/if}
                    </button>
                  </th>
                {:else}<th scope="col" data-width="1fr" data-key="open">Row</th>{/each}
              </tr>
            </thead>
            <tbody>
              {#each page.items as row (row.id)}
                <tr data-key={row.id} aria-selected={store.selectedIds.includes(row.id)}>
                  <td>{@render checkbox(row)}</td>
                  {#if table.kind === 'people'}
                    <td>
                      <div class="email-cell">
                        {#if row.approval}<ApprovalBadge approval={row.approval} />{/if}
                        {#if row.blocked}<span>Do not contact</span>{/if}
                        {#if !email || !visible.includes(email)}<EmailBadge
                            cell={email ? row.cells[email.id] : undefined}
                          />{/if}
                      </div>
                    </td>
                  {/if}
                  {#each visible as col, i (col.id)}
                    <td>
                      {#if col.id === name.id || (!visible.includes(name) && i === 0)}
                        <button
                          type="button"
                          id="row-{row.id}"
                          class="cell-link"
                          aria-label={openLabel(row, col)}
                          onclick={() =>
                            store.open({ screen: 'row', table: table.id, row: row.id })}
                        >
                          {@render value(row.cells[col.id], col)}
                        </button>
                        {@render match(row)}
                      {:else if col.builtin === 'profile_link' && link(row.cells[col.id]?.value ?? '')}
                        <a
                          class="pana-link pana-link--underline"
                          href={row.cells[col.id]?.value}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="View profile for {rowName(row, name)}"
                        >
                          View profile
                        </a>
                      {:else if col.builtin === 'company' && row.company?.row_id && table.company_table_id}
                        <button
                          class="cell-link"
                          id="company-{row.id}"
                          type="button"
                          onclick={() =>
                            store.open({
                              screen: 'row',
                              table: table.company_table_id!,
                              row: row.company!.row_id!,
                            })}
                        >
                          {row.company.name}
                        </button>
                      {:else}{@render value(row.cells[col.id], col)}{/if}
                    </td>
                  {:else}<td>
                      <button
                        type="button"
                        class="cell-link"
                        id="row-{row.id}"
                        onclick={() => store.open({ screen: 'row', table: table.id, row: row.id })}
                      >
                        Open row {row.id}
                      </button>
                    </td>{/each}
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/key}
    {:else if page.items.length}
      <ul
        class="pana-list pana-list--divided pana-list--wrap"
        role="list"
        aria-label="Rows"
        aria-busy={store.changing}
      >
        {#each page.items as row (row.id)}
          <li class="pana-list__item">
            <span class="pana-list__start">{@render checkbox(row)}</span>
            <span class="record mobile-row">
              <span class="pana-list__content">
                <button
                  type="button"
                  class="row-open"
                  id="row-{row.id}"
                  aria-label="Open {rowName(row, name)}"
                  aria-describedby={'row-details-' +
                    row.id +
                    (table.kind === 'people' ? ' row-status-' + row.id : '')}
                  onclick={() => store.open({ screen: 'row', table: table.id, row: row.id })}
                >
                  <span class="pana-list__title">{rowName(row, name)}</span>
                </button>
                <span class="mobile-details" id="row-details-{row.id}">
                  {#if table.kind === 'people'}<span class="pana-list__description">
                      {row.company?.name || 'No company'}
                    </span>
                    {#if row.approval}<span class="toolbar">
                        <ApprovalBadge approval={row.approval} />{#if row.blocked}<span>
                            Do not contact
                          </span>{/if}
                      </span>{/if}
                  {/if}
                  {@render match(row)}
                  {#if domain}<span class="pana-list__description">
                      {row.cells[domain.id]?.value}
                    </span>{/if}
                  {#each mobileResults as result (result.id)}
                    <span class="pana-list__description">
                      {result.name} · {@render value(row.cells[result.id], result)}
                    </span>
                  {/each}
                </span>
              </span>
              {#if table.kind === 'people'}<EmailBadge
                  id="row-status-{row.id}"
                  cell={email ? row.cells[email.id] : undefined}
                />{/if}
              <Icon name="arrow-right-01" />
            </span>
          </li>
        {/each}
      </ul>
    {/if}
    {#if totalPages > 1}
      <nav
        class="pana-pagination"
        aria-label="Pagination"
        data-pana-pagination
        data-pages={totalPages}
        data-page={current}
        use:pagination
      >
        <span class="pana-pagination__summary">
          {v.offset + 1}–{v.offset + page.items.length} of {page.matching}
        </span>
        <span class="pana-pagination__controls">
          <button
            type="button"
            class="pana-pagination__step"
            aria-label="Previous page"
            disabled={!v.offset}
          >
            <Icon name="arrow-left-01" />
          </button>
          <input
            class="pana-pagination__input"
            type="number"
            value={current}
            min="1"
            max={totalPages}
            aria-label="Page"
          />
          <span class="pana-pagination__total">of {totalPages}</span>
          <button
            type="button"
            class="pana-pagination__step"
            aria-label="Next page"
            disabled={!page.next}
          >
            <Icon name="arrow-right-01" />
          </button>
        </span>
      </nav>
    {/if}
  {/if}
</div>

<style>
  /* Keep adjacent rows comparable. Opening a row shows the complete value. */
  .value-preview {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 4;
    line-clamp: 4;
    overflow: hidden;
  }
</style>
