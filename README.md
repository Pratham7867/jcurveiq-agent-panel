# JcurveIQ — Agent Run Panel

A React component that visualises a live multi-agent research pipeline in real time, built for the JcurveIQ Frontend Engineer take-home assessment.

---

## Running Locally

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

**Requirements:** Node 18+, npm 9+.

---

## Switching Between Fixtures

Two fixture buttons appear in the top-right of the panel:

| Button | Fixture | What it demonstrates |
|---|---|---|
| **▶ Success Run** | `run_success.json` | Full happy-path run: sequential task → parallel group → retry sequence → cancellation → synthesis → final output |
| **▶ Error Run** | `run_error.json` | Run that fails mid-way with some tasks complete, one in-flight, one never started |

Clicking either button while a run is in progress will cancel the current emitter and replay the selected fixture from the start.

Fixture files live in `src/mock/fixtures/`. To add a new fixture, drop a JSON file there, import it in `AgentRunPanel.jsx`, and add it to the `FIXTURES` map.

---

## Project Structure

```
src/
├── components/
│   ├── AgentRunPanel.jsx     # Top-level panel, wires emitter + reducer
│   ├── RunHeader.jsx         # Query, status badge, elapsed timer
│   ├── TaskList.jsx          # Renders sequential + parallel-group segments
│   ├── TaskCard.jsx          # Individual task: status, tools, output, thoughts
│   ├── ToolCallRow.jsx       # Expandable tool call / result pair
│   ├── CoordinatorThoughts.jsx  # Collapsible coordinator reasoning
│   ├── FinalOutput.jsx       # Prominent run-complete output + citations
│   ├── ErrorBanner.jsx       # run_error display
│   └── EmptyState.jsx        # Idle state
├── mock/
│   ├── emitter.js            # MockEmitter — setTimeout-driven event replay
│   └── fixtures/
│       ├── run_success.json
│       └── run_error.json
├── store/
│   └── runReducer.js         # Pure state machine for all event types
├── App.jsx
├── main.jsx
└── index.css
```

---

## Design Decisions

See [`DECISIONS.md`](./DECISIONS.md) for full reasoning on:
1. Agent thoughts visibility
2. Parallel task layout
3. Partial output handling
4. `cancelled` + `sufficient_data` treatment
5. Dependency display

---

## Known Gaps / Given More Time

- **Speed control**: A 2×/5× replay speed slider would help reviewers evaluate the UX without waiting 21 seconds per run.
- **Accessibility**: Status changes use colour and icon only — ARIA live regions would make the panel usable with screen readers.
- **Task collapse**: Long runs with many tasks would benefit from collapsible completed task cards to keep the active work prominent.
- **Quality score tooltip**: The quality bar shows a percentage but no explanation of what the score represents. A tooltip with the scoring methodology would help analysts calibrate trust.
- **Dependency graph view**: An optional toggle to view the task dependency graph as a simple DAG would be valuable for power users.
- **Streaming text animation**: Final synthesis output could render character-by-character to reinforce the "live" feel.
- **Persist across page reloads**: Currently all state is ephemeral. A URL-based fixture selector (`?fixture=success`) would make sharing runs easier.

---

## One-paragraph submission note

> The hardest part of the agentic state design was making the `cancelled` + `sufficient_data` state feel like a *positive system decision* rather than an error or incomplete result. The challenge is that the word "cancelled" carries universal negative connotation, and the status colour choices available (red, amber, grey) are all either alarming or dismissive. I ended up coining a new label ("Resolved — Sufficient Data") and using sky-blue as a fourth status colour specifically for coordinator-initiated stops — but this required accepting that "cancelled" in the code and "Resolved" in the UI are the same thing, which feels like UI debt. On the schema: the most friction I hit was that `tool_call` and `tool_result` are two separate events linked only by `(task_id, tool)` — which works until a task calls the same tool twice (e.g., on retry). A `call_id` field on both events would make pairing deterministic and remove the "last unmatched result" heuristic I had to implement in the reducer.
