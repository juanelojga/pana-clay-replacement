import '../../../vendor/pana-design-system/design/components/table/table.js';
import '../../../vendor/pana-design-system/design/components/textinput/textinput.js';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/svelte';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from './App.svelte';
import { createApi, HandlerError } from './lib/api';
import { Trick } from './dev/mock-sdk';
import { mockHost } from '../mock-host.mjs';
import '../../../vendor/pana-design-system/design/components/dropdown/dropdown.js';

let host: ReturnType<typeof mockHost>;
beforeEach(() => {
  if (!HTMLElement.prototype.showPopover) {
    HTMLElement.prototype.showPopover = function () {
      this.setAttribute('data-open', '');
    };
    HTMLElement.prototype.hidePopover = function () {
      this.removeAttribute('data-open');
    };
  }
  host = mockHost();
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  }
});
afterEach(() => {
  cleanup();
  host.close();
  localStorage.clear();
  history.replaceState(null, '', '/');
  vi.restoreAllMocks();
});
const setup = () => createApi(Trick({ id: 'test', invoke: host.invoke }));
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const click = async (name: string | RegExp) => {
  const control = await screen.findByRole('button', { name }, { timeout: 3000 });
  await waitFor(() =>
    expect(
      control.hasAttribute('disabled') || control.getAttribute('aria-disabled') === 'true',
    ).toBe(false),
  );
  return fireEvent.click(control);
};
const input = async (label: string, value: string) =>
  fireEvent.input(await screen.findByLabelText(label, {}, { timeout: 3000 }), {
    target: { value },
  });
it('keeps tables through a failed refresh and retries initial errors', async () => {
  const api = setup();
  await api.tableCreated({ name: 'Hospitals', kind: 'companies' });
  const list = vi.spyOn(api, 'listTables').mockRejectedValueOnce(new Error('offline'));
  render(App, { api });
  expect(screen.getByLabelText('Loading tables')).toBeTruthy();
  await click('Try again');
  expect(await screen.findByText('Hospitals')).toBeTruthy();
  list.mockRejectedValueOnce(new Error('offline'));
  document.dispatchEvent(new Event('visibilitychange'));
  expect(await screen.findByText(/refresh/)).toBeTruthy();
  expect(screen.getByText('Hospitals')).toBeTruthy();
  await click('Try again');
  await waitFor(() => expect(screen.queryByText(/refresh/)).toBeNull());
});
it('creates a table, keeping typed fields and focusing an invalid name', async () => {
  const api = setup();
  render(App, { api });
  await screen.findByText(/Ask Pana: Find 50/);
  await click('New table');
  expect(history.state.leads.screen).toBe('new');
  await input('Table name', '  ');
  await click('Create table');
  await screen.findByText('Enter a table name.');
  expect(document.activeElement).toBe(screen.getByLabelText('Table name'));
  await input('Table name', 'Hospitals');
  await click('Create table');
  expect(await screen.findByRole('heading', { name: 'Hospitals' }, { timeout: 3000 })).toBeTruthy();
  expect(history.state.leads.screen).toBe('table');
});
it('opens one delete confirmation with safe focus, cancels and guards the submit', async () => {
  const api = setup();
  await api.tableCreated({ name: 'Hospitals', kind: 'companies' });
  const remove = vi.spyOn(api, 'tableRemoved');
  render(App, { api });
  await click('Actions for Hospitals');
  await fireEvent.click(await screen.findByText('Delete'));
  const modal = within(await screen.findByRole('alertdialog'));
  expect(modal.getByText(/0 rows/)).toBeTruthy();
  expect(document.activeElement).toBe(modal.getByText('Cancel'));
  await fireEvent.click(modal.getByText('Cancel'));
  expect(remove).not.toHaveBeenCalled();
  await click('Actions for Hospitals');
  await fireEvent.click(await screen.findByText('Delete'));
  const yes = button('Delete table');
  await Promise.all([fireEvent.click(yes), fireEvent.click(yes)]);
  await screen.findByText(/No tables yet/);
  expect(remove).toHaveBeenCalledTimes(1);
});
it('shows the owner restriction without exposing data', async () => {
  const api = setup();
  vi.spyOn(api, 'listTables').mockRejectedValue(
    new HandlerError('Only the owner can use Pana Leads for now.'),
  );
  render(App, { api });
  await screen.findByText(/Only the owner/);
  expect(screen.queryByText('New table')).toBeNull();
});

