import { useState } from 'react';
import { useBoardStore } from '../../store/boardStore';
import { Button } from '../common/Button';
import { ConfirmDialog } from './ConfirmDialog';

export function ColumnSettingsModal({
  columnId,
  onClose,
}: {
  columnId: string;
  onClose: () => void;
}) {
  const column = useBoardStore((state) => state.board.columns.find((c) => c.id === columnId));
  const columns = useBoardStore((state) => state.board.columns);
  const renameColumn = useBoardStore((state) => state.renameColumn);
  const setColumnIsDone = useBoardStore((state) => state.setColumnIsDone);
  const deleteColumn = useBoardStore((state) => state.deleteColumn);

  const [name, setName] = useState(column?.name ?? '');
  const otherColumns = columns.filter((c) => c.id !== columnId);
  const [deleteTarget, setDeleteTarget] = useState<'first-other' | 'delete-tasks'>(
    otherColumns.length > 0 ? 'first-other' : 'delete-tasks',
  );
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  if (!column) return null;

  const isLastColumn = columns.length <= 1;
  const hasTasks = column.taskIds.length > 0;

  const handleSaveName = () => {
    const trimmed = name.trim();
    if (trimmed && trimmed !== column.name) renameColumn(columnId, trimmed);
  };

  const handleDelete = () => {
    if (deleteTarget === 'delete-tasks' || otherColumns.length === 0) {
      deleteColumn(columnId, { mode: 'delete' });
    } else {
      deleteColumn(columnId, { mode: 'move', targetColumnId: otherColumns[0].id });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">Column settings</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600" aria-label="Close">
            ✕
          </button>
        </div>

        <div className="mt-4">
          <label className="mb-1 block text-xs font-medium text-slate-500">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={handleSaveName}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400"
          />
        </div>

        <label className="mt-4 flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={Boolean(column.isDoneColumn)}
            onChange={(e) => setColumnIsDone(columnId, e.target.checked)}
          />
          Mark as a "Done" column (counts toward completed tasks in analytics)
        </label>

        {!isLastColumn && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            {hasTasks && otherColumns.length > 0 && (
              <div className="mb-3">
                <label className="mb-1 block text-xs font-medium text-slate-500">
                  This column has {column.taskIds.length} task
                  {column.taskIds.length === 1 ? '' : 's'}. What should happen to them?
                </label>
                <select
                  value={deleteTarget}
                  onChange={(e) => setDeleteTarget(e.target.value as typeof deleteTarget)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400"
                >
                  <option value="first-other">Move to "{otherColumns[0].name}"</option>
                  <option value="delete-tasks">Delete them along with the column</option>
                </select>
              </div>
            )}
            {column.isDoneColumn && (
              <p className="mb-3 text-xs text-amber-600">
                Deleting this column removes it as a source of completed-task analytics.
              </p>
            )}
            <Button variant="danger" onClick={() => setConfirmingDelete(true)}>
              Delete column
            </Button>
          </div>
        )}
      </div>

      {confirmingDelete && (
        <ConfirmDialog
          title="Delete column"
          message={`"${column.name}" will be removed${
            hasTasks
              ? deleteTarget === 'delete-tasks' || otherColumns.length === 0
                ? ' along with all of its tasks.'
                : ` and its tasks moved to "${otherColumns[0].name}".`
              : '.'
          }`}
          confirmLabel="Delete"
          danger
          onCancel={() => setConfirmingDelete(false)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
