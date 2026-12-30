import { fireEvent, render, screen, waitFor, within } from '@testing-library/svelte';
import { expect, it, vi } from 'vitest';
import App from './App.svelte';
import { button, click, host, input, setup, peopleTable } from './fixtures';
import { Trick } from './dev/mock-sdk';
import { createApi } from './lib/api';

const email = 'ed@team.example';
const guest = (permission: 'read' | 'write' = 'write') =>
  createApi(Trick({ id: 'test', invoke: host.asGuest(email, permission) }));
const refresh = () => document.dispatchEvent(new Event('visibilitychange'));
const noAccess = "You don't have access to that table.";
const entry = { table_id: 1, email, role: 'editor' as const };

it('retries Access, retains invalid input and role, and removes with one safe confirmation', async () => {
  const api = setup();
  await api.tableCreated({ name: 'Hospitals', kind: 'companies' });
  const list = vi.spyOn(api, 'listAccess').mockRejectedValueOnce(new Error('offline'));
  const grant = vi.spyOn(api, 'accessGranted');
  const remove = vi.spyOn(api, 'accessRemoved');
  render(App, { api });
  await click('Access');
  await click('Try again');
  await screen.findByText('No teammates yet');
  expect(screen.getByText(/Share Pana Leads in Pana/)).toBeTruthy();
  await input('Teammate email', 'not-email');
  await fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'editor' } });
  await click('Give access');
  await screen.findByText('Enter an email like name@example.com.');
  await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Teammate email')));
  expect((document.activeElement as HTMLInputElement).value).toBe('not-email');
  await input('Teammate email', email);
  await click('Give access');
  expect(await screen.findByText("Hasn't opened Pana Leads yet")).toBeTruthy();
  expect(grant).toHaveBeenLastCalledWith(entry);
  list.mockRejectedValueOnce(new Error('offline'));
  refresh();
  expect(await screen.findByText(/Couldn't refresh/)).toBeTruthy();
  expect(screen.getByText(email)).toBeTruthy();
  await guest('read').listTables();
  await click('Try again');
  await screen.findByText(/Read-only in Pana/);
  await fireEvent.change(screen.getByLabelText('Role for ' + email + ' on Hospitals'), {
    target: { value: 'viewer' },
  });
  await waitFor(() => expect(grant).toHaveBeenLastCalledWith({ ...entry, role: 'viewer' }));
  await screen.findByText(/is now a Viewer/);
  await click('Remove ' + email + ' from Hospitals');
  const modal = within(await screen.findByRole('alertdialog'));
  expect(document.activeElement).toBe(modal.getByText('Cancel'));
  expect(modal.getByText('Their runs on this table stop.')).toBeTruthy();
  await click('Cancel');
  expect(remove).not.toHaveBeenCalled();
  await click('Remove ' + email + ' from Hospitals');
  await click('Remove access');
  await screen.findByText(/0 runs stopped/);
  expect(remove).toHaveBeenCalledTimes(1);
  expect((await guest().listTables()).items).toHaveLength(0);
});

it('offers a first table to an unassigned teammate and keeps settings private', async () => {
  const api = guest();
  const settings = vi.spyOn(api, 'tregStatus');
  render(App, { api });
  await screen.findByText(
    'No tables are shared with you yet. Ask the owner to share one, or make your own.',
  );
  for (const label of ['Access', 'Treg', 'Do not contact'])
    expect(screen.queryByRole('button', { name: label })).toBeNull();
  await click('New table');
  await input('Table name', 'My list');
  await click('Create table');
  await screen.findByRole('heading', { name: 'My list' });
  expect(button('Add row').hasAttribute('disabled')).toBe(false);
  expect(settings).not.toHaveBeenCalled();
  expect((await setup().listAccess()).tables[0].created_by).toBe(email);
});
it('caps an Editor at Viewer on a read share and retains export and row reading', async () => {
  const owner = setup();
  await owner.tableCreated({ name: 'Hospitals', kind: 'companies' });
  await owner.rowAdded({ table_id: 1, values: '{"1":"Atlas","2":"atlas.example"}' });
  await owner.accessGranted(entry);
  render(App, { api: guest('read') });
  await screen.findByText('Viewer');
  expect(screen.queryByRole('button', { name: 'New table' })).toBeNull();
  expect(button('Actions for Hospitals').hasAttribute('disabled')).toBe(true);
  await click(/^Hospitals/);
  await screen.findByText('You can view this table');
  for (const control of ['Add row', 'Add column', 'Run', 'Import'])
    expect(button(control).hasAttribute('disabled')).toBe(true);
  expect(button(/Export/).hasAttribute('disabled')).toBe(false);
  await click(/Open Atlas/);
  await screen.findByText('You can view this table');
  expect(button(/Edit Name/).hasAttribute('disabled')).toBe(true);
});
it('withdraws an open table, including a pending dialog, on the next action after removal', async () => {
  const owner = setup();
  await owner.tableCreated({ name: 'Hospitals', kind: 'companies' });
  await owner.rowAdded({ table_id: 1, values: '{"1":"Atlas","2":"atlas.example"}' });
  await owner.accessGranted(entry);
  history.replaceState(null, '', '/?table=1');
  render(App, { api: guest() });
  await screen.findByRole('heading', { name: 'Hospitals' });
  await owner.accessRemoved({ table_id: 1, email });
  await click('Add row');
  await screen.findByText(noAccess);
  await screen.findByRole('heading', { name: 'Tables' });
  expect(document.body.textContent).not.toMatch(/Atlas|Hospitals/);
});

