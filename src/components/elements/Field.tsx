import type { ReactNode } from "react";

/** An underlined form field: a small muted label over its input. Give the input the class `fieldInput`. */
export default function Field({ label, id, children }: { label: string; id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-[10px] border-b border-ink pb-[10px] transition-colors focus-within:border-ink">
      <label htmlFor={id} className="type-label text-ink-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

/** Class of every text input and textarea inside a Field. */
export const fieldInput =
  "type-link-list w-full bg-transparent font-normal outline-none placeholder:text-ink-subtle";
