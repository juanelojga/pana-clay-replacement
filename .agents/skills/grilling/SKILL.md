---
name: grilling
description: Grill the user relentlessly about a plan, decision, or idea. Use when the user wants to stress-test their thinking, or uses any 'grill' trigger phrases.
---

<!-- Adapted for Pana tricks from mattpocock/skills `skills/productivity/grilling` @ 1fffdf0 (MIT). See ../CREDITS.md. -->

Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it.

Work the tree **one question at a time**. The **frontier** is every decision whose prerequisites are already settled. Pick the frontier question that unblocks the most other decisions, ask it, wait for the answer, then recompute the frontier and pick the next.

Ask in **interactive mode**: use the harness's question dialog (`AskUserQuestion` in Claude Code) with exactly one question per call.

- Make the question stand on its own: the user may see only the dialog, so include the fact or trade-off it turns on.
- Offer 2 to 4 options. Put your recommended answer first, labelled "(Recommended)", and give each option's consequence in its description.
- For a question with no sensible options (a name, a number, a market), offer your best guesses and let the user type their own.

Without a question dialog, ask the same single question in chat, using this format, and word it so "yes" accepts your recommended answer:

```
❓ **<question title>**: <question body, including the options if there are several>

➡️ <your recommended answer>
```

Look up facts from the repository and available tools, before asking the question that depends on them. Use a fresh subagent when delegation is available and authorized. Only decisions go to the user.

The session is done when the frontier is empty: every branch of the design tree visited, every fact looked up, nothing left silently assumed. Do not act on it until the user confirms you have reached a shared understanding.
