import { useState } from 'react';
import type { Priority } from '@kanban/shared';
import { useBoardStore } from '../../store/boardStore';
import { Button } from '../common/Button';
import { MarkdownRenderer } from '../common/MarkdownRenderer';
import { ConfirmDialog } from './ConfirmDialog';

type TaskModalProps =
  | { mode: 'create'; columnId: string; onClose: () => void }
  | { mode: 'edit'; taskId: string; onClose: () => void };

const priorities: Priority[] = ['high', 'medium', 'low'];

export function TaskModal(props: TaskModalProps) {
  const { onClose } = props;
  const addTask = useBoardStore((state) => state.addTask);
  const editTask = useBoardStore((state) => state.editTask);
  const deleteTask = useBoardStore((state) => state.deleteTask);
  const existingTask = useBoardStore((state) =>
    props.mode === 'edit' ? state.board.tasks[props.taskId] : undefined,
  );

  const [title, setTitle] = useState(existingTask?.title ?? '');
  const [description, setDescription] = useState(existingTask?.description ?? '');
  const [priority, setPriority] = useState<Priority>(existingTask?.priority ?? 'medium');
  const [dueDate, setDueDate] = useState(existingTask?.dueDate ?? '');
  const [showPreview, setShowPreview] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const canSave = title.trim().length > 0;

  const handleSave = () => {
    if (!canSave) return;
    const payload = {
      title: title.trim(),
      description,
      priority,
      dueDate: dueDate || undefined,
    };
    if (props.mode === 'create') {
      addTask(props.columnId, payload);
    } else {
      editTask(props.taskId, payload);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-800">
            {props.mode === 'create' ? 'New task' : 'Edit task'}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Title</label>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400"
              >
                {priorities.map((p) => (
                  <option key={p} value={p}>
                    {p[0].toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Due date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="block text-xs font-medium text-slate-500">
                Description (markdown)
              </label>
              <button
                onClick={() => setShowPreview((v) => !v)}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-500"
              >
                {showPreview ? 'Edit' : 'Preview'}
              </button>
            </div>
            {showPreview ? (
              <div className="min-h-32 rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
                <MarkdownRenderer source={description} />
              </div>
            ) : (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                placeholder="Details, checklists, links... markdown supported"
                className="w-full resize-none rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400"
              />
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
          {props.mode === 'edit' ? (
            <Button variant="danger" onClick={() => setConfirmingDelete(true)}>
              Delete
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave} disabled={!canSave}>
              Save
            </Button>
          </div>
        </div>
      </div>

      {confirmingDelete && props.mode === 'edit' && (
        <ConfirmDialog
          title="Delete task"
          message="This task will be permanently deleted."
          confirmLabel="Delete"
          danger
          onCancel={() => setConfirmingDelete(false)}
          onConfirm={() => {
            deleteTask(props.taskId);
            onClose();
          }}
        />
      )}
    </div>
  );
}
