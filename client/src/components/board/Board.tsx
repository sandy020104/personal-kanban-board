import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { useBoardStore } from '../../store/boardStore';
import { Column } from './Column';
import { Card } from './Card';
import { AddColumnButton } from './AddColumnButton';
import { TaskModal } from '../modal/TaskModal';
import { ColumnSettingsModal } from '../modal/ColumnSettingsModal';

type TaskModalState = { mode: 'create'; columnId: string } | { mode: 'edit'; taskId: string } | null;

export function Board() {
  const board = useBoardStore((state) => state.board);
  const moveTask = useBoardStore((state) => state.moveTask);

  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [taskModal, setTaskModal] = useState<TaskModalState>(null);
  const [settingsColumnId, setSettingsColumnId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveTaskId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTaskId(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    const isOverColumn = board.columns.some((c) => c.id === overId);
    if (isOverColumn) {
      const targetColumn = board.columns.find((c) => c.id === overId)!;
      moveTask(activeId, overId, targetColumn.taskIds.length);
      return;
    }

    const overColumn = board.columns.find((c) => c.taskIds.includes(overId));
    if (!overColumn) return;
    moveTask(activeId, overColumn.id, overColumn.taskIds.indexOf(overId));
  };

  const activeTask = activeTaskId ? board.tasks[activeTaskId] : undefined;

  return (
    <div className="flex-1 overflow-x-auto px-6 py-4">
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveTaskId(null)}
      >
        <div className="flex items-start gap-4">
          {board.columns.map((column) => (
            <Column
              key={column.id}
              column={column}
              onAddTask={(columnId) => setTaskModal({ mode: 'create', columnId })}
              onEditTask={(taskId) => setTaskModal({ mode: 'edit', taskId })}
              onOpenSettings={(columnId) => setSettingsColumnId(columnId)}
            />
          ))}
          <AddColumnButton />
        </div>

        <DragOverlay>
          {activeTask ? <Card task={activeTask} onClick={() => {}} /> : null}
        </DragOverlay>
      </DndContext>

      {taskModal?.mode === 'create' && (
        <TaskModal mode="create" columnId={taskModal.columnId} onClose={() => setTaskModal(null)} />
      )}
      {taskModal?.mode === 'edit' && (
        <TaskModal mode="edit" taskId={taskModal.taskId} onClose={() => setTaskModal(null)} />
      )}

      {settingsColumnId && (
        <ColumnSettingsModal columnId={settingsColumnId} onClose={() => setSettingsColumnId(null)} />
      )}
    </div>
  );
}
