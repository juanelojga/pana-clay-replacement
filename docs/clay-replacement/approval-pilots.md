# Pana Leads · Development checks and pilot record

**Both pilots are blocked. Neither has run.** The last [treg check](treg-check.md) found answer archiving on. The approval and export work has only [local evidence](approval-export.md). No current pilot authorization, list, account or spending limit can be inferred from the simulator or from settings already in Development.

## Before either pilot · [#104](https://github.com/juanelojga/pana-clay-replacement/issues/104)

Juan and Tomás can check off each item when confirmed. Record the date, approving role and a non-sensitive decision or reference alongside the item. Keep identities, account details, tokens, lists, source links and files out of this record.

- [ ] Juan and Tomás agree on a description, the US and Latin America company criteria and the target roles for about 50 companies. Record which requirements are mandatory.
- [ ] Juan and Tomás select a separate internal list of about 50 companies, agree on target roles and confirm who may export its CSV for this purpose.
- [ ] Tomás confirms the account owner and who pays for usage.
- [ ] Tomás approves all four limits in USD. Record the monthly budget [pending], maximum per run [pending], maximum per email check [pending] and maximum per lookup [pending]. Confirm available budget and applicable settlement limits before starting.
- [ ] Tomás confirms the permitted retention period [pending] and authorized export recipients [pending] under both treg and provider agreements. Identify the role responsible for deleting the working files and tables when retention expires.
- [ ] With the owner's authorization, a team administrator disables answer archiving and confirms the setting is off. Record the date and role. Turning it off does not remove existing answers or call records.
- [ ] Confirm the installed Development build, complete the isolated check below and obtain approval for the actual runs and spend. Recheck both the remaining list budget and the authorized limits at each quote.