it('confirms a search once before creating anything and keeps the draft on cancellation', async () => {
  const api = setup();
  const create = vi.spyOn(api, 'tableCreated');
  const start = vi.spyOn(api, 'companySearchStarted');
  render(App, { api });
  await click('New table');
  await fireEvent.click(await screen.findByLabelText('Find companies'));
  await input('Table name', 'Leads');
  await input('Companies to find', 'Hospital software in Texas');
  await click('Find companies');
  await click('Cancel');
  expect(create).not.toHaveBeenCalled();
  expect(start).not.toHaveBeenCalled();
  expect((screen.getByLabelText('Companies to find') as HTMLTextAreaElement).value).toBe(
    'Hospital software in Texas',
  );
  await click('Find companies');
  const confirm = await screen.findByRole('button', { name: 'Find 5 companies' });
  await Promise.all([fireEvent.click(confirm), fireEvent.click(confirm)]);
  await screen.findByRole('button', { name: 'Stop' }, { timeout: 3000 });
  expect(create).toHaveBeenCalledTimes(1);
  expect(start).toHaveBeenCalledTimes(1);
});

it('previews pasted rows, retains mapping after an error and imports once', async () => {
  const api = setup();
  render(App, { api });
  await click('New table');
  await fireEvent.click(await screen.findByLabelText('Paste rows'));
  await input('Table name', 'Clinics');
  await input('Rows with headings', 'Name\tDomain\tNotes\nAtlas\tatlas.example\tCare');
  await click('Create table and preview');
  await screen.findByText('atlas.example', {}, { timeout: 3000 });
  const notes = screen.getByLabelText('Map Notes') as HTMLSelectElement;
  await fireEvent.change(notes, { target: { value: 'skip' } });
  const finish = vi.spyOn(api, 'importFinished').mockRejectedValueOnce(new Error('offline'));
  await click('Import 1 row');
  await screen.findByText(/Couldn’t import/);
  expect(notes.value).toBe('skip');
  await click('Import 1 row');
  await screen.findByText(/Imported 1 row/);
  expect(finish).toHaveBeenCalledTimes(2);
  expect((await api.getTable({ id: 1 })).columns.length).toBe(2);
  expect((await api.listRuns({ table_id: 1 })).items).toHaveLength(0);
});

async function openTable() {
  const api = setup();
  await api.tableCreated({ name: 'Hospitals', kind: 'companies' });
  await api.rowAdded({ table_id: 1, values: '{"1":"Atlas","2":"atlas.example"}' });
  await api.rowAdded({ table_id: 1, values: '{"1":"North","2":"north.example"}' });
  render(App, { api });
  await click(/^Hospitals/);
  await screen.findByRole('heading', { name: 'Hospitals' }, { timeout: 3000 });
  return api;
}

it('shows selection scope, clears it on search, distinguishes empty from no match', async () => {
  await openTable();
  await fireEvent.click(screen.getByRole('checkbox', { name: 'Select Atlas' }));
  await screen.findByText(/1 selected on this page/);
  await input('Search rows', 'missing');
  await screen.findByText('No matching rows', {}, { timeout: 2000 });
  expect(screen.queryByText(/selected on this page/)).toBeNull();
  await click('Clear filters');
  await screen.findByText('Atlas');
});

it('keeps and corrects an invalid row through a failed save', async () => {
  const api = await openTable();
  await click('Add row');
  await input('Name', 'Pine');
  await input('Domain', 'atlas.example');
  await click('Save row');
  await screen.findByText('That domain is already in this table.');
  expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('Pine');
  await input('Domain', 'pine.example');
  await click('Save row');
  await screen.findByText('Pine', {}, { timeout: 3000 });
  expect((await api.getTable({ id: 1 })).table.rows).toBe(3);
});

