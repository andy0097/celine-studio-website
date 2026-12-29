import type { ReactNode } from "react";

/** How far along: a line that fills, the count, and the way back. */
export function Progress({ current, total, label, children }: { current: number; total: number; label: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-space-sm">
      <div className="flex items-center justify-between gap-space-md">
        <span className="type-label text-ink-muted">{label}</span>
        {children}
      </div>
      <div className="relative h-px bg-line" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={current} aria-label={label}>
        <div className="absolute inset-y-0 left-0 bg-ink transition-[width] duration-700 ease-out" style={{ width: `${(current / total) * 100}%` }} />
      </div>
    </div>
  );
}

/** One question of a step-by-step form: the question, a line under it, its fields. */
export function Question({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-space-xl">
      <legend data-question tabIndex={-1} className="type-lead float-left w-full outline-none">
        {title}
      </legend>
      {text && <p className="type-link-list -mt-space-md text-ink-muted">{text}</p>}
      {children}
    </fieldset>
  );
}