it('closes a rename when the table becomes read-only while the form is open', async () => {
  const owner = setup();
  await owner.tableCreated({ name: 'Hospitals', kind: 'companies' });
  await owner.accessGranted(entry);
  render(App, { api: guest() });
  await click('Actions for Hospitals');
  expect(screen.queryByText('Delete')).toBeNull();
  await fireEvent.click(await screen.findByText('Rename'));
  await input('Table name', 'Unsaved');
  await owner.accessGranted({ ...entry, role: 'viewer' });
  refresh();
  await screen.findByText('Viewer');
  await waitFor(() => expect(document.querySelector('dialog[open]')).toBeNull());
  expect(button('Actions for Hospitals').hasAttribute('disabled')).toBe(true);
  expect((await owner.listTables()).items[0].name).toBe('Hospitals');
});

it('distinguishes two tables with the same name before granting or removing a role', async () => {
  const api = setup();
  await api.tableCreated({ name: 'Clinics', kind: 'companies' });
  await api.tableCreated({ name: 'Clinics', kind: 'people' });
  render(App, { api });
  await click('Access');
  await screen.findByRole('option', { name: 'Clinics · #1' });
  await fireEvent.change(screen.getByLabelText('Table'), { target: { value: '1' } });
  await input('Teammate email', email);
  await click('Give access');
  await click('Remove ' + email + ' from Clinics · #1');
  expect((await screen.findByRole('alertdialog')).textContent).toContain('Clinics · #1');
  await click('Cancel');
  expect((await api.listAccess()).tables.map((t) => t.people.length)).toEqual([0, 1]);
});

it('allows an Editor to add blocks without reading the global list', async () => {
  const owner = setup();
  await owner.tableCreated({ name: 'Shared', kind: 'companies' });
  await owner.accessGranted(entry);
  await owner.doNotContactAdded({ entries: '["other.example"]', reason: 'Private' });
  const api = guest();
  const list = vi.spyOn(api, 'listDoNotContact');
  render(App, { api });
  await click('Add to Do not contact');
  await input('Emails or domains', 'clinic.example');
  await click('Add to list');
  await click('Add entries to list');
  await screen.findByText(/0 lost approval in tables you can see/);
  expect(document.body.textContent).not.toContain('other.example');
  expect(list).not.toHaveBeenCalled();
  expect((await owner.listDoNotContact({ search: '', before: '' })).items).toHaveLength(2);
});

it('shows the visible scope, then cancels deletion if the Editor becomes a Viewer', async () => {
  const owner = await peopleTable();
  await owner.accessGranted({ ...entry, table_id: 2 });
  history.replaceState(null, '', '/?row=2');
  render(App, { api: guest() });
  await click('Delete person');
  const modal = await screen.findByRole('alertdialog');
  expect(modal.textContent).toContain('every table');
  expect(modal.textContent).toContain('Counts cover only tables you can see.');
  await owner.accessGranted({ ...entry, table_id: 2, role: 'viewer' });
  refresh();
  await screen.findByText('Your role changed to Viewer.');
  expect(screen.queryByRole('alertdialog')).toBeNull();
  expect(button('Delete person').hasAttribute('disabled')).toBe(true);
  expect((await owner.getRow({ id: 2 })).row.id).toBe(2);
});

it('checks access after a lost reply before allowing a second grant or removal', async () => {
  const api = setup();
  await api.tableCreated({ name: 'Group', kind: 'companies' });
  const grant = api.accessGranted,
    remove = api.accessRemoved;
  const change = vi.spyOn(api, 'accessGranted').mockImplementationOnce(async (input) => {
    await grant(input);
    throw new Error('lost');
  });
  const revoke = vi.spyOn(api, 'accessRemoved').mockImplementationOnce(async (input) => {
    await remove(input);
    throw new Error('lost');
  });
  render(App, { api });
  await click('Access');
  await input('Teammate email', email);
  await click('Give access');
  const target = 'Remove ' + email + ' from Group';
  await screen.findByRole('button', { name: target }, { timeout: 3000 });
  expect(change).toHaveBeenCalledTimes(1);
  await click(target);
  await click('Remove access');
  await screen.findByText('No teammates yet');
  await screen.findByText(/no longer has a table role/);
  expect(revoke).toHaveBeenCalledTimes(1);
});

it('preserves the draft when the connection drops before a grant', async () => {
  const api = setup();
  await api.tableCreated({ name: 'Group', kind: 'companies' });
  vi.spyOn(api, 'accessGranted').mockRejectedValueOnce(new Error('offline'));
  render(App, { api });
  await click('Access');
  await input('Teammate email', email);
  await click('Give access');
  await screen.findByText(/Couldn't confirm the change/);
  expect(screen.getByDisplayValue(email)).toBeTruthy();
  expect(screen.getByText('No teammates yet')).toBeTruthy();
  await click('Give access');
  await screen.findByText(email);
});