it('creates a data column and preserves invalid drafts', async () => {
  const api = await openTable();
  await click('Add column');
  await input('Column name', 'name');
  await click('Save column');
  await screen.findByText('This table already has a column with that name.');
  await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Column name')));
  await input('Column name', 'Market');
  await click('Save column');
  await screen.findByRole('columnheader', { name: 'Market' }, { timeout: 3000 });
  expect((await api.getTable({ id: 1 })).columns.at(-1)?.name).toBe('Market');
});

it('edits a row in place, keeps failed changes and moves in the current order', async () => {
  const api = await openTable();
  await click('Name');
  await waitFor(
    () =>
      expect(screen.getAllByRole('button', { name: /Open / })[0].textContent).toContain('Atlas'),
    { timeout: 3000 },
  );
  await click('Open Atlas');
  await click('Edit Domain');
  await input('Domain', 'north.example');
  await click('Save value');
  await screen.findByText('That domain is already in this table.');
  expect((screen.getByLabelText('Domain') as HTMLInputElement).value).toBe('north.example');
  await input('Domain', 'new.example');
  await click('Save value');
  await screen.findByText('new.example', {}, { timeout: 3000 });
  expect((await api.getRow({ id: 1 })).row.cells[1].value).toBe('new.example');
  await click('Next row');
  await screen.findByRole('heading', { name: 'North' }, { timeout: 3000 });
  expect(history.state.leads.row).toBe(2);
  await click('Previous row');
  await screen.findByRole('heading', { name: 'Atlas' }, { timeout: 3000 });
  await click('Remove row');
  await click('Remove 1 row');
  await screen.findByRole('heading', { name: 'Hospitals' }, { timeout: 3000 });
  expect(screen.queryByText('Atlas')).toBeNull();
}, 20000);

it('recovers from a deleted row deep link with a notice', async () => {
  const api = setup();
  history.replaceState(null, '', '/?row=222');
  render(App, { api });
  await screen.findByText('That row no longer exists.');
  await screen.findByText('No tables yet');
});

it('moves and hides columns without dragging and applies a filter', async () => {
  const api = await openTable();
  await fireEvent.click(screen.getByText('Columns'));
  await click('Move Domain earlier');
  await waitFor(
    () => expect(screen.getAllByRole('columnheader')[1].textContent).toContain('Domain'),
    { timeout: 3000 },
  );
  await waitFor(() => expect(button('Hide Domain').getAttribute('aria-disabled')).toBe('false'));
  await click('Hide Domain');
  await screen.findByRole('button', { name: 'Show Domain' }, { timeout: 3000 });
  expect((await api.getTable({ id: 1 })).columns[0].hidden).toBe(true);
  await click('Filters and sort');
  await click('Add filter');
  await fireEvent.change(screen.getByLabelText('Column 1'), { target: { value: '1' } });
  await input('Value 1', 'Atlas');
  await click('Apply filters and sort');
  await waitFor(() => expect(screen.queryByText('North')).toBeNull(), { timeout: 3000 });
  expect(button('Open Atlas')).toBeTruthy();
}, 15000);

