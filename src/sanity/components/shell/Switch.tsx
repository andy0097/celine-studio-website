import type { MouseEvent } from "react";
import "./shell.css";

type Option = {
  label: string;
  title?: string;
  selected: boolean;
  onSelect?: () => void;
  href?: string;
  onClick?: (event: MouseEvent) => void;
};

/** Two or more choices side by side, one of them on. A choice is a button, or a link when it has an address. */
export function Switch({ label, options }: { label: string; options: Option[] }) {
  return (
    <div className="admin-switch" role="group" aria-label={label}>
      {options.map((o) =>
        o.href ? (
          <a key={o.label} href={o.href} onClick={o.onClick} title={o.title} aria-current={o.selected ? "true" : undefined}>
            {o.label}
          </a>
        ) : (
          <button key={o.label} type="button" onClick={o.onSelect} title={o.title} aria-pressed={o.selected}>
            {o.label}
          </button>
        ),
      )}
    </div>
  );
}
