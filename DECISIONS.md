# DECISIONS.md

---

## 1. Agent Thoughts — Show, hide, or always visible?

**Decision:** Hidden by default, revealed on demand via a collapsible toggle.

Agent thoughts are surfaced through two separate UI elements: coordinator-level thoughts appear as a collapsible "Coordinator reasoning" section above the task list, and task-level thoughts are a per-card toggle labelled "Agent reasoning." Neither is open by default.

The target user is a financial analyst, not a developer. Analysts care about *what was found* and *whether it can be trusted* — not the internal monologue that got there. Showing thoughts by default would add cognitive load on every interaction, making the panel feel like a debugger. That said, thoughts are not discarded: they are genuinely useful to power users, auditors, and anyone who wants to understand *why* the coordinator stopped the Meta fetch early or *how* the synthesis agent framed its output. Making them opt-in keeps the primary flow clean while preserving the signal for those who want it.

What would cause me to reconsider: if user research showed analysts frequently asking "why did the coordinator do X?" — that would be evidence that thoughts should be more prominent, possibly auto-expanded for the most recent coordinator decision.

---

## 2. Parallel Task Layout — How to show simultaneous execution in a vertical list?

**Decision:** A "Parallel · N agents" label divides the list at the group boundary, and the group tasks are wrapped with a shared left-rail vertical line acting as a visual bracket.

A plain vertical list makes parallel tasks look sequential. Three separate design patterns solve this: (a) a horizontal/grid layout, (b) overlapping/stacked cards, (c) a shared visual container. I chose (c) — a labeled divider + left-rail bracket — because it works in a constrained single-column panel without breaking the vertical reading flow, and because the label makes the parallelism *explicit* rather than just implied by visual proximity. The bracket line signals "these are co-running" at a glance without requiring a Gantt chart or swimlane layout.

What would cause me to reconsider: if the panel were ever rendered at wider breakpoints (≥900px), a 2-column grid for parallel tasks would communicate simultaneity more naturally. I'd also revisit if user testing showed confusion about whether the bracket meant "dependency" vs "parallel."

---

## 3. Partial Outputs (is_final: false) — Inline, collapsed, or discarded?

**Decision:** Intermediate partial outputs are suppressed for non-synthesis tasks; only the final output is shown. For the synthesis task (t_005), streaming partials appear inline and are replaced by the final version on arrival.

There are two competing interests: showing the analyst that work is happening (trust signal), and not cluttering the card with intermediate data that will be superseded. For data-fetching tasks (filing_fetcher), the partial output typically says "Apple R&D spend: 2019 $16.2B…" — a data fragment that is strictly worse than the final summary. Showing it prominently would make analysts read it and mentally commit to a number before the cleaner final version arrives. For the synthesis task, partials are meaningful because they show the agent is *constructing* the answer in real time, which builds confidence in the output rather than creating noise.

Implementation: the `outputs` array in state retains all partials, but `TaskCard` only renders `task.finalOutput`. If `finalOutput` is not yet set (i.e., all outputs so far are `is_final: false`), no output is shown — the running spinner is sufficient feedback.

What would cause me to reconsider: if tasks emitted many more meaningful intermediate steps (e.g., page-by-page SEC filing progress), a collapsible log of partials would be worth adding to give the analyst a progress sense during long-running fetches.

---

## 4. Cancelled with reason: "sufficient_data" — Positive, neutral, or alarming?

**Decision:** Positive-neutral. Labelled "Resolved — Sufficient Data" in sky-blue (not red, not grey), with a brief inline explanation card.

The key constraint from the spec is: *this is not a failure*. The coordinator made an intentional, correct decision. If I used the same grey/muted treatment as a "queued" task or the red of a failed task, an analyst scanning the panel would either ignore it or panic. Sky-blue was chosen because it is distinct from the amber (running) and emerald (complete) in the status palette, and because it reads as informational rather than alarming. The label "Resolved" is preferable to "Cancelled" in analyst-facing copy — "Cancelled" implies something went wrong; "Resolved" implies a decision was made.

The brief explanation card ("3 of 4 peers fetched. Coordinator proceeding with available data.") is shown inline beneath the status badge. It uses the same `message` field from the event, so it is always grounded in what the coordinator actually decided, not a generic UI string.

What would cause me to reconsider: if "sufficient_data" were only one of many possible cancellation reasons and some of those *were* degraded-path outcomes, I would add a richer reason taxonomy with per-reason colour/icon mappings rather than treating all cancellations the same way.

---

## 5. Task Dependency Display — Show incomplete dependencies explicitly?

**Decision:** Dependencies are surfaced passively via render ordering and a "Waiting on: …" label shown only when a task is in `spawned` (not yet started) state. Once a task transitions to `running`, dependency context is no longer shown.

There are two questions here: (a) do we show the dependency graph at all, and (b) what happens when a depended-on task was cancelled? On (a): drawing edges or listing `depends_on` prominently on every card would add noise — analysts do not need to reason about task scheduling. The `taskOrder` array already reflects execution order (sequential tasks before parallel group, synthesis last), so the *visual position* in the list encodes the dependency implicitly. The explicit "Waiting on: t_001, t_002, t_003" label is shown only when a task hasn't started yet, giving just enough context for an analyst who wonders why t_005 hasn't kicked off.

On (b): `t_005.depends_on = ["t_001","t_002","t_003"]` — note `t_004` is *not* in this list. The coordinator intentionally excluded it, and the synthesis task completed cleanly. The UI does not flag an "incomplete dependency" because there is none — the coordinator resolved the gap before spawning t_005. The cancelled task's note ("3 of 4 peers fetched") already tells the analyst that Meta data was excluded from the analysis.

What would cause me to reconsider: if the schema allowed synthesis tasks to depend on tasks that were subsequently cancelled at the time of synthesis (i.e., the coordinator spawned t_005 with t_004 in depends_on), I would need to explicitly call out the missing dependency in the synthesis card header.
