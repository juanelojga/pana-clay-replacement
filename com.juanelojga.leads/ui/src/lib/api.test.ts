import { afterEach, expect, it } from 'vitest';
import { call, createApi, HandlerError } from './api';
import { Trick } from '../dev/mock-sdk';
import { mockHost } from '../../mock-host.mjs';

afterEach(() => localStorage.clear());
it('reports business errors separately from transport errors', async () => {
  await expect(call(Promise.resolve({ ok: false, error: 'No rows' }))).rejects.toThrow(
    HandlerError,
  );
  await expect(call(Promise.reject(new Error('Request failed: 504')))).rejects.toThrow('504');
});
it('uses a private mock install with real value checks and one page per query', async () => {
  const host = mockHost();
  try {
    const api = createApi(Trick({ id: 'test', invoke: host.invoke }));
    const { id } = await api.tableCreated({ name: 'Atlas', kind: 'companies' });
    expect((await api.listTables()).items[0].name).toBe('Atlas');
    const values = JSON.stringify({ 1: 'Atlas', 2: 'www.atlas.example.' });
    await api.rowAdded({ table_id: id, values });
    await expect(api.rowAdded({ table_id: id, values })).rejects.toThrow(
      'Domain: That domain is already in this table.',
    );
    expect(
      (
        await api.listRows({
          table_id: id,
          search: '',
          direction: 'asc',
          sort: '',
          offset: 0,
          filters: '[]',
        })
      ).items[0].cells[2]?.value,
    ).toBe('atlas.example');
  } finally {
    host.close();
  }
});
