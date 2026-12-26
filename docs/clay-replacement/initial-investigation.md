# Replacing Clay in Pana

**Initial investigation · 23 December 2026**

[Original research notes](initial-investigation.txt) · [Draft PRD](clay-prd-v2-treg.md) §§ 4, 6, 10–11 · [Agreed PRD](prd.md)

**Can Pana find the right person at enough companies to make a list useful?** That is the first question to test. A verifier can check an address once we have a candidate. It cannot tell us whether we picked the right employer, found the right buyer or missed a better contact.

**Recommendation for the pilot.** Start with one real list. Let Pana research companies, score fit and find people. Pay only to check candidate work emails through MillionVerifier on treg. Record where each company drops out of the process. If most losses happen before verification, compare paid discovery on those same companies.

This is a proposal. We have checked published prices and documentation. We have no Pana benchmark, provider receipts of our own or agreed minimum coverage yet.

## What would replace Clay for the team?

The draft reports a Clay bill of **$349 per month** and describes a workflow last clearly observed in September 2025. Before using that bill as a savings target, confirm who still uses Clay, what they need to keep and when the plan renews. If the team has stopped using it, the next outreach list gives us a better measure of demand.

For that list, the useful outcome is a CSV a teammate can review and hand off. For example, suppose the owner wants operations leaders at companies that sell to hospitals.

| Step | Who does the work | What the reviewer can check |
| --- | --- | --- |
| Import and deduplicate | The Trick groups duplicate domains and records skips. | How many distinct companies entered the run? |
| Qualify | Pana looks for evidence that each company sells to hospitals. | Does the source support the fit decision? |
| Find people | For companies marked **Fit**, Pana looks for a current Head of Operations or COO. | Does the source connect this person to this role at this company? |
| Find and verify | Pana finds a published work address or infers candidates from an observed company pattern. The Trick checks up to three, stopping at the first valid result. | Was the address published or inferred? What did the verifier return? |
| Review and export | A person reviews the draft and approves or rejects it. The Trick rechecks Do not contact before export. | Which approved contacts made it into the CSV, and why were others excluded? |

Keep evidence for the role separate from the email status. A valid mailbox can belong to someone else. A catch-all domain can accept mail for any name. Under the draft, inconclusive results stay **Risky**, unchecked candidates stay **Probable**, and missing candidates are **Not found**. The pilot sends no messages.

## Which work is worth outsourcing?

The original investigation started with a fully independent data platform, then explored buying data directly and through a gateway. The choice depends on what our lists lack.

| Approach | What it buys us | When to revisit it |
| --- | --- | --- |
| Pana research with optional verification | We can start from a CSV, keep sources and test the workflow without a monthly data plan. | Test first. Measure Pana time and coverage on companies with sparse public information. |
| Paid discovery through treg | Try a specific company, person or email lookup for a gap Pana leaves. | If an audit shows repeated misses at one step, measure how many the lookup recovers. |
| Direct CompanyEnrich subscription | A second source for company search, people and work emails. | Compare on the same inputs if paid discovery helps and recurring volume could justify a plan. |
| Maintain our own index | Regional data such as Overture Maps and public registries could seed company and location search. | Consider if we repeatedly need the same market. Budget for matching entities to domains, refreshing records and auditing rights. A location record still leaves the buyer unknown. |

The original self-hosted proposal aimed to import 100,000 businesses, research 10,000 websites and audit 500 records. That experiment measures database quality. A smaller list can answer our immediate question about finding contacts. The original crawling infrastructure, local models, campaign tools and subscription billing estimates belong to the standalone product explored in the notes.

## What would a run cost?

### Checking addresses Pana already found

