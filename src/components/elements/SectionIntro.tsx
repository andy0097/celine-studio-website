import type { SectionButton } from "@/sanity/lib/content-types";
import ActionLink from "./ActionLink";

/** The optional sub-headline and button under a section's headline. Renders nothing when both are empty. */
export default function SectionIntro({
  text,
  button,
  centred = false,
  className = "",
}: {
  text?: string | null;
  button?: SectionButton | null;
  centred?: boolean;
  className?: string;
}) {
  const hasButton = !!button?.label && !!button.page;
  if (!text && !hasButton) return null;
  return (
    <div data-fade className={`flex flex-col gap-space-xl ${centred ? "items-center text-center" : "items-start"} ${className}`}>
      {text && <p className="type-link-list max-w-[420px] text-pretty">{text}</p>}
      <ActionLink button={button} />
    </div>
  );
}
