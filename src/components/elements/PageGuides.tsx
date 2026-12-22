/** Data attributes that let a section animate the lines. */
type Hooks = Record<`data-${string}`, string | boolean>;

/**
 * The two dotted page guides beside the content, running the full height of
 * their `relative` parent, with an optional line across its top
 * (`border`, 16px down). `vertical` and `border` take the data attributes
 * the section's motion looks for.
 */
export default function PageGuides({
  vertical,
  border,
  className = "pointer-events-none",
}: {
  vertical?: Hooks;
  border?: Hooks | true;
  className?: string;
}) {
  return (
    <div aria-hidden className={`${className} absolute inset-0`}>
      <span {...vertical} className="guide-v absolute top-0 bottom-0 left-[var(--page-guide)] origin-top" />
      <span {...vertical} className="guide-v absolute top-0 bottom-0 right-[var(--page-guide)] origin-top" />
      {border && (
        <span {...(border === true ? {} : border)} className="guide-h absolute inset-x-0 top-[var(--section-border-offset)] origin-left" />
      )}
    </div>
  );
}