[MillionVerifier on treg](https://treg.to/tools/millionverifier) lists **$0.00178 per billable check**. Invalid results can cost money. With treg's platform key, unknown and catch-all outcomes settle at zero. For a conservative preview, count every possible attempt as billable.

| Eligible people | One billable check each | Three billable checks each |
| ---: | ---: | ---: |
| 100 | $0.178 | $0.534 |
| 300 | $0.534 | $1.602 |
| 1,000 | $1.78 | $5.34 |

At this rate, 100 people with up to three candidates need a ceiling of **$0.54** when displayed in whole cents. Round the total up once. Exclude suppressed and completed rows, and count fewer candidates when known. Pana research time, usage and human review are separate costs.

**One detail to resolve with the draft.** Section 6 describes automatic provider selection. [treg's API documentation](https://treg.to/docs) says the caller chooses the provider and treg does not automatically fail over. The pilot can use the named MillionVerifier endpoint. Confirm what gets charged after a timeout before retrying a request whose outcome is unknown.

### Buying discovery as well as verification

The original comparison assumes 1,000 companies found and enriched, 300 qualifying companies, one person and one email per qualifying company, and 300 successful verifications. Both paths use [BounceBan through treg](https://treg.to/tools/bounceban) for the final check. These are idealized examples in USD.

| Operation | [CompanyEnrich Pro](https://companyenrich.com/pricing) | [BlitzAPI through treg](https://treg.to/tools/blitzapi) |
| --- | ---: | ---: |
| Find 1,000 companies | 1,000 credits | $1.00 |
| Enrich 1,000 companies | 1,000 credits | $1.00 |
| Find 300 people | 600 credits | $0.30 |
| Find 300 new work emails | 3,000 credits | $0.30 |
| Verify 300 addresses | $1.20 | $1.20 |
| **Allocated cost for the run** | **$17.89** | **$3.80** |
| **Allocated cost per verified result** | **$0.0596** | **$0.0127** |

The CompanyEnrich estimate values 5,600 credits at $149 per 50,000. Buying Pro for this run alone would cost **$150.20** including verification, about **$0.50 per result**. The BlitzAPI example assumes every required input is available, including a profile URL for email discovery. Extra lookups, multiple candidates and misses change the comparison.

[treg's published enrichment run](https://treg.to/pricing) illustrates the difference. It started with 50 companies, kept 27 after filtering and returned 20 deliverable leads for $2.33. That works out to **$0.1165 per deliverable lead**. It used a different mix of providers and did not measure our team's approval rate.

## How to decide after the pilot

Before testing, ask the list owner to specify the target roles and markets, minimum acceptable number of approved contacts, maximum time for the list and spending limit. Check [treg's terms](https://treg.to/terms), [privacy policy](https://treg.to/privacy) and each provider's conditions for sharing, retention, deletion and CSV export. Limit verification to the candidate work email and exclude Do not contact matches before lookup.

1. **Research 50 representative companies.** Record elapsed time, Pana usage, fit decisions and source links. Have a reviewer check 20 answers, including misses. The draft proposes at least 18 correct. Track wrong employers and stale roles separately.
2. **Trace 10 companies through verification.** Choose them before seeing who has a published email. Record how many fit, have a supported contact, have candidates and yield a verified address. Compare the preview with actual charges. Review drafts and check the approved export against the suppression list.
3. **Investigate the largest loss.** If Pana misses people, test paid people search. If it finds people but lacks addresses, test email discovery. If most candidates are catch-all, measure that separately. Buying more names may leave the same problem.
4. **Expand only if the result could change the decision.** The original notes proposed comparing providers on 500 companies across the US, Ecuador, Colombia and Mexico. Use markets the team actually needs. Give each provider the same starting data and review criteria, and report results by market.

For each run, count distinct companies and distinct people separately. Record the cost of every billable miss and retry.

| Measure | Calculation |
| --- | --- |
| Company coverage | Fit companies with at least one verified, correctly matched person ÷ all fit companies |
| Export yield | Fit companies with at least one approved, eligible contact in the CSV ÷ all fit companies |
| Provider cost per approved contact | Total provider spend ÷ distinct approved contacts exported |
| Value of a paid fallback | Additional spend ÷ additional distinct approved contacts it contributed |

If no contacts qualify, report the spend and zero results. Leave the unit cost undefined. Keep verification alone if the baseline meets the owner's targets. Add a paid lookup only if it recovers enough additional approved contacts within the agreed time and budget.
