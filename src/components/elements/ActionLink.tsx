import type { SectionButton } from "@/sanity/lib/content-types";
import { ButtonLink, TextLink } from "./links";

/** A section's button as set in Sanity: filled (primary) or underlined (secondary). Nothing without a text and a page. */
export default function ActionLink({
  button,
  fallback = "secondary",
  ...rest
}: {
  button: SectionButton | null | undefined;
  /** The look in the design, used until one is chosen. */
  fallback?: "primary" | "secondary";
  className?: string;
} & Record<`data-${string}`, string | boolean>) {
  if (!button?.label || !button.page) return null;
  const Look = (button.style ?? fallback) === "primary" ? ButtonLink : TextLink;
  return (
    <Look href={button.page} {...rest}>
      {button.label}
    </Look>
  );
}
