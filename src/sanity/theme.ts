import { buildTheme, type ThemeColorPalette } from "@sanity/ui/theme";

const TINTS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"] as const;

const hue = (hexes: string) => {
  const list = hexes.split(" ");
  return Object.fromEntries(TINTS.map((tint, i) => [tint, list[i]])) as Record<(typeof TINTS)[number], string>;
};

/**
 * The admin in neutral greys. Sanity's blue (main buttons, the open item, focus)
 * is grey too; its colours for published, draft, warning and error stay, because they mean something.
 */
const palette: ThemeColorPalette = {
  black: "#121212",
  white: "#ffffff",
  gray: hue("#f5f5f5 #ededed #e2e2e2 #bdbdbd #9a9a9a #737373 #545454 #3d3d3d #262626 #1a1a1a #121212"),
  blue: hue("#f5f5f5 #ededed #e2e2e2 #bdbdbd #8a8a8a #454545 #333333 #262626 #1f1f1f #1a1a1a #121212"),
  red: hue("#fff6f5 #ffe7e5 #ffdedc #fdada5 #f77769 #ef4434 #cc2819 #8b2018 #4d1714 #321615 #1e1011"),
  orange: hue("#fff7f0 #ffeadb #ffddc7 #ffb685 #ff8e42 #fa6400 #b14802 #7c3404 #461e07 #32160b #21120d"),
  yellow: hue("#fefae1 #fcf3bb #f9e994 #f7d455 #f9bc15 #d28a04 #965908 #653a0b #3b220c #271a11 #181410"),
  green: hue("#e7fef5 #c5fce8 #a9f9dc #59f3ba #0ff0a1 #04b97a #01794f #015133 #023120 #06231a #071715"),
  purple: hue("#f8f5ff #f1ebff #ece1fe #ccb1fc #b087f7 #8f57ef #721fe5 #4c1a9e #2f1862 #23173f #181128"),
  magenta: hue("#fef6f9 #fde8ef #fcdee9 #f7abc5 #f0709b #e72767 #b11651 #7c1342 #4b1130 #341325 #1f0f14"),
  cyan: hue("#e7fefe #c5fcfc #96f8f8 #62efef #18e2e2 #04b8be #037782 #024950 #042f34 #072227 #0d181c"),
};

export const theme = buildTheme({ palette });

/** Newer Sanity parts read their colours from CSS variables instead of the theme: the same greys for those. */
export const greyVariables = `html:root{${(["gray", "blue"] as const)
  .flatMap((name) => TINTS.map((tint) => `--${name}-${tint}:${palette[name][tint]}`))
  .join(";")}}`;