it('refreshes and asks for a new decision when the table changes during delete', async () => {
  const api = setup();
  await api.tableCreated({ name: 'Clinics', kind: 'companies' });
  const remove = vi.spyOn(api, 'tableRemoved');
  render(App, { api });
  await click('Actions for Clinics');
  await fireEvent.click(await screen.findByText('Delete'));
  await screen.findByRole('alertdialog');
  await api.rowAdded({ table_id: 1, values: '{"1":"Atlas","2":"atlas.example"}' });
  await click('Delete table');
  await screen.findByText(/The table changed/);
  expect(remove).not.toHaveBeenCalled();
  await screen.findByText(/1 row · 2 columns/);
  await click('Actions for Clinics');
  await fireEvent.click(await screen.findByText('Delete'));
  const modal = within(await screen.findByRole('alertdialog'));
  expect(modal.getByText(/1 row,/)).toBeTruthy();
  await click('Cancel');
  expect(remove).not.toHaveBeenCalled();
});
it('stops and resumes only the work that is left', async () => {
  const api = setup();
  await api.tableCreated({ name: 'Search', kind: 'companies' });
  await api.companySearchStarted({
    table_id: 1,
    description: 'software',
    max_rows: 5,
    try_treg: false,
    expected_cost: 0,
  });
  render(App, { api });
  await click(/^Search Companies/);
  await click('Stop');
  await screen.findByText(/Stopped · 0 of 5 done · 5 rows left/, {}, { timeout: 3000 });
  const resume = vi.spyOn(api, 'runResumed');
  await click('Resume');
  await click('Cancel');
  expect(resume).not.toHaveBeenCalled();
  await click('Resume');
  await click('Resume 5 rows');
  await screen.findByText(/Running · 0 of 5 done · 5 rows left/, {}, { timeout: 3000 });
  expect((await api.listRuns({ table_id: 1 })).items).toHaveLength(1);
}, 10000);

function popToTables() {
  const state = { leads: { screen: 'tables' } };
  history.replaceState(state, '');
  window.dispatchEvent(new PopStateEvent('popstate', { state }));
}
it('keeps a preview with its existing table without locking New table', async () => {
  const api = setup();
  render(App, { api });
  await click('New table');
  await fireEvent.click(await screen.findByLabelText('Paste rows'));
  await input('Table name', 'Partners');
  await input('Rows with headings', 'Domain,Name,Team\npine.example,Pine,Care');
  await click('Create table and preview');
  const field = await screen.findByLabelText('Map Team', {}, { timeout: 3000 });
  await fireEvent.change(field, { target: { value: 'skip' } });
  popToTables();
  await click('New table');
  const title = (await screen.findByLabelText('Table name')) as HTMLInputElement;
  expect(title.disabled).toBe(false);
  expect(title.value).toBe('');
  popToTables();
  await click(/^Partners/);
  await click('Import');
  expect(
    ((await screen.findByLabelText('Map Team', {}, { timeout: 3000 })) as HTMLSelectElement).value,
  ).toBe('skip');
  await click('Import 1 row');
  await screen.findByText(/Imported 1 row/);
  expect((await api.listTables()).items).toHaveLength(1);
}, 15000);

it('retains filter drafts after dismissing and reopening the sheet', async () => {
  await openTable();
  await click('Filters and sort');
  await click('Add filter');
  await input('Value 1', 'Atlas');
  (screen.getByRole('dialog') as HTMLDialogElement).close();
  await click('Filters and sort');
  expect((screen.getByLabelText('Value 1') as HTMLInputElement).value).toBe('Atlas');
});

it('drops invisible selections after an edited row no longer matches', async () => {
  await openTable();
  await input('Search rows', 'Atlas');
  await waitFor(() => expect(screen.queryByText('North')).toBeNull(), { timeout: 3000 });
  await fireEvent.click(screen.getByRole('checkbox', { name: 'Select Atlas' }));
  await click('Open Atlas');
  await click('Edit Name');
  await input('Name', 'Pine');
  await click('Save value');
  await screen.findByRole('heading', { name: 'Pine' }, { timeout: 3000 });
  await click('Edit Domain');
  await input('Domain', 'pine.example');
  await click('Save value');
  await screen.findByText('pine.example', {}, { timeout: 3000 });
  window.dispatchEvent(
    new PopStateEvent('popstate', { state: { leads: { screen: 'table', table: 1 } } }),
  );
  await screen.findByText('No matching rows', {}, { timeout: 3000 });
  expect(screen.queryByText(/selected on this page/)).toBeNull();
  expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull();
}, 15000);

