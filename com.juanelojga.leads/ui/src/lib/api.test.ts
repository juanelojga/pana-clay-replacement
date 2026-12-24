import { describe, expect, it, vi } from 'vitest';
import { call, createApi } from './api';
import type { TrickSdk } from './sdk';

const stub = (over: Partial<TrickSdk> = {}): TrickSdk => ({
  id: 'com.test',
  query: vi.fn(),
  sendEvent: vi.fn(),
  notify: vi.fn(),
  ...over,
});

describe('call', () => {
  it('returns ok results', async () => {
    await expect(call(Promise.resolve({ ok: true, n: 1 }))).resolves.toEqual({ ok: true, n: 1 });
  });
  it('turns { ok: false } into an error', async () => {
    await expect(call(Promise.resolve({ ok: false, error: 'nope' }))).rejects.toThrow('nope');
  });
  it('lets SDK errors through', async () => {
    await expect(call(Promise.reject(new Error('Request failed: 504')))).rejects.toThrow('504');
  });
});

describe('createApi', () => {
  it('lists companies with list_companies', async () => {
    const query = vi
      .fn()
      .mockResolvedValue({ ok: true, items: [{ id: 1, name: 'Atlas', domain: 'atlas.example' }] });
    await expect(createApi(stub({ query })).listCompanies()).resolves.toEqual([
      { id: 1, name: 'Atlas', domain: 'atlas.example' },
    ]);
    expect(query).toHaveBeenCalledWith('list_companies', { search: '', before: 0 });
  });
  it('follows the next page without losing earlier companies', async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        items: [{ id: 2, name: 'B', domain: 'b.example' }],
        next: 2,
      })
      .mockResolvedValueOnce({ ok: true, items: [{ id: 1, name: 'A', domain: 'a.example' }] });
    const items = await createApi(stub({ query })).listCompanies();
    expect(items.map((c) => c.id)).toEqual([2, 1]);
    expect(query).toHaveBeenLastCalledWith('list_companies', { search: '', before: 2 });
  });
  it('removes with company_removed', async () => {
    const sendEvent = vi.fn().mockResolvedValue({ ok: true });
    await createApi(stub({ sendEvent })).companyRemoved({ id: 3 });
    expect(sendEvent).toHaveBeenCalledWith('company_removed', { id: 3 });
  });
});
