---
name: com.juanelojga.leads
description: "Keep a company prospect list in Pana Leads. Add, find, count or remove a company by name and domain."
---

# Pana Leads

- Query `overview` returns `{ ok, count }` for “How many companies are on my list?”
- Event `company_added` takes `{ name: string, domain: string }` for “Add Atlas at atlas.example” and returns `{ ok, id }`. Ask for missing information. Use a bare hostname. Domains are unique after ignoring case, a leading `www.` and a trailing dot.
- Event `company_removed` takes `{ id: integer }` and returns `{ ok }`. For “Remove Atlas”, look up the current id and confirm the exact name and domain with the user before removing. Resolve any ambiguity first.
- Query `list_companies` takes `{ search: string, before: string }` for “Find Atlas” or “List my companies”. Search by name or domain, or use an empty string for all companies. Start with `before: "0"`. It returns `{ ok, items: [{ id, name, domain }], next? }` newest first. If `next` is present, pass it as a string in `before` to continue the same search.
<!-- pana:handlers (npm run trick:add inserts new handlers above this line) -->

The screen lets the user search by name or domain, add a company and confirm a removal. Report errors from `{ ok: false, error }`. Saving a company never starts outreach.
