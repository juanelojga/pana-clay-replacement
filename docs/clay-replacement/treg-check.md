# Connecting Pana Leads to treg

**Pilot blocked on retention.** On 29 December 2026, [Team settings](https://treg.to/app#orgs/settings) showed answer archiving **on**. The owner chose to leave it on for now. [Step 2](https://github.com/juanelojga/pana-clay-replacement/issues/11) requires a team administrator to switch it off and confirm the change before the pilot. The owner also chose to keep treg connected and retain the five December 29 test tables. These decisions do not authorize further spending.

## Live Development results

The [December 29 pass](https://github.com/juanelojga/pana-clay-replacement/issues/85#issuecomment-8194054584) cost **$0.02475** across runs #18–27. The [treg ledger and Pana spending](https://github.com/juanelojga/pana-clay-replacement/issues/85#issuecomment-8194229777) agreed at **$0.02625** for December through the 29th UTC, including two earlier checks. Nothing remained reserved. The [local rehearsal](people-emails.md#development-rehearsal) uses simulated charges.

| Run | Development | Operation | Run maximum | Charged | Result |
| --- | --- | --- | ---: | ---: | --- |
| #16 | Earlier check | 2 email checks at $0.00075 | Unrecorded | $0.0015 | 2 Verified. A third row had no candidate to check. |
| #18 | 0.1.10 | Find people | $0 | $0 | No treg call |
| #19 | 0.1.10 | 3 email checks at $0.00075 | $0.045 | $0.00225 | 2 Verified, 1 Risky |
| #20 | 0.1.10 | Find people | $0.01 | $0 | No treg call |
| #21 | 0.1.10 | 1 email check | $0.03 | $0.00075 | Verified |
| #22 | 0.1.10 | Find people | $0.01 | $0 | No treg call |
| #23 | 0.1.10 | 1 people lookup | $0.01 | $0 | Miss |
| #24 | 0.1.10 | 1 company lookup | $0.01 | $0.007 | No row saved |
| #25 | 0.1.11 | 1 company lookup | $0.01 | $0.007 | Rejection visible, no row saved |
| #26 | 0.1.12 | 1 company lookup | $0.01 | $0.007 | 1 row persisted after refresh |
| #27 | 0.1.12 | 1 email check | $0.03 | $0.00075 | Verified |

Runs #18–24 cost $0.01 against a shared $0.095 authorization. Runs #25–27 each had separate approval. All runs with a recorded maximum stayed within it. For reconciliation, count each routed call once. Activity showed 11 routed calls and 12 provider events. The free people lookup tried two providers. Usage showed 10 charges and a headline of $0.02. The untagged row under **Spend by customer** gave the exact total of $0.02625, also the sum of the individual charges.

For a similar small test, $0.005 per check and $0.01 per lookup covered all observed charges. The configured $1 monthly and $0.50 per-run caps are test settings. No paid email lookup ran, and the sample cannot establish prices or coverage in both pilot markets.

## Seven questions for the pilot

| Question | Implementation and remaining evidence |
| --- | --- |
| Who picks the provider? | The [routed tool guide](https://treg.to/routing.md) describes provider selection and fallback. The adapter sends the owner's maximum in `X-Treg-Route-Max-Cost` in dollars on every paid request. Live routing confirmed [ADR 4](../adr/0004-treg-picks-the-provider.md). Treg chose MillionPhones for checks, Exa for company searches and QuickEnrich and AI Ark for the people search. The guide describes a reservation guard. Only some providers also enforce a settlement ceiling. Confirm the team's enabled routes honor settlement limits before authorizing paid runs. |
| What does a miss cost? | The [HTTP guide](https://treg.to/skill.md) allows billed empty results, even with HTTP 404. Capture the original charge in millionths of a dollar on a replay and the actual charge otherwise. Keep an unresolved price at the authorized maximum, including a replay missing its original price. The mock bills up to $0.001 per check and $0.003 per lookup, including misses. The one live people miss cost $0. None of the email checks or company lookups returned a miss. No email lookup ran. The two unsaved companies were billed results. |
| What is one company lookup? | Use `treg.companies.search` with the search text, a `limit` of up to 10 and a cursor only when supplied by a previous response. Save every usable company until the requested count is reached. exa charges $0.007 for 1 to 10 results and parallel $0.005 for up to 100. leadocean charges $0.001 for each, so the limit drops below 10 when the maximum per lookup is under $0.01. Stop on the requested count, no next page, repeated cursor or exhausted lookup allowance. Reserve one lookup per requested company. After Pana finishes, request at most one for each remaining slot. No table rows or existing domain list go to treg. treg passes company rows through in each provider's own shape. The trick reads the three providers that accept a description: exa, parallel and leadocean. A LinkedIn or other profile link is never taken as the company's domain. When a search ends short, the run and the finish message say how many paid companies were not saved and why. Only counts are stored, never the name or link. The owner approved multiple candidates per call in [#97](https://github.com/juanelojga/pana-clay-replacement/pull/97). [#94](https://github.com/juanelojga/pana-clay-replacement/issues/94) passed on run #26. The result conflicted with the date criterion ([#100](https://github.com/juanelojga/pana-clay-replacement/issues/100)). Paging and the other providers’ [billing blocks](https://github.com/superdesigndev/treg/blob/main/src/treg/catalog/contracts.yaml) remain untested live. |
| What counts as a check? | `treg.people.email.verify` receives only the address. A positive valid or deliverable verdict without a conflicting validity flag gives Verified. Invalid or undeliverable moves on. Accepts-any gives Risky immediately. Remember the first unclear address and try later candidates. Use the remembered one as Risky if no stronger result emerges. Live checks showed valid and accepts-any outcomes. Invalid and unclear remain unobserved. The free Not found cell in run #16 came from research. |
| How are balance and failures read? | A team credential in `X-Treg-Token` identifies the team via [`GET /auth/me`](https://github.com/superdesigndev/treg/blob/main/src/treg/routers/auth.py). Read `balance_micro` via [`GET /orgs/{org_id}/balance?limit=1`](https://github.com/superdesigndev/treg/blob/main/src/treg/routers/billing.py). Use at most one automatic refresh per minute. Keep the prior figures through an outage. The adapter handles unauthorized access, `insufficient_balance` and `funds_required` separately from provider failures. The authenticated balance matched the dashboard and decreased by the amounts paid. We did not exhaust the balance or invalidate the working credential. |
| What happens after a timeout? | [Replay rules](https://treg.to/skill.md) cover metered calls for up to 24 hours when an answer is retained. A team's own provider key may bypass replay. Save the call before sending, retry only its original key, pause after three attempts and count an unknown charge at its maximum. A missing stored response (410) or expired uncertain call blocks Resume. Reconcile the charge in treg before considering a new run. No live call timed out. Replay charges and recovery with archiving off are unverified. |
| Are answer copies off? | **No.** The team archive was on when inspected. Treg says opting out stops storing and reusing future answers across the team, including repeat discounts. Existing answers remain until support removes them or the team is deleted. Call records remain. No setting was changed. |

## Data sent and stored

The [adapter](../../com.juanelojga.leads/backend/treg.py) restricts each request to its purpose. The [wire tests](../../com.juanelojga.leads/tests/backend/test_treg_http.py) replace HTTPS and check the path, headers, payloads, receipts and error handling. The [offline service](../../com.juanelojga.leads/backend/mock_treg.py) also exercises the richer internal lookup inputs agreed in the spec.

- The email lookup has access to name, company, domain and role. The [published input](https://github.com/superdesigndev/treg/blob/main/src/treg/catalog/contracts.yaml) takes only `full_name` and `domain` for this case. Use [Flash and strict domain matching](https://treg.to/routing.md) so the separate explicit check determines the status. A lookup alone cannot mark an address Verified.
- A people lookup has access to company name, company domain and requested titles. Send the domain, titles and requested limit to `treg.people.search` with strict filters. Exclude past roles and conflicting company domains. Use a supplied source or profile URL as evidence and skip entries with no usable source. Store the provider. Do not fetch LinkedIn pages.
- Save call identity, times, amounts, status and provider in the ledger. Keep evidence on rows and pending inputs in the local work queue. A cell's total covers every receipt for that row and column across runs, including misses before a pause. The ledger outlives a deleted table. Disconnect removes the live credential. Review the [Backstage backup implications](../backend.md#what-happens-to-an-owner-token) before enabling the connection.

## If a receipt exceeds a limit

The mock caps every response at the approved price. A separate test injects a faulty receipt to check recovery. Leads records the full charge, displays a warning on the run and the treg screen, and suspends further paid work across tables. Review the charge in treg and reconcile it before reconnecting. A run affected by the bad receipt cannot continue. Stop it if it has rows left. A reconnect allows newly approved work. This detects a service error after it happens and cannot reverse a provider debit.

## Owner handoff

- **Business owner** for [#64](https://github.com/juanelojga/pana-clay-replacement/issues/64) still needs to confirm who owns and pays for the account, approve all four pilot limits and confirm whether treg and provider terms allow storage and export.
- **Team administrator** must resolve answer retention before the pilot. Separately review [Backstage backups](../backend.md#what-happens-to-an-owner-token). Provider answer retention and local credential backups are independent.
- **Operator** must get explicit approval for the exact maximum of each new paid run or resume. Use only approved test inputs. Record aggregate outcomes and costs without personal data. Stop if settlement exceeds the approved amount or any charge is unresolved.
- **Owner** can connect or replace the credential privately under **Tables → Treg**. Never paste it into chat or commit it. Local previews always use the simulator.
