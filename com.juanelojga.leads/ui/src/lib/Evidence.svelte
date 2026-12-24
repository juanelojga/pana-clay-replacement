<script lang="ts">
  import { stateText } from './leads.svelte';
  import { dateLabel, display, link } from './values';
  import type { Cell, ColumnType } from './api';
  let { cell, type }: { cell: Cell; type: ColumnType } = $props();
</script>

<span class="pana-list__title evidence">
  {cell.state === 'done' ? display(cell, type) : stateText[cell.state]}
</span>
{#if cell.note}<span class="pana-list__description">{cell.note}</span>{/if}
{#if cell.source}
  <span class="pana-list__description">
    {#if link(cell.source)}<a
        class="pana-link pana-link--underline"
        href={cell.source}
        target="_blank"
        rel="noopener noreferrer"
      >
        {cell.source}
      </a>{:else}{cell.source}{/if}
  </span>
{/if}
{#if cell.date || cell.by_hand}
  <span class="pana-list__description">
    {cell.by_hand ? 'Changed by hand · ' : ''}<time datetime={cell.date}>
      {dateLabel(cell.date)}
    </time>
  </span>
{/if}
