import type { ComponentProps } from "react";
import { ButtonLines } from "./drawing";
import { ButtonArrow } from "./icons";

/**
 * A button that does something on the page (send, accept); for one that
 * leads to another page use ButtonLink. Same look: ink fill, or `outline`
 * for the quieter choice next to it. Plan lines cross around it on hover.
 */
export default function Button({
  children,
  outline = false,
  arrow = false,
  className = "",
  type = "button",
  ...props
}: ComponentProps<"button"> & { outline?: boolean; arrow?: boolean }) {
  return (
    <button
      {...props}
      type={type}
      className={`type-link group/button relative px-[22px] py-space-md ${outline ? "border border-ink" : "bg-ink text-surface"} ${className}`}
    >
      <ButtonLines />
      {children}
      {arrow && <ButtonArrow />}
    </button>
  );
}
