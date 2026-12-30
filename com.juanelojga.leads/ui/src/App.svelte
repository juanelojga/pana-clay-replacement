<script lang="ts">
  import Access from './screens/Access.svelte';
  import Contacts from './screens/Contacts.svelte';
  import Row from './screens/Row.svelte';
  import AddRow from './screens/AddRow.svelte';
  import Column from './screens/Column.svelte';
  import { onMount } from 'svelte';
  import type { Api } from './lib/api';
  import { Leads } from './lib/leads.svelte';
  import Confirm from './lib/Confirm.svelte';
  import Treg from './screens/Treg.svelte';
  import Tables from './screens/Tables.svelte';
  import NewTable from './screens/NewTable.svelte';
  import Table from './screens/Table.svelte';
  let { api }: { api: Api } = $props();
  // svelte-ignore state_referenced_locally
  const store = new Leads(api);
  const route = $derived(store.route);
  onMount(() => store.watch());
</script>

<div class="page" class:wide={route.screen === 'table'}>
  {#if store.problem || store.notice}
    <div class="pana-banner-frame" tabindex="-1" role={store.problem ? 'alert' : 'status'}>
      <div
        class="pana-banner"
        class:pana-banner--neutral={!!store.problem}
        class:pana-banner--info={!store.problem}
      >
        <div class="pana-banner__content">
          <div class={store.problem ? 'pana-banner__title' : 'pana-banner__description'}>
            {store.problem || store.notice}
          </div>
        </div>
        {#if store.problem}
          <div class="pana-banner__end">
            <button
              type="button"
              class="pana-button pana-button--secondary pana-button--sm"
              onclick={() => store.refresh()}
            >
              Try again
            </button>
          </div>
        {/if}
      </div>
    </div>
  {/if}
  {#if !store.ready}
    {#if !store.problem}
      <div class="loading" role="region" aria-busy="true" aria-label="Loading {route.screen}">
        {#each [0, 1, 2, 3] as i (i)}<div
            class="pana-skeleton"
            aria-hidden="true"
            style="--pana-skeleton-height: 32px; --pana-skeleton-index: {i}"
          ></div>{/each}
      </div>
    {/if}
  {:else if route.screen === 'tables'}
    <Tables {store} />
  {:else if route.screen === 'access' && store.access}
    <Access {store} />
  {:else if route.screen === 'contacts'}
    <Contacts {store} />
  {:else if route.screen === 'treg' && store.treg}
    <Treg {store} status={store.treg} />
  {:else if route.screen === 'new'}
    <NewTable {store} />
  {:else if route.screen === 'add'}
    <AddRow {store} />
  {:else if route.screen === 'column'}
    <Column {store} />
  {:else if route.screen === 'row' && store.row}
    <Row {store} />
  {:else if store.table}
    <Table {store} />
  {/if}
</div>
{#if store.decision}<Confirm decision={store.decision} />{/if}
