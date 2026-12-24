// Local development only: never part of the build (see main.ts).
// Same shape and failure modes as the real SDK (docs/frontend.md §16).
//
// In the browser console:
//   localStorage.mockMode = 'empty' | 'error' | 'slow' | ''   then reload
//   mock.add('Atlas', 'atlas.example')
//   mock.reset()             back to the seed data
import type { QueryParams, TrickSdk } from '../lib/sdk';
import { normalizeDomain } from '../lib/domain';
import type { Company } from '../lib/api';

interface Db {
  next: number;
  items: Company[];
}

const KEY = 'mock-com.juanelojga.leads';
const seed = (): Db => ({
  next: 4,
  items: [
    { id: 3, name: 'Northstar Labs', domain: 'northstar.example' },
    { id: 2, name: 'Pine Works', domain: 'pine.example' },
    { id: 1, name: 'Mesa Studio', domain: 'mesa.example' },
  ],
});

type Handler = (db: Db, input: Record<string, unknown>) => unknown;

// Mirror manifest.json: one function per query and event.
const handlers: { query: Record<string, Handler>; event: Record<string, Handler> } = {
  query: {
    overview: (db) => ({ ok: true, count: db.items.length }),
    list_companies: (db, { search = '', before = 0 }) => {
      const term = String(search).trim().toLowerCase();
      const domain = normalizeDomain(term) || term;
      const cursor = Number(before);
      if (!Number.isSafeInteger(cursor) || cursor < 0)
        return { ok: false, error: 'Use a valid company id for the next page.' };
      const found = db.items.filter(
        (c) =>
          (!cursor || c.id < cursor) &&
          (c.name.toLowerCase().includes(term) || c.domain.includes(domain)),
      );
      const items = found.slice(0, 100);
      return found.length > 100 ? { ok: true, items, next: items[99].id } : { ok: true, items };
    },
    // pana:mock-query (npm run trick:add inserts query handlers above this line)
  },
  event: {
    company_added: (db, input) => {
      const name = String(input.name ?? '').trim();
      const domain = normalizeDomain(String(input.domain ?? ''));
      if (Array.from(name).length > 200)
        return { ok: false, error: 'Use 200 characters or fewer for the company name.' };
      if (!name) return { ok: false, error: 'Enter a company name.' };
      const labels = domain.split('.');
      if (
        domain.length > 253 ||
        labels.length < 2 ||
        /^\d+$/.test(labels.at(-1)!) ||
        labels.some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))
      )
        return { ok: false, error: 'Enter a domain like example.com.' };
      if (db.items.some((c) => c.domain === domain))
        return { ok: false, error: 'That domain is already on the list.' };
      const id = db.next++;
      db.items.unshift({ id, name, domain });
      return { ok: true, id };
    },
    company_removed: (db, { id }) => {
      const index = db.items.findIndex((c) => c.id === id);
      if (index < 0) return { ok: false, error: 'That company no longer exists.' };
      db.items.splice(index, 1);
      return { ok: true };
    },
    // pana:mock-event (npm run trick:add inserts event handlers above this line)
  },
};

const read = (): Db => JSON.parse(localStorage.getItem(KEY) || 'null') || seed();
const write = (db: Db) => localStorage.setItem(KEY, JSON.stringify(db));
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function Trick({ id }: { id: string }): TrickSdk {
  async function run(kind: 'query' | 'event', name: string, input: Record<string, unknown>) {
    const mode = localStorage.getItem('mockMode') || '';
    await wait(mode === 'slow' ? 3000 : 150);
    if (mode === 'error') throw new Error('Request failed: 500');
    const fn = handlers[kind][name];
    if (!fn) throw new Error('Request failed: 404');
    const db = mode === 'empty' ? { next: 1, items: [] } : read();
    const out = fn(db, input);
    if (kind === 'event') {
      if (mode === 'empty') localStorage.removeItem('mockMode');
      write(db);
    }
    return structuredClone(out);
  }

  const sdk: TrickSdk = {
    id,
    query: (name: string, params: QueryParams = {}) =>
      run(
        'query',
        name,
        Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])),
      ) as never,
    sendEvent: (name: string, payload: Record<string, unknown> = {}) =>
      run('event', name, payload) as never,
    notify: async (message: string) => console.info('[mock notify]', message),
  };

  // What the agent would do from chat, followed by Pana's data-changed message.
  Object.assign(window, {
    mock: {
      add: async (name: string, domain: string) => {
        const out = await sdk.sendEvent('company_added', { name, domain });
        window.postMessage({ type: 'mano-trick-data-changed', trick_id: id }, '*');
        return out;
      },
      reset: () => {
        localStorage.removeItem(KEY);
        window.postMessage({ type: 'mano-trick-data-changed', trick_id: id }, '*');
      },
    },
  });
  return sdk;
}
