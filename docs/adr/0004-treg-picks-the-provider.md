# treg picks the provider, under a price the owner sets

treg can call one named provider or use its own tools, which try several and fall back when one misses. We use its own tools because they should answer more often. Their price is not fixed in advance, so every call carries a maximum price set by the owner, and a run shows calls times that maximum before it starts.

## Considered Options

- **One named provider per job.** Predictable cost and a constant source, but no fallback when that provider has no answer.
- **The owner picks a provider per column.** Asks owners to compare providers they do not know.

## Consequences

treg's API docs say it does not choose providers, while its agent guide describes tools that do. Confirm the behaviour and the charge for a miss with a real call before building on it. If treg does not pick, fall back to one named provider per job, starting with MillionVerifier for email checks.