it('hides rows returned for a previous search until a failed query is retried', async () => {
  const api = await openTable();
  vi.spyOn(api, 'listRows').mockRejectedValueOnce(new Error('offline'));
  await input('Search rows', 'Atlas');
  await screen.findByText(/load these results/, {}, { timeout: 3000 });
  expect(screen.queryByRole('checkbox', { name: 'Select North' })).toBeNull();
  await click('Try again');
  await screen.findByRole('checkbox', { name: 'Select Atlas' }, { timeout: 3000 });
  expect(screen.queryByText('North')).toBeNull();
}, 10000);
it('opens a deep link beyond the first page without fetching every page', async () => {
  const api = setup();
  await api.tableCreated({ name: 'Schools', kind: 'people' });
  const { import_id } = await api.importStarted({ table_id: 1 });
  const text = 'Name\n' + Array.from({ length: 205 }, (_, i) => 'Contact ' + (i + 1)).join('\n');
  await api.importChunkAdded({ import_id, position: 0, text });
  await api.importFinished({ import_id, mapping: '[{"column_id":1}]', dedupe_by: '' });
  const list = vi.spyOn(api, 'listRows');
  history.replaceState(null, '', '/?row=202');
  render(App, { api });
  await screen.findByText('202 of 205', {}, { timeout: 3000 });
  expect(list).toHaveBeenCalledTimes(1);
  await click('Next row');
  await screen.findByRole('heading', { name: 'Contact 203' }, { timeout: 3000 });
}, 10000);

it('points duplicate import mappings to the repeated destination', async () => {
  const api = await openTable();
  await click('Import');
  await fireEvent.click(await screen.findByLabelText('Paste rows', {}, { timeout: 3000 }));
  await input('Rows with headings', 'Name,Domain,Notes\nPine,pine.example,Test');
  await click('Preview rows');
  const map = await screen.findByLabelText('Map Notes', {}, { timeout: 3000 });
  await fireEvent.change(map, { target: { value: '1' } });
  await click('Import 1 row');
  await screen.findByText('Map each table column once.');
  await waitFor(() => expect(document.activeElement).toBe(map));
  expect(map.getAttribute('aria-describedby')).toBe('map-2-status');
  expect((await api.getTable({ id: 1 })).table.rows).toBe(2);
}, 10000);

it('locks removal before the final check and sends one event', async () => {
  const api = await openTable();
  const remove = vi.spyOn(api, 'rowsRemoved');
  const previous = api.listRows;
  let release!: () => void;
  const hold = new Promise<void>((resolve) => (release = resolve));
  vi.spyOn(api, 'listRows').mockImplementationOnce(async (input) => {
    await hold;
    return previous(input);
  });
  await fireEvent.click(screen.getByRole('checkbox', { name: 'Select Atlas' }));
  await click('Remove');
  await click('Remove 1 row');
  try {
    expect(button('Remove').hasAttribute('disabled')).toBe(true);
    await fireEvent.click(button('Remove'));
    expect(screen.queryByRole('alertdialog')).toBeNull();
  } finally {
    release();
  }
  await waitFor(() => expect(screen.queryByText('Atlas')).toBeNull(), { timeout: 3500 });
  expect(remove).toHaveBeenCalledTimes(1);
}, 10000);

it('checks an uncertain search before permitting a retry and retains the original draft', async () => {
  const api = setup();
  const start = vi.spyOn(api, 'companySearchStarted').mockRejectedValueOnce(new Error('timeout'));
  vi.spyOn(api, 'listRuns').mockRejectedValueOnce(new Error('timeout'));
  render(App, { api });
  await click('New table');
  await fireEvent.click(await screen.findByLabelText('Find companies'));
  await input('Table name', 'Partners');
  await input('Companies to find', 'Health software');
  await click('Find companies');
  await click('Find 5 companies');
  await screen.findByText(/Could not check whether/);
  expect(screen.queryByText('Use a new table')).toBeNull();
  await click('Check search status');
  await screen.findByText(/No search started/);
  expect((screen.getByLabelText('Companies to find') as HTMLInputElement).value).toBe(
    'Health software',
  );
  expect(start).toHaveBeenCalledTimes(1);
  await click('Find companies');
  await click('Find 5 companies');
  await screen.findByRole('button', { name: 'Stop' }, { timeout: 3000 });
  expect((await api.listTables()).items).toHaveLength(1);
}, 12000);

