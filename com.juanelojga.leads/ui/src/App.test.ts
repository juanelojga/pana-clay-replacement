import '../../../vendor/pana-design-system/design/components/tokenizer/tokenizer.js';
import '../../../vendor/pana-design-system/design/components/fileinput/fileinput.js';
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

it.each(['Back', 'Paste rows'])(
  'keeps a pending CSV read and the file controls across %s',
  async (exit) => {
    const api = setup();
    render(App, { api });
    await click('New table');
    await input('Table name', 'Medical partners');
    await fireEvent.click(screen.getByLabelText('Import CSV'));
    let finish!: (bytes: ArrayBuffer) => void;
    const pending = new Promise<ArrayBuffer>((resolve) => (finish = resolve));
    const read = vi.fn(() => pending);
    const file = Object.assign(new File(['csv'], 'partners.csv'), { arrayBuffer: read });
    await fireEvent.change(screen.getByLabelText(/CSV file/), { target: { files: [file] } });
    expect(button('Reading…').hasAttribute('disabled')).toBe(true);
    const rows = new TextEncoder().encode('Domain\npartner.example').buffer;
    if (exit === 'Back') {
      popToTables();
      await screen.findByRole('button', { name: 'New table' });
      finish(rows);
      await click('New table');
    } else {
      await fireEvent.click(screen.getByLabelText('Paste rows'));
      await input('Rows with headings', 'Domain\nother.example');
      await fireEvent.click(screen.getByLabelText('Import CSV'));
      expect(button('Reading…').hasAttribute('disabled')).toBe(true);
      finish(rows);
    }
    await screen.findByRole('button', { name: 'Remove partners.csv' });
    await click('Create table and preview');
    await screen.findByText('partner.example', {}, { timeout: 3000 });
    expect(read).toHaveBeenCalledTimes(1);
    await click('Remove partners.csv');
    expect(screen.queryByText('partner.example')).toBeNull();
    expect(document.activeElement).toBe(screen.getByLabelText(/CSV file/));
  },
  12000,
);

it('ignores a late CSV read after the file is removed and replaced', async () => {
  const api = setup();
  render(App, { api });
  await click('New table');
  await input('Table name', 'Clinics');
  await fireEvent.click(screen.getByLabelText('Import CSV'));
  const picker = screen.getByLabelText(/CSV file/);
  let finish!: (bytes: ArrayBuffer) => void;
  const slow = new Promise<ArrayBuffer>((resolve) => (finish = resolve));
  const file = (name: string, read: Promise<ArrayBuffer>) =>
    Object.assign(new File(['csv'], name), { arrayBuffer: () => read });
  await fireEvent.change(picker, { target: { files: [file('old.csv', slow)] } });
  await fireEvent.click(screen.getByLabelText('Paste rows'));
  await fireEvent.click(screen.getByLabelText('Import CSV'));
  await click('Remove old.csv');
  expect(button('Create table and preview').hasAttribute('disabled')).toBe(false);
  const contents = (name: string) =>
    new TextEncoder().encode('Name,Domain\n' + name + ',' + name + '.example').buffer;
  await fireEvent.change(screen.getByLabelText(/CSV file/), {
    target: { files: [file('new.csv', Promise.resolve(contents('New')))] },
  });
  await screen.findByRole('button', { name: 'Remove new.csv' });
  finish(contents('Old'));
  await click('Create table and preview');
  await screen.findByText('New.example', {}, { timeout: 3000 });
  expect(screen.queryByText('Old.example')).toBeNull();
}, 10000);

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

it('includes the visible cell in the open button name when Name is hidden', async () => {
  await openTable();
  await fireEvent.click(screen.getByText('Columns'));
  await click('Hide Name');
  await screen.findByRole('button', { name: 'Show Name' }, { timeout: 3000 });
  const open = button(/Open Atlas.*atlas\.example/);
  expect(open.textContent?.trim()).toBe('atlas.example');
  await fireEvent.click(open);
  await screen.findByRole('heading', { name: 'Atlas' }, { timeout: 3000 });
}, 12000);

it('reserves form submission for Save while navigating and editing a row', async () => {
  await openTable();
  expect(button('Open Atlas').getAttribute('type')).toBe('button');
  await click('Open Atlas');
  await click('Edit Domain');
  expect(button('Save value').getAttribute('type')).toBe('submit');
  for (const action of ['Cancel', 'Next row', 'Remove row']) {
    expect(button(action).getAttribute('type')).toBe('button');
  }
  await input('Domain', 'draft.example');
  await click('Cancel');
  expect(screen.getByText('atlas.example')).toBeTruthy();
  expect(screen.queryByText('draft.example')).toBeNull();
});

it('keeps CSV and paste previews tied to their own rows and mappings', async () => {
  const api = await openTable();
  await click('Import');
  await fireEvent.click(await screen.findByLabelText('Paste rows'));
  await input('Rows with headings', 'Domain,Category\npasted.example,Health');
  await click('Preview rows');
  await fireEvent.change(await screen.findByLabelText('Map Category', {}, { timeout: 3000 }), {
    target: { value: 'skip' },
  });
  await fireEvent.click(screen.getByLabelText('Import CSV'));
  expect(screen.queryByText('pasted.example')).toBeNull();
  expect(screen.queryByText('Import 1 row')).toBeNull();
  const file = Object.assign(new File(['csv'], 'vendors.csv'), {
    arrayBuffer: async () =>
      new TextEncoder().encode('Domain,Category\nuploaded.example,Research').buffer,
  });
  await fireEvent.change(screen.getByLabelText(/CSV file/), { target: { files: [file] } });
  await click('Preview rows');
  await screen.findByText('uploaded.example', {}, { timeout: 3000 });
  expect((screen.getByLabelText('Map Category') as HTMLSelectElement).value).toBe('new');
  await fireEvent.click(screen.getByLabelText('Paste rows'));
  expect(screen.getByText('pasted.example')).toBeTruthy();
  expect((screen.getByLabelText('Map Category') as HTMLSelectElement).value).toBe('skip');
  await fireEvent.click(screen.getByLabelText('Import CSV'));
  expect(button('Remove vendors.csv')).toBeTruthy();
  expect(screen.getByText('uploaded.example')).toBeTruthy();
  expect((screen.getByLabelText('Map Category') as HTMLSelectElement).value).toBe('new');
  await fireEvent.click(screen.getByLabelText('Paste rows'));
  await click('Import 1 row');
  await screen.findByText('Imported 1 row', {}, { timeout: 3000 });
  expect((await api.getTable({ id: 1 })).columns).toHaveLength(2);
  expect((await api.getRow({ id: 3 })).row.cells[1].value).toBe('pasted.example');
}, 15000);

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
it('restores the unsent rows after Back without creating a table', async () => {
  const api = setup();
  const create = vi.spyOn(api, 'tableCreated');
  render(App, { api });
  await click('New table');
  await fireEvent.click(await screen.findByLabelText('Paste rows'));
  await input('Table name', 'Suppliers');
  const rows = 'Domain,Name\noak.example,Oak';
  await input('Rows with headings', rows);
  popToTables();
  await click('New table');
  expect(((await screen.findByLabelText('Table name')) as HTMLInputElement).value).toBe(
    'Suppliers',
  );
  expect((screen.getByLabelText('Rows with headings') as HTMLTextAreaElement).value).toBe(rows);
  expect(create).not.toHaveBeenCalled();
});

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

