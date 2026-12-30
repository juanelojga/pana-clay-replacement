import '../../../vendor/pana-design-system/design/components/segmentedcontrol/segmentedcontrol.js';
import '../../../vendor/pana-design-system/design/components/pagination/pagination.js';
import '../../../vendor/pana-design-system/design/components/tokenizer/tokenizer.js';
import '../../../vendor/pana-design-system/design/components/fileinput/fileinput.js';
import '../../../vendor/pana-design-system/design/components/table/table.js';
import '../../../vendor/pana-design-system/design/components/textinput/textinput.js';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/svelte';
import { afterEach, beforeEach, expect, vi } from 'vitest';
import { createApi } from './lib/api';
import { Trick } from './dev/mock-sdk';
import { mockHost } from '../mock-host.mjs';
import '../../../vendor/pana-design-system/design/components/dropdown/dropdown.js';

export let host: ReturnType<typeof mockHost>;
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
export const setup = () => createApi(Trick({ id: 'test', invoke: host.invoke }));
export const button = (name: string | RegExp) => screen.getByRole('button', { name });
export const click = async (name: string | RegExp) => {
  const control = await screen.findByRole('button', { name }, { timeout: 3000 });
  await waitFor(() =>
    expect(
      control.hasAttribute('disabled') || control.getAttribute('aria-disabled') === 'true',
    ).toBe(false),
  );
  return fireEvent.click(control);
};
export const input = async (label: string, value: string) =>
  fireEvent.input(await screen.findByLabelText(label, {}, { timeout: 3000 }), {
    target: { value },
  });
export const person = {
  name: 'Sam Sample',
  role: 'CTO',
  profile_link: 'https://atlas.example/sam',
  source: 'https://atlas.example/team',
};
export async function peopleTable(count = 1) {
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
    row_ids: (await api.runPreview({ column_id: 3, scope: 'all', row_ids: '[]', redo: false }))
      .reviewed_rows,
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

export async function addEmail(api: ReturnType<typeof setup>) {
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
export const emailCandidate = (local: string) => ({
  email: local + '@atlas.example',
  source: 'https://atlas.example/' + local,
  published: local === 'valid',
});
