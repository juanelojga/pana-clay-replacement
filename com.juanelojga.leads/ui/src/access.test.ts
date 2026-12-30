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

it.each(['teammate', 'owner'])(
  'routes a %s company search and resume to one event each',
  async (role) => {
    const sdk = Trick({ id: 'test', invoke: role === 'owner' ? host.invoke : host.asGuest(email) });
    const events = vi.spyOn(sdk, 'sendEvent');
    render(App, { api: createApi(sdk) });
    await click('New table');
    await fireEvent.click(await screen.findByLabelText('Find companies'));
    await input('Table name', 'Clinics');
    await input('Companies to find', 'Clinics in Texas');
    await click('Find companies');
    await click('Find 5 companies');
    await click('Stop');
    await click('Resume');
    await click('Resume 5 rows');
    await screen.findByRole('button', { name: 'Stop' }, { timeout: 3000 });
    expect(events.mock.calls.map(([event]) => event)).toEqual([
      'table_created',
      role === 'owner' ? 'company_search_started' : 'guest_company_search_started',
      'run_stopped',
      role === 'owner' ? 'run_resumed' : 'guest_run_resumed',
    ]);
  },
  15000,
);

it.each(['teammate', 'owner'])(
  'routes a %s column start and reviewed resume from a direct link',
  async (role) => {
    const owner = setup();
    await owner.tableCreated({ name: 'Hospitals', kind: 'companies' });
    await owner.rowAdded({ table_id: 1, values: '{"1":"Atlas","2":"atlas.example"}' });
    const { id } = await owner.columnAdded({
      table_id: 1,
      name: 'Fit',
      type: 'fit_score',
      settings: '{"ideal_customer":"Hospitals"}',
      only_run_if: '',
    });
    await owner.columnSaved({ id });
    await owner.accessGranted(entry);
    const sdk = Trick({ id: 'test', invoke: role === 'owner' ? host.invoke : host.asGuest(email) });
    const events = vi.spyOn(sdk, 'sendEvent');
    history.replaceState(null, '', '/?table=1');
    render(App, { api: createApi(sdk) });
    await click('Run');
    await click('Review run');
    await click('Run 1 row');
    await click('Stop');
    await click('Resume');
    await click('Resume 1 row');
    await screen.findByRole('button', { name: 'Stop' }, { timeout: 3000 });
    const start = role === 'owner' ? 'run_started' : 'guest_run_started';
    expect(events.mock.calls.map(([event]) => event)).toEqual([start, 'run_stopped', start]);
    expect((await owner.listRuns({ table_id: 1 })).items).toHaveLength(1);
  },
  15000,
);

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
  expect(screen.getByText(/Anyone with full access can still open every table/)).toBeTruthy();
  expect(screen.getByText(/Ask Pana.*[Ww]ho can see Hospitals/)).toBeTruthy();
  await input('Teammate email', 'not-email');
  await fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'editor' } });
  await click('Give access');
  await screen.findByText('Enter an email like name@example.com.');
  await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Teammate email')));
  expect((document.activeElement as HTMLInputElement).value).toBe('not-email');
  await input('Teammate email', email);
  await click('Give access');
  const confirmation = within(await screen.findByRole('alertdialog'));
  expect(confirmation.getByText('Give ' + email + ' Editor access to Hospitals?')).toBeTruthy();
  expect(confirmation.getByText(/owner.s budget/)).toBeTruthy();
  expect(document.activeElement).toBe(confirmation.getByText('Cancel'));
  await click('Cancel');
  expect(grant).not.toHaveBeenCalled();
  expect(screen.getByDisplayValue(email)).toBeTruthy();
  await click('Give access');
  await click('Grant Editor access');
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
  const downgrade = within(await screen.findByRole('alertdialog'));
  expect(downgrade.getByText(/Find people/)).toBeTruthy();
  await click('Cancel');
  expect(grant).toHaveBeenCalledTimes(1);
  await input('Teammate email', email.toUpperCase());
  await fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'viewer' } });
  await click('Give access');
  await click('Change to Viewer');
  await waitFor(() => expect(grant).toHaveBeenLastCalledWith({ ...entry, role: 'viewer' }));
  await screen.findByText(/is now a Viewer/);
  await click('Remove ' + email + ' from Hospitals');
  const modal = within(await screen.findByRole('alertdialog'));
  expect(document.activeElement).toBe(modal.getByText('Cancel'));
  expect(modal.getByText(/Their runs on this table stop.*Work email/)).toBeTruthy();
  expect(modal.getByText(/Their Pana share and any full access stay in place/)).toBeTruthy();
  await click('Cancel');
  expect(remove).not.toHaveBeenCalled();
  await click('Remove ' + email + ' from Hospitals');
  await click('Remove access');
  await screen.findByText(/0 runs stopped/);
  expect(remove).toHaveBeenCalledTimes(1);
  expect((await guest().listTables()).items).toHaveLength(0);
});

