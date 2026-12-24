// The only file that knows handler names. Components and stores call this, never the SDK.
import type { Result, TrickSdk } from './sdk';

export interface Company {
  id: number;
  name: string;
  domain: string;
}

export class HandlerError extends Error {}
export type ListCompaniesReply = Result & { items: Company[]; next?: number };

// pana:types (npm run trick:add inserts reply types above this line)

/** A handler can fail two ways: the SDK throws (non-2xx), or it returns { ok: false }. */
export async function call<T extends Result>(request: Promise<T>): Promise<T> {
  const r = await request;
  if (r && r.ok === false) throw new HandlerError(r.error || 'Something went wrong');
  return r;
}

export function createApi(trick: TrickSdk) {
  return {
    trickId: trick.id,
    companyAdded: (input: { name: string; domain: string }) =>
      call(trick.sendEvent<Result>('company_added', input)),
    companyRemoved: (input: { id: number }) =>
      call(trick.sendEvent<Result>('company_removed', input)),
    listCompanies: async () => {
      const items: Company[] = [];
      let before = 0;
      do {
        const page: ListCompaniesReply = await call(
          trick.query<ListCompaniesReply>('list_companies', { search: '', before }),
        );
        items.push(...page.items);
        before = page.next ?? 0;
      } while (before);
      return items;
    },
    // pana:api (npm run trick:add inserts methods above this line)
  };
}

export type Api = ReturnType<typeof createApi>;
