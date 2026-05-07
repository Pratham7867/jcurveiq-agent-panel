/**
 * runReducer — pure state machine for agent run events.
 * All UI state is derived from this reducer.
 */

export const initialState = {
  status: 'idle', // idle | running | complete | failed
  runId: null,
  query: null,
  startTime: null,
  endTime: null,
  durationMs: null,
  tasks: {},        // keyed by task_id
  taskOrder: [],    // insertion-ordered task IDs
  parallelGroups: {}, // group_id -> [task_ids]
  coordinatorThoughts: [],
  finalOutput: null,
  errorMessage: null,
};

export function runReducer(state, event) {
  switch (event.type) {
    case 'run_started': {
      return {
        ...initialState,
        status: 'running',
        runId: event.run_id,
        query: event.query,
        startTime: Date.now(),
      };
    }

    case 'agent_thought': {
      const thought = {
        taskId: event.task_id,
        thought: event.thought,
        timestamp: event.timestamp,
        id: `thought_${Date.now()}_${Math.random()}`,
      };

      // coordinator-level or system thought
      if (!event.task_id || event.task_id === 'coordinator') {
        return {
          ...state,
          coordinatorThoughts: [...state.coordinatorThoughts, thought],
        };
      }

      // task-level thought
      const task = state.tasks[event.task_id];
      if (!task) return state;
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [event.task_id]: {
            ...task,
            thoughts: [...(task.thoughts || []), thought],
          },
        },
      };
    }

    case 'task_spawned': {
      const task = {
        taskId: event.task_id,
        label: event.label,
        agent: event.agent,
        spawnedBy: event.spawned_by,
        parallelGroup: event.parallel_group,
        dependsOn: event.depends_on || [],
        status: 'spawned', // spawned → running → complete|failed|cancelled
        toolCalls: [],
        outputs: [],       // all partial_outputs
        finalOutput: null,
        thoughts: [],
        error: null,
        retryCount: 0,
        hadFailure: false, // was ever failed (for "recovered" badge)
        cancelReason: null,
        cancelMessage: null,
        spawnedAt: event.timestamp,
      };

      // Register in parallel group
      let parallelGroups = state.parallelGroups;
      if (event.parallel_group) {
        const existing = parallelGroups[event.parallel_group] || [];
        parallelGroups = {
          ...parallelGroups,
          [event.parallel_group]: [...existing, event.task_id],
        };
      }

      return {
        ...state,
        tasks: { ...state.tasks, [event.task_id]: task },
        taskOrder: [...state.taskOrder, event.task_id],
        parallelGroups,
      };
    }

    case 'tool_call': {
      const task = state.tasks[event.task_id];
      if (!task) return state;
      const toolEntry = {
        id: `tc_${event.task_id}_${event.tool}_${event.timestamp}`,
        tool: event.tool,
        inputSummary: event.input_summary,
        result: null,
        timestamp: event.timestamp,
      };
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [event.task_id]: {
            ...task,
            toolCalls: [...task.toolCalls, toolEntry],
          },
        },
      };
    }

    case 'tool_result': {
      const task = state.tasks[event.task_id];
      if (!task) return state;
      // Attach result to the matching pending tool call
      const toolCalls = task.toolCalls.map((tc) =>
        tc.tool === event.tool && tc.result === null
          ? { ...tc, result: event.output_summary }
          : tc
      );
      return {
        ...state,
        tasks: { ...state.tasks, [event.task_id]: { ...task, toolCalls } },
      };
    }

    case 'partial_output': {
      const task = state.tasks[event.task_id];
      if (!task) return state;
      const output = {
        id: `out_${event.task_id}_${event.timestamp}`,
        content: event.content,
        isFinal: event.is_final,
        qualityScore: event.quality_score,
        timestamp: event.timestamp,
      };
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [event.task_id]: {
            ...task,
            outputs: [...task.outputs, output],
            finalOutput: event.is_final ? output : task.finalOutput,
          },
        },
      };
    }

    case 'task_update': {
      const task = state.tasks[event.task_id];
      if (!task) return state;

      const isRetry =
        event.status === 'running' && task.status === 'failed';

      return {
        ...state,
        tasks: {
          ...state.tasks,
          [event.task_id]: {
            ...task,
            status: event.status,
            error: event.error || task.error,
            hadFailure: task.hadFailure || task.status === 'failed',
            retryCount: isRetry ? task.retryCount + 1 : task.retryCount,
            cancelReason: event.reason || task.cancelReason,
            cancelMessage: event.message || task.cancelMessage,
          },
        },
      };
    }

    case 'run_complete': {
      return {
        ...state,
        status: 'complete',
        durationMs: event.duration_ms,
        endTime: Date.now(),
        finalOutput: event.output,
      };
    }

    case 'run_error': {
      return {
        ...state,
        status: 'failed',
        endTime: Date.now(),
        errorMessage: event.message,
      };
    }

    default:
      return state;
  }
}
