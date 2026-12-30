import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { expect, it, vi } from 'vitest';
import App from './App.svelte';
import { addEmail, button, click, host, input, peopleTable, setup } from './fixtures';
import type { FormulaPreviewReply } from './lib/api';

async function choose(label: string, value: string) {
  await fireEvent.change(await screen.findByLabelText(label), { target: { value } });
}

it('previews the latest formula only, retains invalid text and saves without a run', async () => {
  const api = setup();
  await api.tableCreated({ name: 'Hospitals', kind: 'companies' });
  await api.rowAdded({ table_id: 1, values: '{"1":"Atlas","2":"atlas.example"}' });
  const preview = vi.spyOn(api, 'formulaPreview');
  let finish!: (value: FormulaPreviewReply) => void;
  preview.mockImplementationOnce(() => new Promise((resolve) => (finish = resolve)));
  render(App, { api });
  await click(/^Hospitals/);
  await click('Add column');
  await input('Column name', 'Label');
  await choose('Column type', 'formula');
  await input('Formula', '{Name}');
  await waitFor(() => expect(preview).toHaveBeenCalledTimes(1));
  await input('Formula', '{Domain}');
  await input('Formula', '{Bad}');
  document.dispatchEvent(new Event('visibilitychange'));
  expect(preview).toHaveBeenCalledTimes(1);
  finish({ ok: true, items: [{ row_id: 1, name: 'Atlas', result: 'old answer', error: '' }] });
  await screen.findByText('Unknown column {Bad}.');
  expect(screen.queryByText('old answer')).toBeNull();
  expect(preview).toHaveBeenCalledTimes(2);
  expect(screen.queryByLabelText('Only run if')).toBeNull();
  expect(screen.queryByText('Test on 5 rows')).toBeNull();
  await click('Save column');
  const field = screen.getByLabelText('Formula') as HTMLTextAreaElement;
  await waitFor(() => expect(document.activeElement).toBe(field));
  expect(field.value).toBe('{Bad}');
  await input('Formula', 'JOIN("Visit ", {Domain})');
  await screen.findByText('Visit atlas.example');
  await click('Save column');
  await screen.findByRole('columnheader', { name: 'Label' }, { timeout: 3000 });
  await click('Open Atlas');
  await screen.findByText('Visit atlas.example');
  expect(screen.queryByRole('button', { name: 'Edit Label' })).toBeNull();
  expect((await api.listRuns({ table_id: 1 })).items).toHaveLength(0);
}, 12000);

it('keeps a message brief after an error and asks before a free Approved test', async () => {
  const api = await peopleTable();
  const email = await addEmail(api);
  await api.cellEdited({ row_id: 2, column_id: email, value: 'sam@atlas.example' });
  const person = (await api.getRow({ id: 2 })).row;
  await api.personApproved({ row_id: 2, revision: person.revision, accept_risk: true });
  render(App, { api });
  await click(/^Clinics people/);
  await click('Add column');
  await input('Column name', 'Greeting');
  await choose('Column type', 'message_draft');
  await input('Instructions', 'Greet in Spanish');
  await input('Maximum words', '19');
  await choose('Only run if', 'approved');
  await click('Test on 5 rows');
  await screen.findByText('Choose a length from 20 to 300 words.');
  await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Maximum words')));
  expect(screen.getByDisplayValue('Greet in Spanish')).toBeTruthy();
  await input('Maximum words', '40');
  await click('Test on 5 rows');
  const confirm = await screen.findByRole('alertdialog', {}, { timeout: 3000 });
  expect(confirm.textContent).toMatch(/Greet in Spanish/);
  expect(confirm.textContent).toMatch(/40 words/);
  expect(confirm.textContent).toMatch(/Pending/);
  expect(confirm.textContent).toMatch(/No treg cost/);
  await click('Cancel');
  expect((await api.listRuns({ table_id: 2 })).items).toHaveLength(0);
  const draft = (await api.getTable({ id: 2 })).columns.at(-1)!;
  expect(draft.draft).toBe(true);
  expect(draft.only_run_if).toEqual({ op: 'approval_is', value: 'approved' });
  expect(draft.settings).toEqual({ instructions: 'Greet in Spanish', max_words: 40 });
}, 15000);

it('shows the cited source by the decision and preserves an in-place message edit', async () => {
  const api = await peopleTable();
  const email = await addEmail(api);
  await api.cellEdited({ row_id: 2, column_id: email, value: 'sam@atlas.example' });
  const { id } = await api.columnAdded({
    table_id: 2,
    name: 'Greeting',
    type: 'message_draft',
    settings: '{"instructions":"Greet","max_words":20}',
    only_run_if: '',
  });
  const inputRun = { column_id: id, scope: 'test', row_ids: '[]', redo: false } as const;
  const plan = await api.runPreview(inputRun);
  const { run_id } = await api.runStarted({
    ...inputRun,
    row_ids: plan.reviewed_rows,
    expected_rows: 1,
    expected_cost: 0,
  });
  const {
    items: [job],
  } = (await host.invoke('work_claimed', { run_id, limit: 1 })) as {
    ok: boolean;
    items: { work_id: number; facts: { id: string }[] }[];
  };
  await host.invoke('answers_saved', {
    run_id,
    answers: JSON.stringify([
      { work_id: job.work_id, value: 'Hello Sam', facts_used: [job.facts[0].id] },
    ]),
  });
  const sample = render(App, { api });
  await click(/^Clinics people/);
  await fireEvent.click(await screen.findByText('Columns'));
  await click('Edit Greeting');
  const results = await screen.findByRole('list', { name: 'Test answers' });
  expect(results.textContent).toContain('Hello Sam');
  expect(results.textContent).toContain('Facts used');
  expect(results.querySelector('a')?.getAttribute('href')).toBe('https://atlas.example/team');
  await click('Remove column');
  const removal = await screen.findByRole('alertdialog');
  expect(removal.textContent).toContain('Pending');
  expect(removal.textContent).toContain('approved export');
  await click('Cancel');
  sample.unmount();
  await api.columnSaved({ id });
  history.replaceState(null, '', '/?row=2');
  render(App, { api });
  const panel = await screen.findByRole('region', { name: 'Review Sam Sample' });
  expect(panel.textContent).toContain('Hello Sam');
  expect(panel.querySelector('a')?.getAttribute('href')).toBe('https://atlas.example/team');
  await click('Edit Greeting');
  await input('Greeting', 'Hi Sam');
  expect(button('Approve').hasAttribute('disabled')).toBe(true);
  vi.spyOn(api, 'cellEdited').mockRejectedValueOnce(new Error('network'));
  await click('Save value');
  await screen.findByText(/Couldn't save your change/);
  document.dispatchEvent(new Event('visibilitychange'));
  expect(screen.getByDisplayValue('Hi Sam')).toBeTruthy();
  await click('Cancel');
  await click('Approve');
  await click('Approve anyway');
  await screen.findByText('Approved Sam Sample.');
  await click('Edit Greeting');
  await input('Greeting', 'Hi Sam');
  await click('Save value');
  await screen.findByText(/Pending again because the message changed/);
  expect((await api.getRow({ id: 2 })).row.approval).toBe('pending');
}, 15000);
