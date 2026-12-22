/** Phones, tablets and narrow windows: the `compact` variant in globals.css. */
export const COMPACT = "(max-width: 1023.98px), (hover: none)";

export const isCompact = () => window.matchMedia(COMPACT).matches;

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
