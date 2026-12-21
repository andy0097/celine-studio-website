"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { NavEntry } from "@/i18n/links";

/**
 * One entry of the main nav. An entry with `children` (Projects) opens a
 * short list underneath it on hover or keyboard focus: Residential, HORECA,
 * each with a small bullet. The nav is a right-aligned vertical list, so
 * the submenu opens in place and the items below move down to make room.
 * Projects itself is a toggle (button), not a link; only the children link.
 * Touch: a tap opens or closes it.
 * Escape closes it. Colour is inherited, so PageMotion's tone switch
 * (light over dark bands) applies to the submenu too.
 */
export default function NavItem({
  item,
  linkProps = {},
}: {
  item: NavEntry;
  /** data-* hooks the header's motion uses on the top-level link. */
  linkProps?: Record<`data-${string}`, string | boolean>;
}) {
  const t = useTranslations("Nav");
  const [open, setOpen] = useState(false);
  const pointer = useRef<string>("mouse");
  const escaped = useRef(false);
  const li = useRef<HTMLLIElement>(null);
  const id = useId();
  const children = "children" in item ? item.children : undefined;

  // Close on a tap or click outside.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: globalThis.PointerEvent) => {
      if (!li.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const label = t(item.key);
  const className = "type-label block min-h-[1lh]";
  // An entry with a submenu is a toggle, not a link: only its children link.
  const link = children ? (
    <button
      type="button"
      aria-label={label}
      aria-expanded={open}
      aria-controls={id}
      {...linkProps}
      onPointerDown={(e: PointerEvent) => (pointer.current = e.pointerType)}
      onClick={(e: MouseEvent) => {
        // Mouse: hover already opened it, so a click keeps it open.
        // Touch and keyboard (detail 0): toggle.
        if (pointer.current === "mouse" && e.detail > 0) setOpen(true);
        else setOpen((o) => !o);
      }}
      className={`${className} cursor-pointer uppercase`}
    >
      {label}
    </button>
  ) : (
    <Link href={item.href} aria-label={label} {...linkProps} className={className}>
      {label}
    </Link>
  );

  if (!children) return <li>{link}</li>;

  return (
    <li
      ref={li}
      className="flex flex-col items-end"
      // Hover is mouse only: a tap also fires enter/focus, which would undo the toggle.
      onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
      onFocus={(e) => {
        if (escaped.current) escaped.current = false;
        else if ((e.target as HTMLElement).matches(":focus-visible")) setOpen(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          // Back to Projects without the refocus reopening the submenu.
          const top = e.currentTarget.querySelector("button");
          if (top && document.activeElement !== top) {
            escaped.current = true;
            top.focus();
          }
        }
      }}
    >
      {link}
      <div
        id={id}
        data-open={open || undefined}
        className="invisible grid grid-rows-[0fr] opacity-0 data-open:visible data-open:grid-rows-[1fr] data-open:opacity-100 motion-safe:transition-[grid-template-rows,opacity,visibility] motion-safe:duration-300 motion-safe:ease-out"
      >
        {/* The padding sits inside the collapsing box so closed takes no space. */}
        <div className="min-h-0 overflow-hidden">
          <ul className="flex flex-col items-end gap-space-xs pt-space-sm">
            {children.map((child) => (
              <li key={child.key}>
                <Link
                  href={child.href}
                  onClick={() => setOpen(false)}
                  className="type-fig flex min-h-[1lh] items-center gap-space-xs opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100"
                >
                  {t(child.key)}
                  <span aria-hidden className="size-space-2xs shrink-0 rounded-full bg-current" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}
