import { TaskCard } from './TaskCard';

/**
 * Renders tasks with parallel group awareness.
 * Sequential tasks render as normal cards.
 * Tasks sharing a parallel_group are wrapped in a bracket container
 * that visually communicates simultaneous execution.
 */
export function TaskList({ tasks, taskOrder, parallelGroups }) {
  if (!taskOrder || taskOrder.length === 0) return null;

  // Build render segments: each segment is either a single task or a parallel group
  const segments = [];
  const seen = new Set();

  for (const taskId of taskOrder) {
    if (seen.has(taskId)) continue;
    const task = tasks[taskId];
    if (!task) continue;

    if (task.parallelGroup) {
      // Collect all tasks in this group (in order)
      const groupIds = (parallelGroups[task.parallelGroup] || []).filter(
        (id) => !seen.has(id) && tasks[id]
      );
      if (groupIds.length > 0) {
        segments.push({ type: 'parallel', groupId: task.parallelGroup, taskIds: groupIds });
        groupIds.forEach((id) => seen.add(id));
      }
    } else {
      segments.push({ type: 'sequential', taskId });
      seen.add(taskId);
    }
  }

  return (
    <div className="space-y-3">
      {segments.map((seg, i) => {
        if (seg.type === 'sequential') {
          return (
            <TaskCard key={seg.taskId} task={tasks[seg.taskId]} />
          );
        }

        // Parallel group
        const groupTasks = seg.taskIds.map((id) => tasks[id]);
        const anyRunning = groupTasks.some((t) => t.status === 'running');
        const allDone = groupTasks.every(
          (t) => t.status === 'complete' || t.status === 'cancelled' || t.status === 'failed'
        );

        return (
          <div key={seg.groupId} className="relative">
            {/* Parallel group label */}
            <div className="flex items-center gap-2 mb-2">
              <div className="flex-1 h-px bg-stone-800" />
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-stone-900 border border-stone-800">
                {anyRunning && !allDone && (
                  <span className="flex gap-0.5 items-center">
                    <span className="w-1 h-1 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1 h-1 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '100ms' }} />
                    <span className="w-1 h-1 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '200ms' }} />
                  </span>
                )}
                {allDone && (
                  <span className="text-[10px] text-emerald-500">✓</span>
                )}
                <span className="text-[10px] font-mono text-stone-500 uppercase tracking-widest">
                  Parallel · {groupTasks.length} agents
                </span>
              </div>
              <div className="flex-1 h-px bg-stone-800" />
            </div>

            {/* Left bracket line */}
            <div className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className="w-px flex-1 bg-stone-700/50" />
              </div>

              {/* Tasks stacked vertically inside the group */}
              <div className="flex-1 space-y-2">
                {seg.taskIds.map((taskId, idx) => (
                  <TaskCard
                    key={taskId}
                    task={tasks[taskId]}
                    isParallelMember
                    isLastInGroup={idx === seg.taskIds.length - 1}
                  />
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
