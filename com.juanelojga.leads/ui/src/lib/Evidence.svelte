<script lang="ts">
  import { stateText } from './leads.svelte';
  import { dateLabel, display, link, money } from './values';
  import type { Cell, ColumnType } from './api';
  import EmailBadge from './EmailBadge.svelte';
  let { cell, type }: { cell: Cell; type: ColumnType } = $props();
  const email = $derived(type === 'work_email');
  const others = $derived(cell.candidates?.filter((c) => c.email !== cell.value) ?? []);
  const selected = $derived(cell.candidates?.find((c) => c.email === cell.value));
</script>

{#snippet source(url: string)}
  {#if link(url)}<a
      class="pana-link pana-link--underline"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
    >
      {url}
    </a>{:else}{url}{/if}
{/snippet}
{#if email}
  <div class="toolbar">
    {#if cell.value}<span class="pana-list__title evidence">{cell.value}</span>{/if}
    <EmailBadge {cell} />
  </div>
{:else}
  <span class="pana-list__title evidence">
    {#if type === 'link' && cell.state === 'done'}{@render source(cell.value)}
    {:else}{cell.state === 'done' ? display(cell, type) : stateText[cell.state]}{/if}
  </span>
{/if}
{#if cell.company_match}
  <span class="pana-list__description">
    {cell.company_match === 'candidate'
      ? 'Candidate · Check every requirement against the search brief.'
      : 'Confirmed match'}
  </span>
  {#each cell.checks ?? [] as check, i (i)}
    <span class="pana-list__description">
      {check.criterion} · {check.met ? 'Supported' : 'Unconfirmed'} · {check.evidence}
      {@render source(check.source)}
    </span>
  {/each}
{/if}
{#if cell.note}<span class="pana-list__description">{cell.note}</span>{/if}
{#if cell.source}
  <span class="pana-list__description">
    {#if selected}{selected.published ? 'Published' : 'Inferred'} ·
    {/if}{@render source(cell.source)}
  </span>
{/if}
{#if cell.provider || (email && cell.email_status)}
  <span class="pana-list__description">
    {(cell.provider || (cell.by_hand ? 'Entered by hand' : 'Pana')) +
      (email || cell.cost ? ' · ' + money(cell.cost ?? 0) + (cell.cost ? ' total' : '') : '')}
  </span>
{/if}
{#if cell.date || cell.by_hand}
  <span class="pana-list__description">
    {cell.by_hand ? 'Changed by hand · ' : ''}<time datetime={cell.date}>
      {dateLabel(cell.date)}
    </time>
  </span>
{/if}
{#if cell.facts_used?.length}
  <div class="alternatives">
    <span class="pana-list__description">Facts used</span>
    <ul class="pana-list pana-list--divided pana-list--wrap" role="list" aria-label="Facts used">
      {#each cell.facts_used as fact (fact.id)}
        <li class="pana-list__item">
          <div class="pana-list__content">
            <span class="pana-list__title">{fact.column} · {fact.value}</span>
            <span class="pana-list__description">
              <time datetime={fact.date}>{dateLabel(fact.date)}</time> · {@render source(
                fact.source,
              )}
            </span>
          </div>
        </li>
      {/each}
    </ul>
  </div>
{/if}
{#if others.length}
  <div class="alternatives">
    <span class="pana-list__description">
      {cell.value ? 'Other candidates' : 'Candidates tried'}
    </span>
    <ul
      class="pana-list pana-list--divided pana-list--wrap"
      role="list"
      aria-label="Other candidates"
    >
      {#each others as other, i (i)}
        <li class="pana-list__item">
          <div class="pana-list__content">
            <span class="pana-list__title">{other.email}</span>
            <span class="pana-list__description">
              {other.published ? 'Published' : 'Inferred'} · {@render source(other.source)}
            </span>
          </div>
        </li>
      {/each}
    </ul>
  </div>
{/if}

<style>
  .alternatives {
    margin-block-start: var(--pana-space-3);
  }
</style>
