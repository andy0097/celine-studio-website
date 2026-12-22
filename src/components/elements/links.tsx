import { Link } from "@/i18n/navigation";
import type { ComponentProps, ReactNode } from "react";
import { ButtonLines } from "./drawing";
import { ButtonArrow } from "./icons";

type LinkProps = Omit<ComponentProps<typeof Link>, "className" | "children"> & {
  children: ReactNode;
  className?: string;
};

/**
 * Text link: type-link, 1px underline 8px below, 12px gap to the arrow. On
 * hover the underline becomes the bottom of the plan-line frame, 8px around.
 */
export function TextLink({ children, className = "", ...props }: LinkProps) {
  return (
    <Link
      {...props}
      className={`type-link group/button relative flex w-max items-center gap-space-sm border-b border-current pb-space-xs transition-[border-color] duration-500 hover:border-transparent focus-visible:border-transparent motion-reduce:transition-none ${className}`}
    >
      <ButtonLines className="-inset-x-space-xs -top-space-xs -bottom-[var(--stroke-hairline)] [--guide-color:color-mix(in_srgb,currentColor_50%,transparent)]" />
      {children}
      <ButtonArrow />
    </Link>
  );
}

/** Primary button: ink fill, surface text, 16 / 22 padding, 14 gap. Plan lines cross around it on hover. */
export function ButtonLink({ children, className = "", ...props }: LinkProps) {
  return (
    <Link
      {...props}
      className={`type-link group/button relative flex w-max items-center gap-[14px] bg-ink px-[22px] py-space-md text-surface ${className}`}
    >
      <ButtonLines />
      {children}
      <ButtonArrow />
    </Link>
  );
}