it('rechecks the table name and saved role before applying a confirmed change', async () => {
  const api = setup();
  await api.tableCreated({ name: 'Hospitals', kind: 'companies' });
  await api.accessGranted(entry);
  const grant = vi.spyOn(api, 'accessGranted');
  const remove = vi.spyOn(api, 'accessRemoved');
  render(App, { api });
  await click('Access');
  await click('Remove ' + email + ' from Hospitals');
  await screen.findByRole('alertdialog');
  await api.accessGranted({ ...entry, role: 'viewer' });
  await click('Remove access');
  const updated = 'Access changed. Review the table and role before trying again.';
  await screen.findByText(updated);
  expect(remove).not.toHaveBeenCalled();
  const role = screen.getByLabelText('Role for ' + email + ' on Hospitals');
  expect((role as HTMLSelectElement).value).toBe('viewer');

  const other = 'new@team.example';
  await input('Teammate email', other);
  await click('Give access');
  await screen.findByRole('alertdialog');
  await api.tableRenamed({ id: 1, name: 'Clinics' });
  await click('Grant Viewer access');
  await screen.findByText(updated);
  expect(screen.getByLabelText('Role for ' + email + ' on Clinics')).toBeTruthy();
  expect(screen.getByDisplayValue(other)).toBeTruthy();
  expect(grant).toHaveBeenCalledTimes(1);
});

