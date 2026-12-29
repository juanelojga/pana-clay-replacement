import { fireEvent, render, screen, waitFor, within } from '@testing-library/svelte';
import { expect, it, vi } from 'vitest';
import App from './App.svelte';
import {
  addEmail,
  emailCandidate,
  host,
  button,
  click,
  input,
  setup,
  peopleTable,
} from './fixtures';

it('opens a pending person from chat and keeps evidence after a refresh error', async () => {
  const api = await peopleTable();
  history.replaceState(null, '', '/?row=2');
  render(App, { api });
  await screen.findByRole('heading', { name: 'Sam Sample' });
  expect(screen.getByText('Pending')).toBeTruthy();
  expect(screen.getByText('No decisions yet.')).toBeTruthy();
  expect(screen.getByText('Atlas')).toBeTruthy();
  vi.spyOn(api, 'getRow').mockRejectedValueOnce(new Error('offline'));
  document.dispatchEvent(new Event('visibilitychange'));
  await screen.findByText(/Couldn't refresh/);
  expect(
    screen.getAllByRole('link', { name: 'https://atlas.example/team' }).length,
  ).toBeGreaterThan(0);
});

it('counts approvals on Tables and combines Pending with Do not contact in the queue', async () => {
  const api = await peopleTable(2);
  render(App, { api });
  await screen.findByText(/0 approved/);
  await click(/^Clinics people/);
  expect(await screen.findAllByText('Pending')).toHaveLength(2);
  await click('Filters and sort');
  await click('Add filter');
  await choose('Column 1', '0');
  await choose('Value 1', 'pending');
  await click('Add filter');
  await choose('Column 2', '-1');
  await choose('Value 2', 'false');
  await click('Apply filters and sort');
  await click('Open Sam Sample');
  await screen.findByRole('heading', { name: 'Sam Sample' });
  expect(button('Previous row').hasAttribute('disabled')).toBe(true);
  await click('Next row');
  await screen.findByRole('heading', { name: 'Jo Sample 1' });
  expect(button('Next row').hasAttribute('disabled')).toBe(true);
  await click('Previous row');
  await screen.findByRole('heading', { name: 'Sam Sample' });
}, 12000);

async function choose(label: string, value: string) {
  await fireEvent.change(await screen.findByLabelText(label), { target: { value } });
}

it('rejects once, keeps the reviewed person on screen and can undo', async () => {
  const api = await peopleTable(2);
  const reject = vi.spyOn(api, 'personRejected').mockRejectedValueOnce(new Error('network'));
  history.replaceState(null, '', '/?row=2');
  render(App, { api });
  await click('Reject');
  expect((await screen.findByRole('alert')).textContent).toMatch(/Couldn't save/);
  expect(screen.getByText('Pending')).toBeTruthy();
  const action = await screen.findByRole('button', { name: 'Reject' });
  await Promise.all([fireEvent.click(action), fireEvent.click(action)]);
  await screen.findByRole('button', { name: 'Undo' }, { timeout: 3000 });
  expect(reject).toHaveBeenCalledTimes(2);
  expect(screen.getByRole('status').textContent).toContain('Rejected');
  const undo = vi.spyOn(api, 'decisionUndone').mockRejectedValueOnce(new Error('network'));
  await click('Undo');
  expect((await screen.findByRole('alert')).textContent).toMatch(/Couldn't save/);
  expect(screen.getByText('Decision history (1)')).toBeTruthy();
  await waitFor(() => expect(button('Undo').hasAttribute('disabled')).toBe(false));
  const again = button('Undo');
  await Promise.all([fireEvent.click(again), fireEvent.click(again)]);
  await screen.findByText('Pending');
  expect(undo).toHaveBeenCalledTimes(2);
  await fireEvent.click(screen.getByText('Decision history (2)'));
  expect(screen.getByText('Decision undone')).toBeTruthy();
}, 12000);

it('preserves a Do not contact draft, filters entries and focuses Cancel on removal', async () => {
  const api = setup();
  const add = vi.spyOn(api, 'doNotContactAdded');
  const remove = vi.spyOn(api, 'doNotContactRemoved');
  render(App, { api });
  await click('Do not contact');
  await screen.findByText(/Ask Pana: ana@acme.example asked us to stop/);
  await click('Add entries');
  await input('Emails or domains', 'bad\nTeam@Atlas.Example\nteam@atlas.example');
  await input('Reason (optional)', 'Requested');
  await click('Add to list');
  await fireEvent.click(
    within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Cancel' }),
  );
  expect(add).not.toHaveBeenCalled();
  expect((screen.getByLabelText('Reason (optional)') as HTMLInputElement).value).toBe('Requested');
  await click('Add to list');
  await click('Add entries to list');
  await screen.findByText(/1 added · 1 already listed · 1 invalid/);
  expect(add).toHaveBeenCalledTimes(1);
  history.back();
  await click('Do not contact');
  await click('Correct invalid entries');
  expect((screen.getByLabelText('Emails or domains') as HTMLTextAreaElement).value).toBe('bad');
  expect((screen.getByLabelText('Reason (optional)') as HTMLInputElement).value).toBe('Requested');
  await click('Cancel');
  expect(await screen.findByText('team@atlas.example')).toBeTruthy();
  await input('Search entries', 'missing');
  await screen.findByText('No matching entries');
  await click('Clear search');
  await click('Remove team@atlas.example');
  expect(document.activeElement).toBe(button('Cancel'));
  await click('Cancel');
  expect(remove).not.toHaveBeenCalled();
  await click('Remove team@atlas.example');
  await fireEvent.click(
    within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Remove entry' }),
  );
  await screen.findByText('No entries yet');
  expect(remove).toHaveBeenCalledTimes(1);
}, 12000);

it('recovers the preceding page if chat removes the only remaining entry', async () => {
  const api = setup();
  await api.doNotContactAdded({
    entries: JSON.stringify(Array.from({ length: 101 }, (_, i) => 'site' + i + '.example')),
    reason: '',
  });
  render(App, { api });
  await click('Do not contact');
  await click('Next');
  await screen.findByText('site0.example');
  await api.doNotContactRemoved({ id: 1 });
  document.dispatchEvent(new Event('visibilitychange'));
  await screen.findByText('site100.example');
  expect(screen.queryByText('No entries yet')).toBeNull();
  expect(screen.queryByText('Page 2')).toBeNull();
}, 10000);

it('refreshes after a network error on add and keeps the text and reason for review', async () => {
  const api = setup();
  const submit = api.doNotContactAdded;
  vi.spyOn(api, 'doNotContactAdded').mockImplementationOnce(async (data) => {
    await submit(data);
    throw new Error('No acknowledgement');
  });
  render(App, { api });
  await click('Do not contact');
  await click('Add entries');
  await input('Emails or domains', 'test.example');
  await input('Reason (optional)', 'Stop');
  await click('Add to list');
  await click('Add entries to list');
  await screen.findByText(/Couldn't confirm/);
  expect(await screen.findByText('test.example', { selector: '.pana-list__title' })).toBeTruthy();
  expect((screen.getByLabelText('Emails or domains') as HTMLTextAreaElement).value).toBe(
    'test.example',
  );
  expect((screen.getByLabelText('Reason (optional)') as HTMLInputElement).value).toBe('Stop');
  expect(api.doNotContactAdded).toHaveBeenCalledTimes(1);
}, 12000);

it('keeps the entry after a failed removal and refreshes a stale confirmation once', async () => {
  const api = setup();
  await api.doNotContactAdded({ entries: '["blocked.example"]', reason: 'Old' });
  const remove = vi.spyOn(api, 'doNotContactRemoved').mockRejectedValueOnce(new Error('network'));
  render(App, { api });
  await click('Do not contact');
  await click('Remove blocked.example');
  const yes = button('Remove entry');
  await Promise.all([fireEvent.click(yes), fireEvent.click(yes)]);
  expect((await screen.findByRole('alert')).textContent).toMatch(/Couldn't confirm removal/);
  expect(remove).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(document.activeElement).toBe(button('Remove blocked.example')));
  await click('Remove blocked.example');
  await api.doNotContactRemoved({ id: 1 });
  await api.doNotContactAdded({ entries: '["blocked.example"]', reason: 'New' });
  await click('Remove entry');
  await screen.findByText('That entry is no longer on the list.');
  await screen.findByText('New');
  expect(screen.queryByText('Old')).toBeNull();
  expect(remove).toHaveBeenCalledTimes(3);
  await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Search entries')));
}, 12000);

it('recovers a failed list load and keeps good entries through a failed refresh', async () => {
  const api = setup();
  await api.doNotContactAdded({ entries: '["team.example"]', reason: 'Asked' });
  const list = vi.spyOn(api, 'listDoNotContact').mockRejectedValueOnce(new Error('offline'));
  render(App, { api });
  await click('Do not contact');
  await screen.findByText(/Couldn't load this view/);
  await click('Try again');
  await screen.findByText('team.example');
  list.mockRejectedValueOnce(new Error('offline'));
  document.dispatchEvent(new Event('visibilitychange'));
  await screen.findByText(/Couldn't refresh/);
  expect(screen.getByText('team.example')).toBeTruthy();
  await click('Try again');
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
});

it('names the person, explains the no-email limit and rejects a stale deletion', async () => {
  const api = await peopleTable();
  const remove = vi.spyOn(api, 'personDeleted');
  history.replaceState(null, '', '/?row=2');
  render(App, { api });
  await click('Delete person');
  const dialog = within(screen.getByRole('alertdialog'));
  expect(dialog.getByText(/Delete Sam Sample/)).toBeTruthy();
  expect(dialog.getByText(/every table.*later import/i)).toBeTruthy();
  expect(document.activeElement).toBe(button('Cancel'));
  await click('Cancel');
  expect(remove).not.toHaveBeenCalled();
  await click('Delete person');
  await api.cellEdited({ row_id: 2, column_id: 4, value: 'Updated' });
  await click('Delete from every table');
  await screen.findByText(/changed.*Review/);
  expect(remove).not.toHaveBeenCalled();
  await screen.findByRole('heading', { name: 'Updated' });
  await click('Delete person');
  await click('Delete from every table');
  await screen.findByText(/A later import could add/);
  expect(remove).toHaveBeenCalledTimes(1);
}, 15000);

it('explains how deleting a shared candidate affects the other person', async () => {
  const api = await peopleTable(2);
  const column_id = await addEmail(api);
  const request = { column_id, scope: 'all', row_ids: '[]', redo: false } as const;
  const plan = await api.runPreview(request);
  const { run_id } = await api.runStarted({
    ...request,
    row_ids: plan.reviewed_rows,
    expected_rows: plan.rows,
    expected_cost: plan.max_cost,
  });
  await host.invoke('work_claimed', { run_id, limit: 2 });
  await host.invoke('answers_saved', {
    run_id,
    answers: JSON.stringify([
      { work_id: 2, candidates: [emailCandidate('one'), emailCandidate('shared')] },
      { work_id: 3, candidates: [emailCandidate('two'), emailCandidate('shared')] },
    ]),
  });
  history.replaceState(null, '', '/?row=2');
  render(App, { api });
  await click('Delete person');
  expect(screen.getByRole('alertdialog').textContent).toMatch(
    /shared addresses.*1 other row.*approval.*exports/i,
  );
  await click('Cancel');
  expect((await api.getRow({ id: 3 })).row.blocked).toBe(false);
}, 10000);

it('warns that deletion withdraws pending Find people work for other roles', async () => {
  const api = await peopleTable();
  const request = { column_id: 3, scope: 'all', row_ids: '[]', redo: true } as const;
  const plan = await api.runPreview(request);
  await api.runStarted({
    ...request,
    row_ids: plan.reviewed_rows,
    expected_rows: plan.rows,
    expected_cost: plan.max_cost,
  });
  history.replaceState(null, '', '/?row=2');
  render(App, { api });
  await click('Delete person');
  const dialog = screen.getByRole('alertdialog');
  expect(dialog.textContent).toMatch(/Find people.*other roles.*charged/i);
  await click('Cancel');
  expect((await api.listRuns({ table_id: 1 })).items[0].state).toBe('running');
}, 10000);

const limits = { monthly_budget: 20, max_per_run: 5, max_per_lookup: 0.03, max_per_check: 0.005 };
it('retries a one-company preview and a failed preflight without losing selection or reserving twice', async () => {
  const api = await peopleTable();
  await api.tregLimitsSet(limits);
  await api.tregConnected({ token: 'mock' });
  await api.columnChanged({
    id: 3,
    name: 'Leaders',
    settings: JSON.stringify({ titles: ['CTO'], max_people: 1, try_treg: true }),
    only_run_if: '',
  });
  const started = vi.spyOn(api, 'runStarted');
  render(App, { api });
  await click(/^Clinics\b(?! people)/);
  await fireEvent.click(await screen.findByLabelText('Select Atlas'));
  await click('Run');
  await choose('Scope', 'selected');
  await screen.findByText(/0 rows to run/);
  vi.spyOn(api, 'runPreview').mockRejectedValueOnce(new Error('offline'));
  await fireEvent.click(screen.getByLabelText('Redo'));
  await screen.findByText(/preview.*No run started/);
  expect(started).not.toHaveBeenCalled();
  await click('Retry preview');
  await screen.findByText(/1 row to run/);
  await click('Review run');
  vi.spyOn(api, 'getTable').mockRejectedValueOnce(new Error('offline'));
  await click('Run for up to $0.03');
  await screen.findByText(/review.*No run started/);
  expect(started).not.toHaveBeenCalled();
  expect((await api.tregStatus()).reserved).toBe(0);
  expect((screen.getByLabelText('Select Atlas') as HTMLInputElement).checked).toBe(true);
  await click('Review run');
  await click('Run for up to $0.03');
  await screen.findByText('Queued', {}, { timeout: 4000 });
  expect(started).toHaveBeenCalledTimes(1);
  expect((await api.tregStatus()).reserved).toBe(0.03);
  expect((await api.listRuns({ table_id: 1 })).items).toHaveLength(2);
}, 15000);

it('shows the number on Do not contact when a whole run is excluded', async () => {
  const api = await peopleTable();
  await api.doNotContactAdded({ entries: '["atlas.example"]', reason: '' });
  render(App, { api });
  await click(/^Clinics\b(?! people)/);
  await click('Run');
  await screen.findByText(/1 skipped.*1 Do not contact/);
  expect(button('Review run').hasAttribute('disabled')).toBe(true);
});

async function verifiedPeople() {
  const api = await peopleTable(4);
  const column_id = await addEmail(api);
  await api.tregConnected({ token: 'mock' });
  await api.tregLimitsSet(limits);
  await api.runStarted({
    column_id,
    scope: 'all',
    row_ids: (
      await api.runPreview({ column_id: column_id, scope: 'all', row_ids: '[]', redo: false })
    ).reviewed_rows,
    redo: false,
    expected_rows: 4,
    expected_cost: 0.06,
  });
  await host.invoke('work_claimed', { run_id: 2, limit: 4 });
  await host.invoke('answers_saved', {
    run_id: 2,
    answers: JSON.stringify(
      ['valid', 'catchall', 'valid2', 'invalid'].map((local, i) => ({
        work_id: i + 2,
        candidates: [emailCandidate(local)],
      })),
    ),
  });
  await waitFor(
    async () => expect((await api.listRuns({ table_id: 2 })).items[0].state).toBe('finished'),
    { timeout: 5000 },
  );
  return api;
}

it('discloses an unsaved email column before export', async () => {
  const api = await peopleTable();
  await api.columnAdded({
    table_id: 2,
    type: 'work_email',
    name: 'Work email',
    settings: '{}',
    only_run_if: '',
  });
  history.replaceState(null, '', '/?table=2');
  render(App, { api });
  await screen.findByText(/Save the Work email column to include its addresses in CSV files/);
  expect(button('Export').getAttribute('aria-describedby')).toBe('draft-email-export');
});

it('requires a named Probable warning and checks the row again before accepting it', async () => {
  const api = await peopleTable();
  const column_id = await addEmail(api);
  const approve = vi.spyOn(api, 'personApproved');
  history.replaceState(null, '', '/?row=2');
  render(App, { api });
  await screen.findByText('Find a work email first.');
  expect(button('Approve').hasAttribute('disabled')).toBe(true);
  await api.cellEdited({ row_id: 2, column_id, value: 'first@atlas.example' });
  document.dispatchEvent(new Event('visibilitychange'));
  await click('Approve');
  const dialog = within(screen.getByRole('alertdialog'));
  expect(dialog.getByText(/Sam Sample with a Probable email/)).toBeTruthy();
  expect(dialog.getByText(/Nobody has checked/)).toBeTruthy();
  await click('Cancel');
  expect(approve).not.toHaveBeenCalled();
  await click('Edit Work email');
  await input('Work email', 'unfinished@atlas.example');
  expect(button('Approve').hasAttribute('disabled')).toBe(true);
  await screen.findByText(/Save or cancel the email edit/);
  await click('Cancel');
  await click('Approve');
  await api.cellEdited({ row_id: 2, column_id, value: 'changed@atlas.example' });
  await click('Approve anyway');
  await screen.findByText(/person changed/);
  expect(approve).not.toHaveBeenCalled();
  await click('Approve');
  await click('Approve anyway');
  await screen.findByRole('button', { name: 'Undo' }, { timeout: 3000 });
  expect(approve).toHaveBeenCalledWith({
    row_id: 2,
    revision: expect.any(String),
    accept_risk: true,
  });
  await api.doNotContactAdded({ entries: '["atlas.example"]', reason: '' });
  document.dispatchEvent(new Event('visibilitychange'));
  await screen.findByText('Do not contact', {}, { timeout: 3000 });
  expect(button('Approve').hasAttribute('disabled')).toBe(true);
  expect(screen.getByText('Pending')).toBeTruthy();
}, 15000);

it('approves Verified once without a warning and explains Risky', async () => {
  const api = await verifiedPeople();
  const approve = vi.spyOn(api, 'personApproved');
  history.replaceState(null, '', '/?row=2');
  render(App, { api });
  const action = await screen.findByRole('button', { name: 'Approve' }, { timeout: 3000 });
  await Promise.all([fireEvent.click(action), fireEvent.click(action)]);
  await screen.findByRole('button', { name: 'Undo' }, { timeout: 3000 });
  expect(approve).toHaveBeenCalledExactlyOnceWith({
    row_id: 2,
    revision: expect.any(String),
    accept_risk: false,
  });
  expect(screen.getByRole('status').textContent).toMatch(/Approved Sam Sample/);
  await click('Next row');
  await screen.findByRole('heading', { name: 'Jo Sample 1' });
  await click('Approve');
  const dialog = within(screen.getByRole('alertdialog'));
  expect(dialog.getByText(/Jo Sample 1 with a Risky email/)).toBeTruthy();
  expect(dialog.getByText(/server accepts any address/)).toBeTruthy();
  await click('Approve anyway');
  await screen.findByRole('button', { name: 'Undo' }, { timeout: 3000 });
  expect(approve).toHaveBeenLastCalledWith({
    row_id: 3,
    revision: expect.any(String),
    accept_risk: true,
  });
}, 15000);

it('keeps an unsaved email edit from being approved in bulk after Back', async () => {
  const api = await verifiedPeople();
  history.replaceState(null, '', '/?table=2');
  render(App, { api });
  await click('Open Sam Sample');
  await click('Edit Work email');
  await input('Work email', 'unfinished@atlas.example');
  const state = { leads: { screen: 'table', table: 2 } };
  history.replaceState(state, '');
  window.dispatchEvent(new PopStateEvent('popstate', { state }));
  await fireEvent.click(await screen.findByLabelText('Select Sam Sample', {}, { timeout: 3000 }));
  expect(button('Approve Verified').hasAttribute('disabled')).toBe(true);
  await screen.findByText(/Save or cancel the email edits/);
  await click('Open Sam Sample');
  expect(((await screen.findByLabelText('Work email')) as HTMLInputElement).value).toBe(
    'unfinished@atlas.example',
  );
}, 12000);

it('can confirm Verified people across pages once and report grouped exclusions', async () => {
  const api = await verifiedPeople();
  const { import_id } = await api.importStarted({ table_id: 2 });
  await api.importChunkAdded({
    import_id,
    position: 0,
    text: 'Name\n' + Array.from({ length: 97 }, (_, i) => 'Example ' + i).join('\n'),
  });
  await api.importFinished({ import_id, mapping: '[{"column_id":4}]', dedupe_by: '' });
  await api.doNotContactAdded({ entries: '["catchall@atlas.example"]', reason: '' });
  const approve = vi.spyOn(api, 'peopleApproved');
  history.replaceState(null, '', '/?table=2');
  render(App, { api });
  for (const name of ['Sam Sample', 'Jo Sample 1', 'Jo Sample 2'])
    await fireEvent.click(await screen.findByLabelText('Select ' + name, {}, { timeout: 5000 }));
  await click('Next page');
  await fireEvent.click(await screen.findByLabelText('Select Example 96', {}, { timeout: 5000 }));
  await screen.findByText(/4 selected/);
  await click('Approve Verified');
  const dialog = within(screen.getByRole('alertdialog'));
  expect(dialog.getByText('Approve 1 Verified person?')).toBeTruthy();
  expect(dialog.getByText(/1 Do not contact.*2 Email is not Verified/)).toBeTruthy();
  await click('Cancel');
  expect(approve).not.toHaveBeenCalled();
  await click('Approve Verified');
  const yes = button('Approve 1 person');
  await Promise.all([fireEvent.click(yes), fireEvent.click(yes)]);
  await screen.findByText(
    /Approved 1 person.*1 Do not contact.*2 Email is not Verified/,
    {},
    { timeout: 4000 },
  );
  expect(approve).toHaveBeenCalledTimes(1);
  expect((await api.listTables()).items[0].approved).toBe(1);
}, 25000);

it('protects a mixed selection from changes after the bulk warning', async () => {
  const api = await verifiedPeople();
  history.replaceState(null, '', '/?table=2');
  render(App, { api });
  await fireEvent.click(await screen.findByLabelText('Select Jo Sample 1', {}, { timeout: 4000 }));
  expect(button('Approve Verified').hasAttribute('disabled')).toBe(true);
  await screen.findByText(/1 Email is not Verified/);
  await fireEvent.click(await screen.findByLabelText('Select Sam Sample'));
  await click('Approve Verified');
  await api.doNotContactAdded({ entries: '["valid@atlas.example"]', reason: '' });
  await click('Approve 1 person');
  await screen.findByText(/selection changed/, {}, { timeout: 3000 });
  expect((await api.listTables()).items[0].approved).toBe(0);
}, 15000);

it('keeps a paid company candidate distinct from a supported match at the original price', async () => {
  const api = setup();
  await api.tableCreated({ kind: 'companies', name: 'Candidate evidence' });
  await api.tregConnected({ token: 'mock' });
  await api.tregLimitsSet(limits);
  const description = 'Clinic founded before 1980';
  const { run_id } = await api.companySearchStarted({
    table_id: 1,
    description,
    max_rows: 1,
    try_treg: true,
    expected_cost: 0.03,
  });
  await host.invoke('work_claimed', { run_id, limit: 1 });
  await host.invoke('companies_found', { run_id, companies: '[]', done: true });
  await waitFor(
    async () => expect((await api.listRuns({ table_id: 1 })).items[0].state).toBe('finished'),
    { timeout: 4000 },
  );
  history.replaceState(null, '', '/?table=1');
  render(App, { api });
  await screen.findByText(/0 of 1 confirmed.*1 candidate/, {}, { timeout: 3000 });
  await screen.findByText('Candidate');
  const row = (await api.getRow({ id: 1 })).row;
  const domain = row.cells[1].value;
  const review = {
    row_id: 1,
    domain,
    brief: description,
    checked_all: true,
    checks: [
      {
        criterion: 'Founded before 1980',
        met: true,
        evidence: 'Clinic founded in 1970',
        source: 'https://clinic.example/history',
      },
    ],
  };
  await host.invoke('companies_found', { run_id, companies: JSON.stringify([review]), done: true });
  document.dispatchEvent(new Event('visibilitychange'));
  await screen.findByText(/1 of 1 confirmed.*0 candidates/, {}, { timeout: 3000 });
  await click('Open ' + row.cells[0].value);
  await screen.findByText(/Confirmed match/);
  await screen.findByText(/Clinic founded in 1970/);
  expect((await api.listRuns({ table_id: 1 })).items[0].real_cost).toBe(0.003);
}, 12000);
