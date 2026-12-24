import { describe, expect, it, vi } from 'vitest';
import { CompanyStore } from './companies.svelte';
import { createApi, type Api } from './api';

// Every api method fails unless a test replaces it, so new handlers need no change here.
const sdk = { id: 'com.test', query: vi.fn(), sendEvent: vi.fn(), notify: vi.fn() };
const fakeApi = (listCompanies: Api['listCompanies']): Api => ({
  ...createApi(sdk),
  listCompanies,
  companyRemoved: vi.fn().mockResolvedValue({ ok: true }),
});

describe('CompanyStore', () => {
  it('loads, then shows items', async () => {
    const store = new CompanyStore(
      fakeApi(async () => [{ id: 1, name: 'a', domain: 'a.example' }]),
    );
    expect(store.status).toBe('loading');
    await store.refresh();
    expect(store.status).toBe('ready');
    expect(store.items).toEqual([{ id: 1, name: 'a', domain: 'a.example' }]);
  });

  it('shows an error when nothing could be loaded', async () => {
    const store = new CompanyStore(
      fakeApi(async () => {
        throw new Error('x');
      }),
    );
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await store.refresh();
    expect(store.status).toBe('error');
  });

  it('keeps the data and marks it stale when a refresh fails', async () => {
    let fail = false;
    const store = new CompanyStore(
      fakeApi(async () => {
        if (fail) throw new Error('x');
        return [{ id: 1, name: 'a', domain: 'a.example' }];
      }),
    );
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await store.refresh();
    fail = true;
    await store.refresh();
    expect(store.status).toBe('ready');
    expect(store.stale).toBe(true);
    expect(store.items).toHaveLength(1);
  });

  it('runs one load at a time and one more after it', async () => {
    const listCompanies = vi.fn(async () => []);
    const store = new CompanyStore(fakeApi(listCompanies));
    const first = store.refresh();
    store.refresh();
    store.refresh();
    await first;
    await store.refresh();
    expect(listCompanies.mock.calls.length).toBeLessThanOrEqual(3);
  });

  it('refetches after a failed remove, so a company already gone disappears', async () => {
    let items = [{ id: 1, name: 'a', domain: 'a.example' }];
    const api = fakeApi(async () => items);
    api.companyRemoved = vi.fn().mockRejectedValue(new Error('That company no longer exists.'));
    const store = new CompanyStore(api);
    await store.refresh();
    items = [];
    await expect(store.remove(1)).rejects.toThrow();
    await vi.waitFor(() => expect(store.items).toEqual([]));
  });

  it('ignores a load that started before a remove', async () => {
    const both = [
      { id: 1, name: 'a', domain: 'a.example' },
      { id: 2, name: 'b', domain: 'b.example' },
    ];
    let release!: () => void;
    let calls = 0;
    const store = new CompanyStore(
      fakeApi(async () => {
        calls++;
        if (calls === 1) return both;
        if (calls === 2) {
          await new Promise<void>((r) => (release = r));
          return both; // sent before the remove: still lists company 1
        }
        return [{ id: 2, name: 'b', domain: 'b.example' }];
      }),
    );
    await store.refresh();
    const slow = store.refresh();
    await store.remove(1);
    release();
    await slow;
    expect(store.items).toEqual([{ id: 2, name: 'b', domain: 'b.example' }]);
    await vi.waitFor(() => expect(calls).toBeGreaterThanOrEqual(3));
    expect(store.items).toEqual([{ id: 2, name: 'b', domain: 'b.example' }]);
  });

  it('refreshes on mano-trick-data-changed for this trick only', async () => {
    const listCompanies = vi.fn(async () => []);
    const store = new CompanyStore(fakeApi(listCompanies));
    const stop = store.watch();
    const send = (trick_id: string) =>
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'mano-trick-data-changed', trick_id },
          source: window,
        }),
      );
    send('com.other');
    send('com.test');
    await vi.waitFor(() => expect(listCompanies).toHaveBeenCalledTimes(1));
    stop();
  });
});