it('points a new-column conflict at the offending heading', async () => {
  await openTable();
  await click('Import');
  await fireEvent.click(await screen.findByLabelText('Paste rows', {}, { timeout: 3000 }));
  await input('Rows with headings', 'Domain,Notes,Name\npine.example,Test,Pine');
  await click('Preview rows');
  const name = await screen.findByLabelText('Map Name', {}, { timeout: 3000 });
  await fireEvent.change(name, { target: { value: 'new' } });
  await click('Import 1 row');
  await screen.findByText('This table already has a column with that name.');
  await waitFor(() => expect(document.activeElement).toBe(name));
}, 10000);

it('discovers a search that succeeded despite an interrupted response', async () => {
  const api = setup();
  const send = api.companySearchStarted;
  const start = vi.spyOn(api, 'companySearchStarted').mockImplementationOnce(async (payload) => {
    await send(payload);
    throw new Error('disconnected');
  });
  render(App, { api });
  await click('New table');
  await fireEvent.click(await screen.findByLabelText('Find companies'));
  await input('Table name', 'Providers');
  await input('Companies to find', 'Electronic health records');
  await click('Find companies');
  await click('Find 5 companies');
  await screen.findByRole('button', { name: 'Stop' }, { timeout: 3000 });
  expect(start).toHaveBeenCalledTimes(1);
  expect((await api.listRuns({ table_id: 1 })).items).toHaveLength(1);
}, 12000);

it('keeps the failed search when a different search from chat prevents retry', async () => {
  const api = setup();
  const send = api.companySearchStarted;
  vi.spyOn(api, 'companySearchStarted').mockRejectedValueOnce(new Error('offline'));
  render(App, { api });
  await click('New table');
  await fireEvent.click(await screen.findByLabelText('Find companies'));
  await input('Table name', 'Clinics');
  await input('Companies to find', 'Health software');
  await input('Maximum companies', '7');
  await click('Find companies');
  await click('Find 7 companies');
  await screen.findByText("Couldn't save. Check your connection and try again.");
  await send({
    table_id: 1,
    description: 'Accounting software',
    max_rows: 7,
    try_treg: false,
    expected_cost: 0,
  });
  await click('Find companies');
  await click('Find 7 companies');
  await screen.findByText(
    'This table already has a run in progress. Stop it or wait for it to finish.',
  );
  expect((screen.getByLabelText('Companies to find') as HTMLInputElement).value).toBe(
    'Health software',
  );
  expect((screen.getByLabelText('Maximum companies') as HTMLInputElement).value).toBe('7');
  expect((await api.listRuns({ table_id: 1 })).items).toHaveLength(1);
}, 12000);

it('keeps the search when the response is lost and chat got there first with another description', async () => {
  const api = setup();
  const send = api.companySearchStarted;
  vi.spyOn(api, 'companySearchStarted').mockImplementationOnce(async (payload) => {
    await send({ ...payload, description: 'Textile mills' });
    throw new Error('disconnected');
  });
  render(App, { api });
  await click('New table');
  await fireEvent.click(await screen.findByLabelText('Find companies'));
  await input('Table name', 'Trial');
  await input('Companies to find', 'Metal workers');
  await click('Find companies');
  await click('Find 5 companies');
  await screen.findByText(
    'This table already has a run in progress. Stop it or wait for it to finish.',
  );
  expect((screen.getByLabelText('Companies to find') as HTMLInputElement).value).toBe(
    'Metal workers',
  );
  expect((screen.getByLabelText('Maximum companies') as HTMLInputElement).value).toBe('5');
  expect((await api.listRuns({ table_id: 1 })).items).toHaveLength(1);
}, 12000);