it.each(['Row', 'Table'])(
  'requires fresh approval if chat changes a row during removal from %s',
  async (screenName) => {
    const api = await openTable();
    const remove = vi.spyOn(api, 'rowsRemoved');
    if (screenName === 'Row') await click('Open Atlas');
    else await fireEvent.click(screen.getByRole('checkbox', { name: 'Select Atlas' }));
    const action = screenName === 'Row' ? 'Remove row' : 'Remove';
    await click(action);
    await screen.findByRole('alertdialog');
    await api.cellEdited({ row_id: 1, column_id: 1, value: 'Atlas Health' });
    await click('Remove 1 row');
    await screen.findByText(/changed.*[Rr]eview/, {}, { timeout: 3000 });
    expect(remove).not.toHaveBeenCalled();
    expect(screen.getAllByText('Atlas Health').length).toBeGreaterThan(0);
    await click(action);
    const confirm = within(await screen.findByRole('alertdialog'));
    expect(confirm.getByText(/Atlas Health/)).toBeTruthy();
    expect(confirm.getByText(/atlas\.example/)).toBeTruthy();
    expect(document.activeElement).toBe(confirm.getByText('Cancel'));
    await click('Cancel');
    expect(remove).not.toHaveBeenCalled();
  },
  15000,
);

it('keeps the whole selection if chat edits it after the final browser check', async () => {
  const api = await openTable();
  const remove = api.rowsRemoved;
  vi.spyOn(api, 'rowsRemoved').mockImplementationOnce(async (request) => {
    // Browsers blur the opener when the pending request disables it.
    (document.activeElement as HTMLElement).blur();
    await api.cellEdited({ row_id: 2, column_id: 2, value: 'changed.example' });
    return remove(request);
  });
  await fireEvent.click(screen.getByRole('checkbox', { name: 'Select all rows on this page' }));
  await click('Remove');
  await click('Remove 2 rows');
  await screen.findByText(/selection changed/, {}, { timeout: 4000 });
  await screen.findByText('changed.example', {}, { timeout: 3000 });
  expect(button('Open Atlas')).toBeTruthy();
  expect(screen.getByText('2 selected on this page')).toBeTruthy();
  expect(document.activeElement).toBe(button('Remove'));
}, 12000);

it('keeps unsaved edits and pending research until removal is approved', async () => {
  const api = await researchTable();
  const { id } = await api.columnAdded({
    table_id: 1,
    name: 'Fit',
    type: 'fit_score',
    settings: '{"ideal_customer":"Hospitals"}',
    only_run_if: '',
  });
  await api.columnSaved({ id });
  await api.runStarted({
    column_id: id,
    scope: 'test',
    row_ids: '[]',
    redo: false,
    expected_rows: 5,
    expected_cost: 0,
  });
  const remove = vi.spyOn(api, 'rowsRemoved');
  render(App, { api });
  await click(/^Hospitals/);
  await click('Open Atlas');
  await click('Edit Domain');
  await click('Remove row');
  const unchanged = await screen.findByRole('alertdialog');
  expect(unchanged.textContent).not.toMatch(/unsaved edit/);
  await fireEvent.click(within(unchanged).getByRole('button', { name: 'Cancel' }));
  await input('Domain', 'pending.example');
  await click('Remove row');
  const dialog = await screen.findByRole('alertdialog');
  expect(dialog.textContent).toMatch(/1 unsaved edit/);
  expect(dialog.textContent).toMatch(/pending research/);
  await fireEvent(dialog, new Event('cancel'));
  expect((screen.getByLabelText('Domain') as HTMLInputElement).value).toBe('pending.example');
  popToTable();
  await fireEvent.click(await screen.findByRole('checkbox', { name: 'Select Atlas' }));
  await click('Remove');
  const confirm = await screen.findByRole('alertdialog');
  expect(confirm.textContent).toMatch(/1 unsaved edit/);
  expect(confirm.textContent).toMatch(/pending research/);
  await click('Cancel');
  expect(remove).not.toHaveBeenCalled();
  expect((await api.listRuns({ table_id: 1 })).items[0].left).toBe(5);
  await click('Open Atlas');
  await screen.findByDisplayValue('pending.example', {}, { timeout: 3000 });
  popToTable();
  await click('Remove');
  await click('Remove 1 row');
  await waitFor(() => expect(screen.queryByText('Atlas')).toBeNull(), { timeout: 3000 });
  expect(remove).toHaveBeenCalledTimes(1);
  expect((await api.listRuns({ table_id: 1 })).items[0].left).toBe(4);
}, 20000);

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