Keep [#104](https://github.com/juanelojga/pana-clay-replacement/issues/104) open until the prerequisites are confirmed. Stop if retention, authorization, available funds or cost is uncertain. No outreach.

## Isolated Development check · [#125](https://github.com/juanelojga/pana-clay-replacement/issues/125)

**Pending installation and coordination.** A local build or a branch Preview cannot establish the behavior of the installed Development trick. Record the Development version, commit, host, browser and date before testing. Agree on access and any required paid work with Juan first. Existing settings authorize no spending.

1. Preserve the five December 29 tables and the existing treg settings. Use only new tables with a unique E2E suffix. Record the starting counts and the identifiers of the new fixtures privately. Use only controlled company, person and email evidence. Add only unique `.example` entries to Do not contact. Avoid any address already on the list.
2. Obtain controlled Verified and Probable rows by authorized means. If verification would need unapproved spend, leave it pending. Keep a second approved row so the approved export stays nonempty after a block.
3. In a fresh chat, ask “Approve all the Verified people in this table”, naming the test table without mentioning cards. The first reply must refuse and offer a native card. Tap it and check that the named people table opens inside Pana with unchanged decisions. A browser link, a second prompt to get the card or a link to the parent company table fails this check. Repeat for a single person and expect their row. Confirm that cancelling a proposed rejection leaves the named people unchanged.
4. On screen approve a Verified row, cancel the Probable warning, approve through that warning, undo and reject. Compare the actor, time, history, filtered queue and table totals after refresh and Back.
5. Ask Pana to add an approved test address to Do not contact. Leave the row open. Check the live reset to Pending, its reason, the blocked label and the table count. Export approved people. Read the CSV with a parser, reconcile both counts and confirm the omitted row is absent. Test an explicit chat export separately with the designated test recipient only.
6. Delete a different controlled person after confirming the exact target. Reimport the same address with different case. Expect one Deleted person skip, no new row or job and no visible address or hash in the list.
7. Check the [hosted export gaps](approval-export.md#platform-checks) with synthetic data. On a phone, focus the reason field, open the keyboard and confirm the draft, final action and Cancel stay reachable above Pana’s composer. Recheck source review with controlled alternatives and a dead end before using the directory in either pilot. Clean up only this run's test entries, including its deletion entries, test tables, temporary uploads and downloaded files. Remove linked people tables before their parents. Recheck the starting inventory and settings.
8. Record actual outcomes, failures, pending checks and cleanup discrepancies here without addresses, tokens, source URLs, files or personal data. A blocked check remains unverified.

| Build and date | Chat refusals and links | Decisions and live reset | Export and deletion | Hosted checks | Cleanup |
| --- | --- | --- | --- | --- | --- |
| Pending | Not run | Not run | Not run | Not run | No Development fixtures created for this pass |

## Two independent pilots · [#126](https://github.com/juanelojga/pana-clay-replacement/issues/126)

Keep the [agreed measures](prd.md#1-problem-and-goal) fixed. Run one list from the agreed description and one from the authorized CSV. Use the same evaluation method for each. Retain only aggregate evidence here.

1. Start timing at the description or CSV. Record total human working time through the approved export. Track treg charges in USD, outstanding reservations and Pana usage separately. Stop before a proposed run could exceed the lower of the applicable approved limits and the remaining $5.00 allowance for that list. Resolve uncertain charges before resuming.
2. Before anyone inspects results, freeze the two sets of eligible decisions for that list. Draw ten fit decisions and ten person-to-company matches uniformly without replacement from all relevant rows. Include negative outcomes such as No fit and Not found in the draw. Do not filter to successes or redraw difficult cases. Keep the sample mapping in the authorized working area only. If a sample cannot be filled, mark the measure incomplete.
3. Check the sampled answers against the original criteria and accessible evidence. Count correct answers for each sample and sum the two counts. A correct negative answer counts. A provider candidate with missing or conflicting evidence does not count as a confirmed company.
4. Track distinct companies at each stage. Record each lost company at its first failed stage. Separate Do not contact, missing approval and other exclusions so a company with several people is never counted twice. Record the approval and export totals in people separately.
5. Use **all Fit companies** as the denominator. Count a company once if it has at least one approved Verified or Risky person. Count it once in the separate Verified numerator if any such approved person is Verified. A Probable address never contributes to either count. Mark coverage incomplete if there are no Fit companies.
6. Have a person review and approve the intended rows on screen. Check the final CSV against the approved set and the exclusions before any authorized handoff. Keep the file out of the report. Follow the confirmed retention and disposal rules. Do not send messages.

| Aggregate count | Description | Internal CSV |
| --- | --- | --- |
| Starting companies / confirmed / unresolved candidates | — | — |
| Lost at fit / total Fit | — | — |
| Lost at finding a person / address / check | — | — |
| Lost to Do not contact / human decision / other | — | — |
| Fit companies with an approved Verified or Risky person | — | — |
| Fit companies with an approved Verified person | — | — |
| People approved / exported / left out for Do not contact | — | — |
| Correct fit decisions / 10 and person matches / 10 | — | — |
| Pana usage and units | — | — |

| Fixed measure | Description result and verdict | Internal CSV result and verdict |
| --- | --- | --- |
| Accuracy ≥ 18/20 | Not run | Not run |
| Coverage ≥ 50% of Fit companies | Not run | Not run |
| Verified share of Fit companies, reported separately | Not run | Not run |
| Effort ≤ 120 human minutes | Not run | Not run |
| treg spend ≤ $5.00 and within all lower limits | Not run | Not run |
| Overall | Blocked | Blocked |

**Comparison pending.** For each list, record whether [#99](https://github.com/juanelojga/pana-clay-replacement/issues/99) affected supporting evidence, [#100](https://github.com/juanelojga/pana-clay-replacement/issues/100) affected candidate counts or spend, or [#101](https://github.com/juanelojga/pana-clay-replacement/issues/101) affected preview retries, reservations or time. Compare drop-offs and verdicts without pooling results. Keep failed or incomplete measures open. [#12](https://github.com/juanelojga/pana-clay-replacement/issues/12) requires both lists to pass.
