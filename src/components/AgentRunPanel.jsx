import { useReducer, useRef, useEffect, useCallback } from 'react';
import { runReducer, initialState } from '../store/runReducer';
import { MockEmitter } from '../mock/emitter';
import { RunHeader } from './RunHeader';
import { TaskList } from './TaskList';
import { CoordinatorThoughts } from './CoordinatorThoughts';
import { FinalOutput } from './FinalOutput';
import { ErrorBanner } from './ErrorBanner';
import { EmptyState } from './EmptyState';

import successFixture from '../mock/fixtures/run_success.json';
import errorFixture from '../mock/fixtures/run_error.json';

const FIXTURES = {
  success: successFixture,
  error: errorFixture,
};

export function AgentRunPanel() {
  const [state, dispatch] = useReducer(runReducer, initialState);
  const emitterRef = useRef(null);

  const startRun = useCallback((fixtureName = 'success') => {
    // Stop any existing run
    if (emitterRef.current) {
      emitterRef.current.stop();
      emitterRef.current = null;
    }

    const fixture = FIXTURES[fixtureName];
    const emitter = new MockEmitter({
      fixture,
      onEvent: (event) => dispatch(event),
      speedMultiplier: 1,
    });

    emitterRef.current = emitter;
    emitter.start();
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (emitterRef.current) emitterRef.current.stop();
    };
  }, []);

  const isIdle = state.status === 'idle';
  const taskCount = state.taskOrder.length;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col items-center py-8 px-4">
      {/* Page header */}
      <div className="w-full max-w-2xl mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-stone-600 text-xs font-mono uppercase tracking-widest">JcurveIQ</span>
          <span className="text-stone-800">/</span>
          <span className="text-stone-500 text-xs font-mono">Agent Run Panel</span>
        </div>

        {/* Fixture switcher */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => startRun('success')}
            className="text-[11px] font-semibold px-3 py-1.5 rounded-md bg-stone-900 hover:bg-stone-800 text-stone-400 border border-stone-800 transition-colors font-mono"
          >
            ▶ Success Run
          </button>
          <button
            onClick={() => startRun('error')}
            className="text-[11px] font-semibold px-3 py-1.5 rounded-md bg-stone-900 hover:bg-stone-800 text-stone-400 border border-stone-800 transition-colors font-mono"
          >
            ▶ Error Run
          </button>
        </div>
      </div>

      {/* Main panel */}
      <div className="w-full max-w-2xl rounded-xl border border-stone-800 bg-stone-950 overflow-hidden shadow-2xl shadow-black/50">
        {/* Run header (always visible if not idle) */}
        {!isIdle && (
          <RunHeader
            query={state.query}
            status={state.status}
            startTime={state.startTime}
            endTime={state.endTime}
            durationMs={state.durationMs}
            taskCount={taskCount}
          />
        )}

        {/* Body */}
        <div className="px-6 py-5">
          {isIdle ? (
            <EmptyState onStart={() => startRun('success')} />
          ) : (
            <div className="space-y-4">
              {/* Coordinator thoughts */}
              <CoordinatorThoughts thoughts={state.coordinatorThoughts} />

              {/* Task list */}
              <TaskList
                tasks={state.tasks}
                taskOrder={state.taskOrder}
                parallelGroups={state.parallelGroups}
              />

              {/* Error banner */}
              {state.status === 'failed' && (
                <ErrorBanner message={state.errorMessage} />
              )}

              {/* Final output */}
              {state.status === 'complete' && state.finalOutput && (
                <FinalOutput output={state.finalOutput} status={state.status} />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer hint */}
      {!isIdle && (
        <p className="mt-4 text-stone-700 text-[10px] font-mono text-center">
          Replay: click a run button above · Speed: 1×
        </p>
      )}
    </div>
  );
}
