import type { ButtonHTMLAttributes } from 'react';

export function IconButton({
  className = '',
  label,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={`inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700 ${className}`}
      {...props}
    />
  );
}