it('offers a first table to an unassigned teammate and keeps settings private', async () => {
  const api = guest();
  const settings = vi.spyOn(api, 'tregStatus');
  render(App, { api });
  await screen.findByText(
    'No tables are shared with you yet. Ask the owner to share one, or make your own.',
  );
  expect(screen.getByText(/Ask Pana.*[Cc]reate a company table/)).toBeTruthy();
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
  await waitFor(() => expect(document.activeElement).toBe(button(/^Hospitals/)));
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
  await click('Grant Viewer access');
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
  await click('Grant Viewer access');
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
  await click('Grant Viewer access');
  await screen.findByText(/Couldn't confirm the change/);
  expect(screen.getByDisplayValue(email)).toBeTruthy();
  expect(screen.getByText('No teammates yet')).toBeTruthy();
  await click('Give access');
  await click('Grant Viewer access');
  await screen.findByText(email);
});

it('reviews who takes over a message run and the effect on approvals before resuming', async () => {
  const owner = await peopleTable();
  await owner.accessGranted({ ...entry, table_id: 2 });
  const { id } = await owner.columnAdded({
    table_id: 2,
    name: 'Greeting',
    type: 'message_draft',
    settings: '{"instructions":"Greet","max_words":20}',
    only_run_if: '',
  });
  await owner.columnSaved({ id });
  const input = { column_id: id, scope: 'test', row_ids: '[]', redo: false } as const;
  const plan = await owner.runPreview(input);
  const { run_id } = await owner.runStarted({
    ...input,
    row_ids: plan.reviewed_rows,
    expected_rows: 1,
    expected_cost: 0,
  });
  await owner.runStopped({ id: run_id });
  const api = guest();
  const resume = vi.spyOn(api, 'runResumed');
  history.replaceState(null, '', '/?table=2');
  render(App, { api });
  await click('Resume');
  const modal = await screen.findByRole('alertdialog');
  expect(modal.textContent).toContain('take over from the owner');
  expect(modal.textContent).toContain('Pending');
  expect(modal.textContent).toContain('approved export');
  await click('Cancel');
  expect(resume).not.toHaveBeenCalled();
  await click('Resume');
  await click('Resume 1 row');
  await waitFor(() => expect(resume).toHaveBeenCalledOnce());
  await waitFor(async () =>
    expect((await owner.listRuns({ table_id: 2 })).items[0].worker).toBe(email),
  );
});

it('keeps an authorized formula draft when a different table is revoked and forgets the revoked draft', async () => {
  const owner = setup();
  for (const [i, name] of ['North', 'South'].entries()) {
    await owner.tableCreated({ name, kind: 'companies' });
    await owner.accessGranted({ ...entry, table_id: i + 1 });
  }
  render(App, { api: guest() });
  const back = () => {
    const state = { leads: { screen: 'tables' } };
    history.replaceState(state, '');
    window.dispatchEvent(new PopStateEvent('popstate', { state }));
  };
  for (const table of ['North', 'South']) {
    await click(new RegExp('^' + table));
    await click('Add column');
    await input('Column name', table + ' formula');
    await fireEvent.change(screen.getByLabelText('Column type'), { target: { value: 'formula' } });
    await input('Formula', 'DOMAIN({Domain})');
    if (table === 'North') back();
  }
  await owner.accessRemoved({ table_id: 2, email });
  refresh();
  await screen.findByText(noAccess);
  expect(document.body.textContent).not.toContain('South');
  await click(/^North/);
  await click('Add column');
  expect(await screen.findByDisplayValue('North formula')).toBeTruthy();
  expect(screen.getByDisplayValue('DOMAIN({Domain})')).toBeTruthy();
  await owner.accessGranted({ ...entry, table_id: 2 });
  back();
  await click(/^South/);
  await click('Add column');
  expect(((await screen.findByLabelText('Column name')) as HTMLInputElement).value).toBe('');
});

it('keeps fields readable and restores the role selector after a slow change', async () => {
  const api = setup();
  await api.tableCreated({ name: 'Hospitals', kind: 'companies' });
  await api.accessGranted({ ...entry, role: 'viewer' });
  const grant = api.accessGranted;
  let resolve!: () => void;
  const pending = new Promise<void>((done) => (resolve = done));
  vi.spyOn(api, 'accessGranted').mockImplementationOnce(async (input) => {
    await pending;
    return grant(input);
  });
  render(App, { api });
  await click('Access');
  const select = await screen.findByLabelText('Role for ' + email + ' on Hospitals');
  select.focus();
  await fireEvent.change(select, { target: { value: 'editor' } });
  await click('Change to Editor');
  await screen.findByText('Saving…');
  const field = screen.getByLabelText('Teammate email') as HTMLInputElement;
  try {
    expect(field.readOnly).toBe(true);
    expect(field.getAttribute('aria-disabled')).toBe('true');
    expect(field.disabled).toBe(false);
    expect(select.getAttribute('aria-busy')).toBe('true');
  } finally {
    resolve();
  }
  await screen.findByText(/is now an Editor/);
  await waitFor(() => expect(document.activeElement).toBe(select));
});

it('gives an Editor a usable next step when the owner has not set any limits', async () => {
  const owner = setup();
  await owner.tableCreated({ name: 'Clinics', kind: 'companies' });
  await owner.accessGranted(entry);
  await owner.tregConnected({ token: 'mock' });
  const api = guest();
  const start = vi.spyOn(api, 'companySearchStarted');
  render(App, { api });
  await click('New table');
  await fireEvent.click(await screen.findByLabelText('Find companies'));
  await input('Table name', 'Hospital software');
  await input('Companies to find', 'Find clinics in Texas');
  await fireEvent.click(screen.getByRole('switch'));
  await click('Find companies');
  await screen.findByText(/Ask the owner to set.*limits/);
  expect(start).not.toHaveBeenCalled();
  await fireEvent.click(screen.getByRole('switch'));
  expect(screen.queryByText(/Ask the owner to set.*limits/)).toBeNull();
  await click('Find companies');
  expect((await screen.findByRole('alertdialog')).textContent).toContain('No treg cost');
  await click('Cancel');
  expect(start).not.toHaveBeenCalled();
});