it('duplicates in a single dialog, keeps the name on failure and restores focus', async () => {
  const api = setup();
  await api.tableCreated({ name: 'Hospitals', kind: 'companies' });
  render(App, { api });
  await click('Actions for Hospitals');
  await fireEvent.click(await screen.findByText('Duplicate'));
  expect(document.querySelectorAll('dialog[open]')).toHaveLength(1);
  const copy = vi.spyOn(api, 'tableDuplicated').mockRejectedValueOnce(new Error('offline'));
  await input('New table name', 'Hospitals v2');
  await click('Duplicate table');
  await screen.findByText(/Couldn't duplicate/);
  expect((screen.getByLabelText('New table name') as HTMLInputElement).value).toBe('Hospitals v2');
  expect(document.activeElement).toBe(screen.getByLabelText('New table name'));
  const submit = button('Duplicate table');
  await Promise.all([fireEvent.click(submit), fireEvent.click(submit)]);
  await screen.findByText('Hospitals v2', {}, { timeout: 3000 });
  expect(copy).toHaveBeenCalledTimes(2);
  expect(document.querySelectorAll('dialog[open]')).toHaveLength(0);
  expect(document.activeElement).toBe(button('Actions for Hospitals'));
});

const choose = async (label: string, value: string) =>
  fireEvent.change(await screen.findByLabelText(label, {}, { timeout: 3000 }), {
    target: { value },
  });
function popToTable() {
  const state = { leads: { screen: 'table', table: 1 } };
  history.replaceState(state, '');
  window.dispatchEvent(new PopStateEvent('popstate', { state }));
}
it('restores a local AI draft, focuses invalid questions and choices, and saves once', async () => {
  const api = await openTable();
  const add = vi.spyOn(api, 'columnAdded');
  const commit = vi.spyOn(api, 'columnSaved');
  await click('Add column');
  await input('Column name', 'Market');
  await choose('Column type', 'ai');
  await click('Save');
  await screen.findByText('Write the question Pana should answer.');
  await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Question')));
  await input('Question', 'Where is {Name}?');
  await choose('Kind of answer', 'choice');
  await input('Choices', 'North');
  await fireEvent.keyDown(screen.getByLabelText('Choices'), { key: 'Enter' });
  await click('Save');
  await screen.findByText('Add at least two choices.');
  await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Choices')));
  await input('Choices', 'South');
  await choose('Only run if', '1');
  await choose('Condition', 'is_not_empty');
  popToTable();
  await fireEvent.click(await screen.findByText('Columns', {}, { timeout: 3000 }));
  expect(screen.queryByRole('columnheader', { name: 'Market' })).toBeNull();
  await click('Edit Market');
  await screen.findByDisplayValue('Where is {Name}?', {}, { timeout: 3000 });
  expect(screen.getByRole('button', { name: 'Remove North' })).toBeTruthy();
  expect((screen.getByLabelText('Choices') as HTMLInputElement).value).toBe('South');
  const save = button('Save');
  await Promise.all([fireEvent.click(save), fireEvent.click(save)]);
  await screen.findByRole('columnheader', { name: 'Market' }, { timeout: 4000 });
  expect(add).toHaveBeenCalledTimes(3);
  expect(commit).toHaveBeenCalledTimes(1);
  expect((await api.getTable({ id: 1 })).columns.at(-1)).toMatchObject({
    name: 'Market',
    draft: false,
    settings: { answer: 'choice', choices: ['North', 'South'] },
    only_run_if: { column_id: 1, op: 'is_not_empty' },
  });
  expect((await api.listRuns({ table_id: 1 })).items).toHaveLength(0);
  await click('Add row');
  await screen.findByLabelText('Name', {}, { timeout: 3000 });
  expect(screen.queryByLabelText('Market')).toBeNull();
}, 18000);

it('opens a fit draft created in chat and retains its settings on a failed save', async () => {
  const api = await openTable();
  const draft = await api.columnAdded({
    table_id: 1,
    name: 'Match',
    type: 'fit_score',
    settings: '{"ideal_customer":"Clinics"}',
    only_run_if: '',
  });
  document.dispatchEvent(new Event('visibilitychange'));
  await fireEvent.click(screen.getByText('Columns'));
  await click('Edit Match');
  await screen.findByDisplayValue('Clinics', {}, { timeout: 3000 });
  await input('Ideal customer', '');
  await click('Save');
  await screen.findByText('Describe your ideal customer.');
  await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Ideal customer')));
  await input('Ideal customer', 'Private clinics');
  vi.spyOn(api, 'columnSaved').mockRejectedValueOnce(new Error('offline'));
  await click('Save');
  await screen.findByText(/Couldn't save the column/);
  expect(screen.getByDisplayValue('Private clinics')).toBeTruthy();
  await click('Save');
  await screen.findByRole('columnheader', { name: 'Match' }, { timeout: 4000 });
  expect((await api.getTable({ id: 1 })).columns.at(-1)).toMatchObject({
    id: draft.id,
    draft: false,
    settings: { ideal_customer: 'Private clinics' },
  });
  await click('Open Atlas');
  await click('Edit Match');
  await choose('Match', 'Maybe');
  await click('Save value');
  await screen.findByText(/Changed by hand/, {}, { timeout: 3000 });
}, 18000);

async function researchTable() {
  const api = setup();
  await api.tableCreated({ name: 'Hospitals', kind: 'companies' });
  const { import_id } = await api.importStarted({ table_id: 1 });
  const text =
    'Name,Domain\n' +
    ['Atlas', 'North', 'Pine', 'West', 'River', 'Apex']
      .map((n) => n + ',' + n.toLowerCase() + '.example')
      .join('\n');
  await api.importChunkAdded({ import_id, position: 0, text });
  await api.importFinished({
    import_id,
    mapping: '[{"column_id":1},{"column_id":2}]',
    dedupe_by: '',
  });
  return api;
}

async function addScore(ideal = 'Hospitals') {
  const api = await researchTable();
  await api.columnAdded({
    table_id: 1,
    name: 'Hospital fit',
    type: 'fit_score',
    settings: JSON.stringify({ ideal_customer: ideal }),
    only_run_if: '',
  });
  await api.columnSaved({ id: 3 });
  await api.cellEdited({ row_id: 1, column_id: 3, value: 'Maybe' });
  render(App, { api });
  await click(/^Hospitals/);
  await click('Run');
  await choose('Scope', 'all');
  return api;
}

it('previews selected and all rows with skip counts, cancels and starts just once', async () => {
  const api = await addScore();
  const start = vi.spyOn(api, 'runStarted');
  await screen.findByText(/5 rows to run/);
  await fireEvent.click(screen.getByLabelText('Select Atlas'));
  await fireEvent.click(screen.getByLabelText('Select North'));
  await choose('Scope', 'selected');
  await screen.findByText(/1 row to run/);
  await fireEvent.click(screen.getByLabelText('Redo'));
  await click('Review run');
  const modal = within(await screen.findByRole('alertdialog'));
  expect(modal.getByText('Run “Hospital fit” on 1 row?')).toBeTruthy();
  expect(modal.getByText(/1 skipped.*1 Changed by hand.*No treg cost/)).toBeTruthy();
  expect(document.querySelectorAll('dialog[open]')).toHaveLength(1);
  expect(document.activeElement).toBe(modal.getByText('Cancel'));
  await click('Cancel');
  expect(start).not.toHaveBeenCalled();
  await click('Review run');
  const yes = await screen.findByRole('button', { name: 'Run 1 row' });
  await Promise.all([fireEvent.click(yes), fireEvent.click(yes)]);
  await screen.findByText('Queued', {}, { timeout: 4000 });
  expect(start).toHaveBeenCalledTimes(1);
  expect(start).toHaveBeenCalledWith({
    column_id: 3,
    scope: 'selected',
    row_ids: expect.stringMatching(/^\{"ids":\[1,2\],"revision":"[0-9a-f]+"\}$/),
    redo: true,
    expected_rows: 1,
    expected_cost: 0,
  });
  await host.invoke('work_claimed', { run_id: 1, limit: 1 });
  document.dispatchEvent(new Event('visibilitychange'));
  await screen.findByText('Working', {}, { timeout: 3000 });
  await click('Stop');
  await screen.findByText(/Stopped .*1 row left/, {}, { timeout: 3000 });
  expect(screen.queryByText('Working')).toBeNull();
  await click('Resume');
  await click('Resume 1 row');
  await screen.findByText('Queued', {}, { timeout: 4000 });
  expect((await api.listRuns({ table_id: 1 })).items.length).toBe(1);
}, 20000);

it('gets fresh approval when the confirmed count changes', async () => {
  const api = await addScore();
  const start = vi.spyOn(api, 'runStarted');
  await click('Review run');
  await api.cellEdited({ row_id: 2, column_id: 3, value: 'Fit' });
  await click('Run 5 rows');
  await screen.findByText(/The count changed/, {}, { timeout: 4000 });
  expect(document.querySelectorAll('dialog[open]')).toHaveLength(1);
  expect(button('Run 4 rows')).toBeTruthy();
  expect((await api.listRuns({ table_id: 1 })).items).toHaveLength(0);
  await click('Run 4 rows');
  await screen.findByText(/0 of 4 done/, {}, { timeout: 4000 });
  expect(start.mock.calls.map(([data]) => data.expected_rows)).toEqual([5, 4]);
}, 15000);

it('checks for committed work after a lost start reply', async () => {
  const api = await addScore();
  const send = api.runStarted;
  const start = vi.spyOn(api, 'runStarted').mockImplementationOnce(async (data) => {
    await send(data);
    throw new Error('lost');
  });
  const check = vi.spyOn(api, 'listRuns');
  await click('Review run');
  await click('Run 5 rows');
  await screen.findByText(/0 of 5 done/, {}, { timeout: 4000 });
  expect(check).toHaveBeenCalled();
  expect(start).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('Review run')).toBeNull();
}, 15000);

it('requires fresh approval when different rows still add up to five, and restores focus', async () => {
  const api = await addScore();
  await click('Review run');
  await api.cellEdited({ row_id: 1, column_id: 3, value: '' });
  await api.cellEdited({ row_id: 2, column_id: 3, value: 'No fit' });
  await click('Run 5 rows');
  await screen.findByText(/The rows changed/, {}, { timeout: 4000 });
  expect((await api.listRuns({ table_id: 1 })).items).toHaveLength(0);
  expect(document.querySelectorAll('dialog[open]')).toHaveLength(1);
  await click('Cancel');
  await waitFor(() => expect(document.activeElement).toBe(button('Review run')));
  expect((await api.listRuns({ table_id: 1 })).items).toHaveLength(0);
}, 15000);

it('keeps scope and Redo if an unacknowledged start fails after navigating away', async () => {
  const api = await addScore();
  let reject!: (value: Error) => void;
  const missed = vi.spyOn(api, 'runStarted').mockImplementationOnce(
    () =>
      new Promise((_, r) => {
        reject = r;
      }),
  );
  await fireEvent.click(screen.getByLabelText('Redo'));
  await click('Review run');
  await click('Run 5 rows');
  await waitFor(() => expect(missed).toHaveBeenCalled());
  await click('Open Atlas');
  await screen.findByRole('heading', { name: 'Atlas' }, { timeout: 3000 });
  reject(new Error('offline'));
  await screen.findByText(/Could not confirm the run/, {}, { timeout: 3000 });
  popToTable();
  await screen.findByLabelText('Scope', {}, { timeout: 3000 });
  expect((screen.getByLabelText('Scope') as HTMLSelectElement).value).toBe('all');
  expect((screen.getByLabelText('Redo') as HTMLInputElement).checked).toBe(true);
  expect((await api.listRuns({ table_id: 1 })).items).toHaveLength(0);
}, 16000);

it('blocks retry while run status is uncertain, then permits a new review', async () => {
  const api = await addScore();
  const start = vi.spyOn(api, 'runStarted').mockRejectedValueOnce(new Error('offline'));
  await click('Review run');
  const check = vi.spyOn(api, 'listRuns').mockRejectedValueOnce(new Error('offline'));
  await click('Run 5 rows');
  await screen.findByText(/Could not check the run/, {}, { timeout: 4000 });
  expect(button('Review run').hasAttribute('disabled')).toBe(true);
  expect(start).toHaveBeenCalledTimes(1);
  expect(check).toHaveBeenCalledTimes(1);
  await click('Try again');
  await click('Review run');
  expect(check).toHaveBeenCalledTimes(2);
  await click('Run 5 rows');
  await screen.findByText(/0 of 5 done/, {}, { timeout: 4000 });
}, 18000);

it('tests an AI draft, shows all five answers and sources on Column, then saves', async () => {
  const api = await researchTable();
  render(App, { api });
  await click(/^Hospitals/);
  await click('Add column');
  await input('Column name', 'Public hospitals');
  await choose('Column type', 'ai');
  await input('Question', 'Does {Name} serve public hospitals?');
  await choose('Kind of answer', 'yes_no');
  const start = vi.spyOn(api, 'runStarted');
  await click('Test on 5 rows');
  await screen.findByText(/public hospitals\?” 0 skipped/, {}, { timeout: 3000 });
  await click('Cancel');
  await waitFor(() => expect(document.activeElement).toBe(button('Test on 5 rows')));
  expect(start).not.toHaveBeenCalled();
  expect((await api.getTable({ id: 1 })).columns.at(-1)?.draft).toBe(true);
  expect(screen.getByDisplayValue('Does {Name} serve public hospitals?')).toBeTruthy();
  await click('Test on 5 rows');
  await click('Run 5 rows');
  await screen.findByRole('button', { name: /Testing.*0 of 5/ }, { timeout: 4000 });
  await host.invoke('work_claimed', { run_id: 1, limit: 5 });
  const answers = [1, 2, 3, 4, 5].map((n) => ({
    work_id: n,
    value: 'Yes',
    source: 'https://clinic' + n + '.example/about',
    note: 'Listed on site ' + n,
    not_found: false,
  }));
  await host.invoke('answers_saved', { run_id: 1, answers: JSON.stringify(answers) });
  document.dispatchEvent(new Event('visibilitychange'));
  await screen.findByText(/Finished .*5 of 5 done/, {}, { timeout: 4000 });
  const results = within(screen.getByRole('list', { name: 'Test answers' }));
  expect(results.getAllByRole('listitem')).toHaveLength(5);
  expect(results.getAllByText('Yes')).toHaveLength(5);
  expect(results.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(
    answers.map((a) => a.source),
  );
  await fireEvent.click(screen.getByLabelText('Redo previous answers'));
  popToTable();
  await fireEvent.click(await screen.findByText('Columns', {}, { timeout: 3000 }));
  await click('Edit Public hospitals');
  const redo = await screen.findByLabelText('Redo previous answers', {}, { timeout: 3000 });
  expect((redo as HTMLInputElement).checked).toBe(true);
  await click('Save');
  await screen.findByRole('columnheader', { name: 'Public hospitals' }, { timeout: 4000 });
  expect(screen.getAllByText('Yes')).toHaveLength(5);
  await click('Open North');
  await screen.findByText('Listed on site 2', {}, { timeout: 3000 });
  expect(screen.getByRole('link', { name: answers[1].source }).getAttribute('href')).toBe(
    answers[1].source,
  );
  expect(document.querySelector('time[datetime]')).toBeTruthy();
}, 25000);

it('keeps a run setup when navigating to a row and back', async () => {
  await addScore();
  await fireEvent.click(screen.getByLabelText('Redo'));
  await click('Open Atlas');
  await screen.findByRole('heading', { name: 'Atlas' }, { timeout: 3000 });
  popToTable();
  const scope = (await screen.findByLabelText('Scope', {}, { timeout: 3000 })) as HTMLSelectElement;
  expect(scope.value).toBe('all');
  expect((screen.getByLabelText('Redo') as HTMLInputElement).checked).toBe(true);
}, 13000);

it('does not remove a column renamed from chat during confirmation', async () => {
  const api = await openTable();
  const settings = '{"question":"Hospitals?","answer":"yes_no"}';
  const { id } = await api.columnAdded({
    table_id: 1,
    name: 'Public',
    type: 'ai',
    settings,
    only_run_if: '',
  });
  const remove = vi.spyOn(api, 'columnRemoved');
  document.dispatchEvent(new Event('visibilitychange'));
  await fireEvent.click(screen.getByText('Columns'));
  await click('Edit Public');
  await click('Remove column');
  const modal = within(await screen.findByRole('alertdialog'));
  await api.columnChanged({ id, name: 'Private', settings, only_run_if: '' });
  await fireEvent.click(modal.getByRole('button', { name: 'Remove column' }));
  await screen.findByText(/column changed/, {}, { timeout: 3000 });
  expect(remove).not.toHaveBeenCalled();
}, 12000);

it('shows current research states on phones as work progresses', async () => {
  const api = await researchTable();
  const { id } = await api.columnAdded({
    table_id: 1,
    name: 'Public',
    type: 'ai',
    settings: '{"question":"Hospitals?","answer":"yes_no"}',
    only_run_if: '',
  });
  await api.columnSaved({ id });
  await api.runStarted({
    column_id: id,
    scope: 'test',
    row_ids: '[]',
    redo: false,
    expected_rows: 5,
    expected_cost: 0,
  });
  await host.invoke('work_claimed', { run_id: 1, limit: 1 });
  vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(320);
  render(App, { api });
  await click(/^Hospitals/);
  const rows = within(await screen.findByRole('list', { name: 'Rows' }, { timeout: 3000 }));
  expect(rows.getByText('Working')).toBeTruthy();
  expect(rows.getAllByText('Queued')).toHaveLength(4);
  const atlas = rows.getByRole('button', { name: 'Open Atlas', description: /Public · Working/ });
  expect(atlas.textContent?.trim()).toBe('Atlas');
  expect(atlas.getAttribute('aria-describedby')).toBe(
    rows.getByText('Working').closest('[id]')?.id,
  );
  expect(
    rows.getByRole('button', { name: 'Open North', description: /Public · Queued/ }),
  ).toBeTruthy();
}, 12000);

it('merges chat changes into untouched fields and preserves conflicts for a decision', async () => {
  const api = await openTable();
  const initial = { question: 'Hospitals?', answer: 'yes_no' };
  const { id } = await api.columnAdded({
    table_id: 1,
    name: 'Public',
    type: 'ai',
    settings: JSON.stringify(initial),
    only_run_if: '',
  });
  document.dispatchEvent(new Event('visibilitychange'));
  await fireEvent.click(screen.getByText('Columns'));
  await click('Edit Public');
  await input('Column name', 'Local name');
  const condition = { column_id: 1, op: 'is', value: 'Atlas' };
  const change = async (question: string) => {
    await api.columnChanged({
      id,
      name: 'Public',
      settings: JSON.stringify({ ...initial, question }),
      only_run_if: JSON.stringify(condition),
    });
    document.dispatchEvent(new Event('visibilitychange'));
  };
  await change('Schools?');
  await screen.findByDisplayValue('Schools?', {}, { timeout: 3000 });
  expect(screen.getByDisplayValue('Local name')).toBeTruthy();
  expect((screen.getByLabelText('Only run if') as HTMLSelectElement).value).toBe('1');
  await input('Question', 'Local question?');
  await change('Clinics?');
  await screen.findByText(/changed in chat/, {}, { timeout: 3000 });
  expect(screen.getByDisplayValue('Local question?')).toBeTruthy();
  expect(button('Test on 5 rows').hasAttribute('disabled')).toBe(true);
  expect(button('Save').hasAttribute('disabled')).toBe(true);
  popToTable();
  await fireEvent.click(await screen.findByText('Columns', {}, { timeout: 3000 }));
  await click('Edit Public');
  await click('Use chat changes');
  expect(screen.getByDisplayValue('Clinics?')).toBeTruthy();
  await click('Test on 5 rows');
  await click('Cancel');
  expect((await api.getTable({ id: 1 })).columns.at(-1)).toMatchObject({
    name: 'Local name',
    settings: { question: 'Clinics?' },
    only_run_if: condition,
  });
  expect((await api.listRuns({ table_id: 1 })).items).toHaveLength(0);
}, 18000);

it('confirms the original instructions and catches a changed input while resuming', async () => {
  const api = await addScore('Hospitals.');
  await click('Review run');
  await click('Run 5 rows');
  await click('Stop');
  await screen.findByText(/Stopped .*5 rows left/, {}, { timeout: 3000 });
  await api.columnChanged({
    id: 3,
    name: 'New score',
    settings: '{"ideal_customer":"Clinics"}',
    only_run_if: '',
  });
  await api.cellEdited({ row_id: 2, column_id: 3, value: 'Fit' });
  document.dispatchEvent(new Event('visibilitychange'));
  await screen.findByText(/Stopped .*4 rows left/, {}, { timeout: 3000 });
  await click('Resume');
  const modal = within(await screen.findByRole('alertdialog'));
  expect(modal.getByText('Resume Hospital fit?')).toBeTruthy();
  expect(modal.getByText(/Original request “Hospitals\.” Pana/)).toBeTruthy();
  await api.cellEdited({ row_id: 3, column_id: 1, value: 'Updated' });
  const resume = vi.spyOn(api, 'runResumed');
  await click('Resume 4 rows');
  await screen.findByText(/The run changed/, {}, { timeout: 3000 });
  expect(resume).not.toHaveBeenCalled();
  await click('Resume');
  expect(
    within(await screen.findByRole('alertdialog')).getByText(/now named “New score”/),
  ).toBeTruthy();
  await click('Resume 4 rows');
  await screen.findByText(/Running .*4 rows left/, {}, { timeout: 3000 });
  expect(screen.queryByText(/The run changed/)).toBeNull();
  expect(resume).toHaveBeenCalledOnce();
}, 18000);

it('rejects a changed row between the last refresh and the resume event', async () => {
  const api = await addScore();
  await click('Review run');
  await click('Run 5 rows');
  await click('Stop');
  await screen.findByText(/Stopped .*5 rows left/, {}, { timeout: 3000 });
  await click('Resume');
  const list = api.listRows;
  vi.spyOn(api, 'listRows').mockImplementationOnce(async (input) => {
    await api.cellEdited({ row_id: 2, column_id: 1, value: 'Just changed' });
    return list(input);
  });
  await click('Resume 5 rows');
  await screen.findByText(/The run changed/, {}, { timeout: 4000 });
  expect((await api.listRuns({ table_id: 1 })).items[0].state).toBe('stopped');
}, 15000);

it('keeps a selected run draft when chat started a different selection after a lost reply', async () => {
  const api = await addScore();
  await fireEvent.click(screen.getByLabelText('Select North'));
  await choose('Scope', 'selected');
  await screen.findByText(/1 row to run/);
  const send = api.runStarted;
  vi.spyOn(api, 'runStarted').mockImplementationOnce(async (input) => {
    const other = await api.runPreview({ ...input, row_ids: '[3]' });
    await send({ ...input, row_ids: other.reviewed_rows });
    throw new Error('lost');
  });
  await click('Review run');
  await click('Run 1 row');
  await screen.findByText(/Another run started/, {}, { timeout: 4000 });
  await click('Stop');
  await screen.findByText(/Stopped .*1 row left/, {}, { timeout: 3000 });
  const scope = (await screen.findByLabelText('Scope', {}, { timeout: 3000 })) as HTMLSelectElement;
  expect(scope.value).toBe('selected');
  expect((screen.getByLabelText('Select North') as HTMLInputElement).checked).toBe(true);
}, 16000);

it('keeps keyboard focus when chat updates the available choices', async () => {
  const api = await openTable();
  const settings = (second: string) =>
    JSON.stringify({ question: 'Color?', answer: 'choice', choices: ['Blue', second] });
  const { id } = await api.columnAdded({
    name: 'Color',
    table_id: 1,
    type: 'ai',
    settings: settings('Red'),
    only_run_if: '',
  });
  document.dispatchEvent(new Event('visibilitychange'));
  await fireEvent.click(screen.getByText('Columns'));
  await click('Edit Color');
  const choices = await screen.findByLabelText('Choices', {}, { timeout: 3000 });
  await waitFor(() => expect(document.activeElement?.id).toBe('screen-heading'));
  choices.focus();
  const change = async (second: string) => {
    await api.columnChanged({ id, name: 'Color', settings: settings(second), only_run_if: '' });
    document.dispatchEvent(new Event('visibilitychange'));
    await screen.findByRole('button', { name: 'Remove ' + second }, { timeout: 3000 });
  };
  await change('Green');
  expect(document.activeElement).toBe(choices);
  button('Remove Blue').focus();
  await change('Yellow');
  expect(document.activeElement).toBe(button('Remove Blue'));
  button('Remove Yellow').focus();
  await change('Purple');
  expect(document.activeElement).toBe(choices);
}, 12000);

it('counts failed rows as processed in the bar while reporting outcomes separately', async () => {
  const api = await addScore();
  await click('Review run');
  await click('Run 5 rows');
  await screen.findByText(/0 of 5 done/, {}, { timeout: 4000 });
  const [run] = (await api.listRuns({ table_id: 1 })).items;
  vi.spyOn(api, 'listRuns').mockResolvedValue({
    ok: true,
    items: [{ ...run, state: 'finished', done: 3, failed: 2, left: 0, stalled: false }],
  });
  document.dispatchEvent(new Event('visibilitychange'));
  await screen.findByText(/Finished .*3 of 5 done, 2 failed/, {}, { timeout: 4000 });
  expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('5');
  expect(screen.getByText('5 / 5')).toBeTruthy();
}, 14000);

const limits = { monthly_budget: 20, max_per_run: 5, max_per_check: 0.005, max_per_lookup: 0.03 };
const field = (label: string) => screen.getByLabelText(label) as HTMLInputElement;

it('confirms installed verification before sending and keeps the masked field on Cancel', async () => {
  const api = setup();
  const status = api.tregStatus;
  vi.spyOn(api, 'tregStatus').mockImplementation(async () => ({
    ...(await status()),
    mock: false,
  }));
  const connect = vi.spyOn(api, 'tregConnected');
  render(App, { api });
  await click('Treg');
  await input('Token', 'mock-private');
  await click('Connect');
  const prompt = await screen.findByRole('alertdialog');
  expect(prompt.textContent).toMatch(/treg.to.*balance.*Backstage/);
  expect(prompt.textContent).not.toContain('mock-private');
  expect(connect).not.toHaveBeenCalled();
  await click('Cancel');
  expect(field('Token').value).toBe('mock-private');
  expect(field('Token').type).toBe('password');
  await click('Connect');
  await click('Verify and connect');
  await screen.findByText('Connected');
  expect(connect).toHaveBeenCalledOnce();
  expect(screen.queryByLabelText('Token')).toBeNull();
});

it('opens treg, retries privately, and disconnects only after one confirmation', async () => {
  const api = setup();
  const connect = vi.spyOn(api, 'tregConnected');
  const disconnect = vi.spyOn(api, 'tregDisconnected');
  render(App, { api });
  await click('Treg');
  expect(screen.getByLabelText('Loading treg')).toBeTruthy();
  await screen.findByText('Not connected');
  expect(field('Token').type).toBe('password');
  expect(field('Monthly budget').value).toBe('');
  await input('Monthly budget', '20');
  for (const [secret, problem] of [
    ['denied-123', 'treg did not accept that token. Check it in treg and paste it again.'],
    ['mock-unreachable', "Couldn't reach treg. Try again in a minute."],
  ]) {
    await input('Token', secret);
    const submit = button('Connect');
    await Promise.all([fireEvent.click(submit), fireEvent.click(submit)]);
    await screen.findByText(problem);
    expect(field('Token').value).toBe('');
    expect(field('Monthly budget').value).toBe('20');
    await waitFor(() => expect(document.activeElement).toBe(field('Token')));
    expect(document.body.innerHTML + JSON.stringify(history.state) + location.href).not.toContain(
      secret,
    );
  }
  await input('Token', 'mock-private');
  await click('Connect');
  await screen.findByText('Connected');
  expect(screen.getByText('$25.00')).toBeTruthy();
  expect(screen.getByText(/paid runs cannot start/i)).toBeTruthy();
  expect(connect).toHaveBeenCalledTimes(3);
  expect(screen.queryByLabelText('Token')).toBeNull();
  expect(document.body.innerHTML + JSON.stringify(history.state) + location.href).not.toContain(
    'mock-private',
  );
  await click('Disconnect');
  const decision = within(await screen.findByRole('alertdialog'));
  expect(decision.getByText('Disconnect treg?')).toBeTruthy();
  expect(
    decision.getByText(
      /Paid runs pause and emails found from now on stay Probable.*research.*without treg/,
    ),
  ).toBeTruthy();
  await fireEvent.click(decision.getByText('Cancel'));
  expect(disconnect).not.toHaveBeenCalled();
  await click('Disconnect');
  await fireEvent.click(
    within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Disconnect' }),
  );
  await screen.findByLabelText('Token');
  expect(disconnect).toHaveBeenCalledTimes(1);
  expect((await api.tregStatus()).connected).toBe(false);
});

it('sets all four treg limits offline and keeps an invalid draft at the affected field', async () => {
  const api = setup();
  history.replaceState(null, '', '/?treg=1');
  render(App, { api });
  await input('Monthly budget', '20');
  await input('Maximum per run', '5');
  await input('Maximum per email check', '0.0000011');
  await input('Maximum per lookup', '0.03');
  await click('Save limits');
  await screen.findByText('Use at most six decimal places.');
  expect(field('Maximum per email check').value).toBe('0.0000011');
  await waitFor(() => expect(document.activeElement).toBe(field('Maximum per email check')));
  await input('Maximum per email check', '0.000001');
  await input('Maximum per lookup', '6');
  await click('Save limits');
  await screen.findByText('The maximum per lookup cannot be more than the maximum per run.');
  await waitFor(() => expect(document.activeElement).toBe(field('Maximum per lookup')));
  await input('Maximum per lookup', '0.03');
  await click('Save limits');
  await waitFor(async () =>
    expect((await api.tregStatus()).limits).toEqual({ ...limits, max_per_check: 0.000001 }),
  );
  await screen.findByText('$20.00');
});

it('keeps last known treg amounts on outage and offers reconnection on refusal', async () => {
  const api = setup();
  await api.tregLimitsSet(limits);
  await api.tregConnected({ token: 'mock' });
  const current = await api.tregStatus();
  vi.spyOn(api, 'tregStatus')
    .mockResolvedValueOnce({
      ...current,
      problem: 'unreachable',
      spent: 0.007,
      reserved: 3,
      left: 16.993,
    })
    .mockResolvedValueOnce({ ...current, problem: 'token' });
  render(App, { api });
  await click('Treg');
  await screen.findByText(/couldn.t reach treg/i);
  for (const amount of ['$25.00', '$0.007', '$3.00', '$16.993'])
    expect(screen.getByText(amount)).toBeTruthy();
  await click('Try again');
  await screen.findByText(/no longer accepts the token/);
  expect(field('Token').value).toBe('');
});

const switchName = 'If Pana finds nothing, try treg';
const gapSwitch = () => screen.getByRole('switch', { name: switchName }) as HTMLInputElement;
const person = {
  name: 'Sam Sample',
  role: 'CTO',
  profile_link: 'https://atlas.example/sam',
  source: 'https://atlas.example/team',
};
async function peopleTable(count = 1) {
  const api = setup();
  await api.tableCreated({ name: 'Clinics', kind: 'companies' });
  await api.rowAdded({ table_id: 1, values: '{"1":"Atlas","2":"atlas.example"}' });
  await api.columnAdded({
    table_id: 1,
    name: 'Leaders',
    type: 'find_people',
    settings: JSON.stringify({ titles: ['CTO'], max_people: count }),
    only_run_if: '',
  });
  await api.columnSaved({ id: 3 });
  await api.runStarted({
    column_id: 3,
    scope: 'all',
    row_ids: '[]',
    redo: false,
    expected_rows: 1,
    expected_cost: 0,
  });
  await host.invoke('work_claimed', { run_id: 1, limit: 5 });
  const people = Array.from({ length: count }, (_, i) =>
    i ? { ...person, name: 'Jo Sample ' + i, profile_link: '' } : person,
  );
  expect(
    (
      await host.invoke('answers_saved', {
        run_id: 1,
        answers: JSON.stringify([{ work_id: 1, people }]),
      })
    ).ok,
  ).toBe(true);
  return api;
}

it('adds Find people with titles, a condition and a limit, then opens the linked table', async () => {
  const api = await openTable();
  await click('Add column');
  await input('Column name', 'Leaders');
  await choose('Column type', 'find_people');
  expect(screen.queryByRole('option', { name: 'Work email' })).toBeNull();
  expect(gapSwitch().disabled).toBe(true);
  expect(gapSwitch().checked).toBe(false);
  expect(document.getElementById('try-treg-label')?.textContent?.trim()).toBe(
    switchName + ' · Off',
  );
  expect(screen.getByText('Connect treg to use this')).toBeTruthy();
  await input('Job titles', 'CTO');
  await fireEvent.keyDown(field('Job titles'), { key: 'Enter' });
  await input('Job titles', 'Head of IT');
  await choose('Only run if', '1');
  await input('Value', 'Atlas');
  await input('People per company', '12');
  await click('Save');
  await screen.findByText('Ask for 1 to 10 people per company.');
  expect(field('Job titles').value).toBe('Head of IT');
  await input('People per company', '2');
  await click('Save');
  await click('View people');
  await screen.findByRole('heading', { name: 'Hospitals people' }, { timeout: 3000 });
  const column = (await api.getTable({ id: 1 })).columns.at(-1)!;
  expect(column.settings).toEqual({
    titles: ['CTO', 'Head of IT'],
    max_people: 2,
    try_treg: false,
  });
  expect(column.only_run_if).toEqual({ column_id: 1, op: 'is', value: 'Atlas' });
  await click('Add column');
  await choose('Column type', 'work_email');
  expect(screen.queryByRole('option', { name: 'Find people' })).toBeNull();
  expect(gapSwitch().disabled).toBe(true);
}, 12000);

it('prices Work email checks and lookups separately and asks again after a price change', async () => {
  const api = await peopleTable(2);
  await api.tregConnected({ token: 'mock' });
  await api.tregLimitsSet(limits);
  const start = vi.spyOn(api, 'runStarted');
  render(App, { api });
  await click(/^Clinics people/);
  await click('Add column');
  await input('Column name', 'Work email');
  await choose('Column type', 'work_email');
  expect(gapSwitch().checked).toBe(false);
  await fireEvent.click(gapSwitch());
  await click('Test on 5 rows');
  const review = within(await screen.findByRole('alertdialog', {}, { timeout: 3000 }));
  expect(review.getByText('Run “Work email” on 2 people?')).toBeTruthy();
  expect(review.getByText(/8 email checks at up to \$0.005 each/)).toBeTruthy();
  expect(review.getByText(/2 lookups at up to \$0.03 each/)).toBeTruthy();
  expect(review.getByText(/\$20.00 of this month's budget is left/)).toBeTruthy();
  await api.tregLimitsSet({ ...limits, max_per_lookup: 0.04 });
  await click('Run for up to $0.10');
  await screen.findByText(/The cost changed/, {}, { timeout: 4000 });
  expect((await api.listRuns({ table_id: 2 })).items).toHaveLength(0);
  await click('Run for up to $0.12');
  await screen.findByText(/0 of 2 done/, {}, { timeout: 4000 });
  expect(start.mock.calls.map(([request]) => request.expected_cost)).toEqual([0.1, 0.12]);
  expect((await api.tregStatus()).reserved).toBe(0.12);
}, 15000);

it('can clear an earlier paid choice in a saved draft after disconnect', async () => {
  const api = setup();
  await api.tregConnected({ token: 'mock' });
  render(App, { api });
  await click('New table');
  await fireEvent.click(await screen.findByLabelText('Find companies'));
  await input('Table name', 'Draft');
  await input('Companies to find', 'Clinics');
  await fireEvent.click(gapSwitch());
  expect(gapSwitch().checked).toBe(true);
  popToTables();
  await screen.findByRole('button', { name: 'New table' });
  await api.tregDisconnected();
  await click('New table');
  await screen.findByText(/Turn this off/);
  expect(gapSwitch().disabled).toBe(false);
  await fireEvent.click(gapSwitch());
  expect(gapSwitch().disabled).toBe(true);
  expect(field('Companies to find').value).toBe('Clinics');
  await click('Find companies');
  expect((await screen.findByRole('alertdialog')).textContent).toContain('No treg cost.');
});

it('reviews the company lookup budget again without creating two tables', async () => {
  const api = setup();
  await api.tregConnected({ token: 'mock' });
  await api.tregLimitsSet(limits);
  const create = vi.spyOn(api, 'tableCreated');
  const start = vi.spyOn(api, 'companySearchStarted');
  render(App, { api });
  await click('New table');
  await fireEvent.click(await screen.findByLabelText('Find companies'));
  await input('Table name', 'Search');
  await input('Companies to find', 'Hospital software in Texas');
  expect(gapSwitch().checked).toBe(false);
  await fireEvent.click(gapSwitch());
  await click('Find companies');
  const first = within(await screen.findByRole('alertdialog'));
  expect(first.getByText(/5 lookups at up to \$0.03 each/)).toBeTruthy();
  await api.tregLimitsSet({ ...limits, max_per_lookup: 0.05 });
  await click('Run for up to $0.15');
  await screen.findByText(/The cost changed/, {}, { timeout: 3000 });
  await click('Run for up to $0.25');
  await screen.findByRole('button', { name: 'Stop' }, { timeout: 4000 });
  expect(start.mock.calls.at(-1)?.[0]).toMatchObject({ try_treg: true, expected_cost: 0.25 });
  expect(create).toHaveBeenCalledTimes(1);
}, 12000);

async function addEmail(api: ReturnType<typeof setup>) {
  const { id } = await api.columnAdded({
    table_id: 2,
    type: 'work_email',
    name: 'Work email',
    settings: '{}',
    only_run_if: '',
  });
  await api.columnSaved({ id });
  return id;
}
const emailCandidate = (local: string) => ({
  email: local + '@atlas.example',
  source: 'https://atlas.example/' + local,
  published: local === 'valid',
});

it('opens the missing-email link, filters by a named status, and shows research evidence on the row', async () => {
  const api = await peopleTable(3);
  const column_id = await addEmail(api);
  await api.runStarted({
    column_id,
    scope: 'selected',
    row_ids: '[2,3]',
    redo: false,
    expected_rows: 2,
    expected_cost: 0,
  });
  await host.invoke('work_claimed', { run_id: 2, limit: 2 });
  await host.invoke('answers_saved', {
    run_id: 2,
    answers: JSON.stringify([
      { work_id: 2, candidates: [emailCandidate('valid'), emailCandidate('other')] },
      { work_id: 3, not_found: true },
    ]),
  });
  history.replaceState(null, '', '/?table=2&email_status=missing');
  render(App, { api });
  await screen.findByText(/2 of 3 rows/, {}, { timeout: 3000 });
  expect(screen.queryByText('Sam Sample')).toBeNull();
  expect(screen.getByText('Not found')).toBeTruthy();
  expect(screen.getByText('Never searched')).toBeTruthy();
  await click('Filters and sort');
  expect(((await screen.findByLabelText('Condition 1')) as HTMLSelectElement).value).toBe(
    'email_status_is',
  );
  await choose('Value 1', 'verified');
  await click('Apply filters and sort');
  await screen.findByText('No matching rows');
  await click('Clear filters');
  await click('Open Sam Sample');
  expect(await screen.findByText('Probable')).toBeTruthy();
  expect(screen.getByText('valid@atlas.example')).toBeTruthy();
  expect(screen.getByText('other@atlas.example')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'https://atlas.example/sam' }).getAttribute('href')).toBe(
    person.profile_link,
  );
  expect(screen.getByRole('link', { name: 'https://atlas.example/other' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Edit Company' })).toBeNull();
  await click('Atlas');
  await screen.findByRole('heading', { name: 'Atlas' }, { timeout: 3000 });
  expect(screen.queryByRole('button', { name: 'Edit Leaders' })).toBeNull();
  await click('Remove row');
  expect(within(screen.getByRole('alertdialog')).getByText(/people are kept/i)).toBeTruthy();
  await click('Remove 1 row');
  await click('View people');
  await click('Open Sam Sample');
  await screen.findByText('Atlas');
  expect(screen.queryByRole('button', { name: 'Atlas' })).toBeNull();
}, 18000);

it('shows draft test results on phone rows and keeps the missing-email filter in step', async () => {
  const api = await peopleTable(3);
  const { id: column_id } = await api.columnAdded({
    table_id: 2,
    type: 'work_email',
    name: 'Work email',
    settings: '{}',
    only_run_if: '',
  });
  await api.runStarted({
    column_id,
    scope: 'test',
    row_ids: '[]',
    redo: false,
    expected_rows: 3,
    expected_cost: 0,
  });
  await host.invoke('work_claimed', { run_id: 2, limit: 2 });
  await host.invoke('answers_saved', {
    run_id: 2,
    answers: JSON.stringify([
      { work_id: 2, candidates: [emailCandidate('valid')] },
      { work_id: 3, not_found: true },
    ]),
  });
  await api.runStopped({ id: 2 });
  expect((await api.getTable({ id: 2 })).columns.at(-1)!.draft).toBe(true);
  vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(320);
  history.replaceState(null, '', '/?table=2');
  render(App, { api });
  const list = async () =>
    within(await screen.findByRole('list', { name: 'Rows' }, { timeout: 3000 }));
  const all = await list();
  expect(all.getByText('Probable')).toBeTruthy();
  expect(all.getByText('Not found')).toBeTruthy();
  expect(all.getAllByText('Never searched')).toHaveLength(1);
  cleanup();
  history.replaceState(null, '', '/?table=2&email_status=missing');
  render(App, { api });
  await screen.findByText(/2 of 3 rows/, {}, { timeout: 3000 });
  const missing = await list();
  expect(missing.queryByText('Probable')).toBeNull();
  expect(missing.getByText('Not found')).toBeTruthy();
  expect(missing.getByText('Never searched')).toBeTruthy();
  // Opening the sheet keeps the filter, even though the column is still a draft.
  await click('Filters and sort');
  expect(((await screen.findByLabelText('Condition 1')) as HTMLSelectElement).value).toBe(
    'email_status_is',
  );
  await choose('Value 1', 'probable');
  await click('Apply filters and sort');
  await screen.findByText(/1 of 3 rows/, {}, { timeout: 3000 });
  expect((await list()).getByText('Probable')).toBeTruthy();
}, 18000);

it('shows the Probable-only notice and protects hand-entered work emails', async () => {
  const api = await peopleTable();
  await addEmail(api);
  render(App, { api });
  await click(/^Clinics people/);
  await click('Run');
  await click('Review run');
  const dialog = within(await screen.findByRole('alertdialog'));
  expect(dialog.getByText(/treg is not connected, so emails will stay Probable/)).toBeTruthy();
  await click('Cancel');
  await click('Open Sam Sample');
  await click('Edit Work email');
  await input('Work email', 'not-an-email');
  await click('Save value');
  await screen.findByText(/Enter an email like/);
  await input('Work email', 'sample@atlas.example');
  await click('Save value');
  await screen.findByText('Probable', {}, { timeout: 3000 });
  expect(screen.getByText(/Changed by hand/)).toBeTruthy();
}, 12000);

it.each([
  ['mock-balance', 'The treg balance is empty. Add credit in treg, then resume.'],
  ['mock', "This month's budget is used up. Raise it or wait for next month, then resume."],
  ['mock-token', 'treg no longer accepts the token. Connect treg again, then resume.'],
  ['mock-error', 'treg had a problem. Resume in a few minutes.'],
])(
  'explains a pause with %s and resumes the remaining checks after confirmation',
  async (token, why) => {
    const api = await peopleTable(2);
    const column_id = await addEmail(api);
    await api.tregConnected({ token });
    await api.tregLimitsSet(limits);
    await api.runStarted({
      column_id,
      scope: 'all',
      row_ids: '[]',
      redo: false,
      expected_rows: 2,
      expected_cost: 0.03,
    });
    if (token === 'mock')
      await api.tregLimitsSet({
        ...limits,
        monthly_budget: 0.02,
        max_per_run: 0.02,
        max_per_lookup: 0.01,
      });
    await host.invoke('work_claimed', { run_id: 2, limit: 2 });
    await host.invoke('answers_saved', {
      run_id: 2,
      answers: JSON.stringify(
        [2, 3].map((work_id) => ({
          work_id,
          candidates: [emailCandidate('invalid'), emailCandidate('valid')],
        })),
      ),
    });
    await waitFor(
      async () => expect((await api.listRuns({ table_id: 2 })).items[0].state).toBe('paused'),
      { timeout: 3000 },
    );
    history.replaceState(null, '', '/?table=2');
    render(App, { api });
    await screen.findByText(why + ' 2 rows left.', {}, { timeout: 3500 });
    const grid = within(screen.getByRole('region', { name: 'Rows in Clinics people' }));
    expect(grid.getAllByText('Paused')).toHaveLength(2);
    expect(grid.queryByText('Checking')).toBeNull();
    expect(button('Run').hasAttribute('disabled')).toBe(true);
    expect(button('Stop')).toBeTruthy();
    await api.tregConnected({ token: 'mock' });
    await api.tregLimitsSet(limits);
    document.dispatchEvent(new Event('visibilitychange'));
    await waitFor(async () => expect((await api.tregStatus()).left).toBe(19.97));
    await click('Resume');
    const decision = await screen.findByRole('alertdialog');
    expect(decision.textContent).toContain('No new Pana research.');
    expect(decision.textContent).toContain('only candidate emails');
    expect(decision.textContent).toContain('$19.97');
    await click('Resume for up to $0.03');
    await waitFor(
      async () => expect((await api.listRuns({ table_id: 2 })).items[0].state).toBe('finished'),
      { timeout: 4000 },
    );
    document.dispatchEvent(new Event('visibilitychange'));
    await screen.findByText(/4 checks · 0 lookups · \$0.004/, {}, { timeout: 3500 });
    expect(screen.getAllByText('Verified')).toHaveLength(2);
    await fireEvent.click(screen.getByText('Run history'));
    expect(screen.getAllByText(/Started by owner/).length).toBeGreaterThan(0);
    expect(await screen.findByText(/This table.*\$0.004.*this month/)).toBeTruthy();
    await click('Open Sam Sample');
    await screen.findByText(/Mock verifier · \$0.002/, {}, { timeout: 3500 });
  },
  20000,
);

it('restores the filtered people selection and focus on Back from its linked company table', async () => {
  const api = await peopleTable(2);
  render(App, { api });
  await click(/^Clinics people/);
  await input('Search rows', 'Sam S');
  await screen.findByText(/1 of 2 rows/, {}, { timeout: 3000 });
  await fireEvent.click(screen.getByRole('checkbox', { name: 'Select Sam Sample' }));
  const save = vi.spyOn(history, 'replaceState');
  button('View companies').focus();
  await click('View companies');
  await screen.findByRole('heading', { name: 'Clinics' }, { timeout: 3000 });
  const state = save.mock.calls[0][0];
  expect(JSON.stringify(state)).not.toContain('Sam S');
  history.replaceState(state, '');
  window.dispatchEvent(new PopStateEvent('popstate', { state }));
  await screen.findByRole('heading', { name: 'Clinics people' }, { timeout: 3000 });
  expect((screen.getByLabelText('Search rows') as HTMLInputElement).value).toBe('Sam S');
  expect(
    (screen.getByRole('checkbox', { name: 'Select Sam Sample' }) as HTMLInputElement).checked,
  ).toBe(true);
  await waitFor(() => expect(document.activeElement).toBe(button('View companies')));
}, 12000);

it('shows paid companies from treg that could not be saved', async () => {
  const note = '2 companies from treg were not saved: 2 with only a profile link.';
  const api = await addScore();
  await click('Review run');
  await click('Run 5 rows');
  await screen.findByText(/0 of 5 done/, {}, { timeout: 4000 });
  const [run] = (await api.listRuns({ table_id: 1 })).items;
  vi.spyOn(api, 'listRuns').mockResolvedValue({
    ok: true,
    items: [
      { ...run, state: 'finished', left: 0, max_cost: 0.02, real_cost: 0.007, unsaved_note: note },
    ],
  });
  document.dispatchEvent(new Event('visibilitychange'));
  const notes = await screen.findAllByText(
    `${note} The lookup may still have cost money.`,
    {},
    { timeout: 4000 },
  );
  expect(notes.length).toBeTruthy();
}, 14000);
