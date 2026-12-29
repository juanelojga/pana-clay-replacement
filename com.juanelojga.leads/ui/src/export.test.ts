import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { afterEach, expect, it, vi } from 'vitest';
import App from './App.svelte';
import { addEmail, button, click, peopleTable } from './fixtures';
import type { ExportTableReply } from './lib/api';

afterEach(() => vi.unstubAllGlobals());

async function openExport() {
  const api = await peopleTable();
  const column_id = await addEmail(api);
  const create = vi.fn(() => 'blob:ready');
  const revoke = vi.fn();
  vi.stubGlobal(
    'URL',
    class extends URL {
      static createObjectURL = create;
      static revokeObjectURL = revoke;
    },
  );
  history.replaceState(null, '', '/?table=2');
  const view = render(App, { api });
  await screen.findByRole('button', { name: 'Export' }, { timeout: 3000 });
  return { api, column_id, create, revoke, view };
}
async function choose(scope: string) {
  await click('Export');
  await fireEvent.click(await screen.findByText(scope));
}
const first: ExportTableReply = {
  ok: true,
  columns: ['Name'],
  rows: Array.from({ length: 500 }, (_, i) => ['Team ' + i]),
  next: 500,
  exported: 501,
  left_out: 2,
  revision: 'a',
};
const last: ExportTableReply = {
  ok: true,
  columns: ['Name'],
  rows: [['End']],
  exported: 501,
  left_out: 2,
  revision: 'a',
};
it('offers no partial file after a lost page, retries from the beginning and releases the Blob', async () => {
  const { api, create, revoke, view } = await openExport();
  let fail: (err: Error) => void = () => {};
  const offline = new Promise<ExportTableReply>((_, reject) => {
    fail = reject;
  });
  const call = vi
    .spyOn(api, 'exportTable')
    .mockResolvedValueOnce(first)
    .mockReturnValueOnce(offline)
    .mockResolvedValueOnce(first)
    .mockResolvedValueOnce(last);
  await choose('Full table');
  expect((await screen.findByRole('progressbar')).getAttribute('aria-valuenow')).toBe('500');
  expect(button(/Exporting/).hasAttribute('disabled')).toBe(true);
  expect(create).not.toHaveBeenCalled();
  fail(new Error('server'));
  await screen.findByText(/No file was created/);
  expect(screen.queryByRole('link', { name: 'Download CSV' })).toBeNull();
  expect(create).not.toHaveBeenCalled();
  await click('Retry export');
  await screen.findByText(/Exported 501 people.*2 left out/);
  expect((await screen.findByRole('link', { name: 'Download CSV' })).getAttribute('href')).toBe(
    'blob:ready',
  );
  expect(create).toHaveBeenCalledTimes(1);
  expect(call.mock.calls.map(([p]) => p.offset)).toEqual(['0', '500', '0', '500']);
  view.unmount();
  expect(revoke).toHaveBeenCalledWith('blob:ready');
}, 10000);

it('stops on an equal-size edit to an earlier page', async () => {
  const { api, create } = await openExport();
  vi.spyOn(api, 'exportTable')
    .mockResolvedValueOnce(first)
    .mockResolvedValueOnce({ ...last, revision: 'b' });
  await choose('Full table');
  await screen.findByText(/table changed/i);
  expect(create).not.toHaveBeenCalled();
});

it('offers no CSV until somebody is approved and shares the prebuilt File only on a tap', async () => {
  const { api, create, column_id } = await openExport();
  const share = vi.fn().mockResolvedValue(undefined);
  const canShare = vi.fn().mockReturnValue(true);
  vi.stubGlobal('navigator', { ...navigator, share, canShare });
  await choose('Approved people');
  await screen.findByText(/Nobody in this table is approved yet/);
  expect(create).not.toHaveBeenCalled();
  await api.cellEdited({ column_id, row_id: 2, value: 'sam@atlas.example' });
  await api.personApproved({
    row_id: 2,
    revision: (await api.getRow({ id: 2 })).row.revision,
    accept_risk: true,
  });
  await choose('Approved people');
  await screen.findByText(/Exported 1 person.*0 left out/);
  const file = canShare.mock.calls[0][0].files[0];
  expect(file).toBeInstanceOf(File);
  expect(file.name).toBe('Clinics people-approved.csv');
  expect(file.type).toBe('text/csv');
  expect(share).not.toHaveBeenCalled();
  await click('Share CSV');
  expect(share).toHaveBeenCalledExactlyOnceWith({ files: [file] });
  expect(screen.getByRole('link', { name: 'Download CSV' })).toBeTruthy();
}, 9000);

it('returns focus when a refresh removes a focused download', async () => {
  await openExport();
  await choose('Full table');
  (await screen.findByRole('link', { name: 'Download CSV' })).focus();
  document.dispatchEvent(new Event('visibilitychange'));
  await waitFor(() => expect(document.activeElement).toBe(button('Export')));
  expect(screen.queryByRole('link', { name: 'Download CSV' })).toBeNull();
});

it('revokes a prepared file as soon as chat changes Do not contact even if refresh fails', async () => {
  const { api, revoke } = await openExport();
  await choose('Full table');
  (await screen.findByRole('link', { name: 'Download CSV' })).focus();
  await api.doNotContactAdded({ entries: '["atlas.example"]', reason: '' });
  vi.spyOn(api, 'getTable').mockRejectedValueOnce(new Error('offline'));
  document.dispatchEvent(new Event('visibilitychange'));
  await screen.findByText(/Couldn't refresh/);
  expect(document.activeElement).toBe(document.getElementById('screen-heading'));
  expect(screen.queryByRole('link', { name: 'Download CSV' })).toBeNull();
  expect(revoke).toHaveBeenCalledWith('blob:ready');
});
