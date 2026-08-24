import { useState } from 'react';
import { useBoardStore } from '../../store/boardStore';
import { Button } from '../common/Button';

export function AddColumnButton() {
  const addColumn = useBoardStore((state) => state.addColumn);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');

  const submit = () => {
    const trimmed = name.trim();
    if (trimmed) addColumn(trimmed);
    setName('');
    setIsEditing(false);
  };

  if (!isEditing) {
    return (
      <button
        onClick={() => setIsEditing(true)}
        className="flex h-fit w-72 shrink-0 items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-200 py-4 text-sm font-medium text-slate-400 transition-colors hover:border-slate-300 hover:text-slate-500"
      >
        + Add column
      </button>
    );
  }

  return (
    <div className="w-72 shrink-0 rounded-xl bg-slate-100/80 p-3">
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit();
          if (e.key === 'Escape') {
            setIsEditing(false);
            setName('');
          }
        }}
        placeholder="Column name"
        className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm outline-none focus:border-indigo-400"
      />
      <div className="mt-2 flex gap-2">
        <Button variant="primary" onClick={submit}>
          Add
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setIsEditing(false);
            setName('');
          }}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
