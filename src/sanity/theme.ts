import { buildTheme, type ThemeColorPalette } from "@sanity/ui/theme";

const TINTS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"] as const;

const hue = (hexes: string) => {
  const list = hexes.split(" ");
  return Object.fromEntries(TINTS.map((tint, i) => [tint, list[i]])) as Record<(typeof TINTS)[number], string>;
};

/**
 * The admin in Greenhouse colours: warm greys with a little green, near-black
 * buttons and lime for what is chosen or waiting. Sanity's blue is its main
 * colour, so its light steps are lime and its dark ones near-black. The colours
 * for published, draft, warning and error stay, because they mean something.
 */
const palette: ThemeColorPalette = {
  black: "#121512",
  white: "#ffffff",
  gray: hue("#f6f7f3 #edeee8 #e3e5dd #c2c4bb #9a9c93 #73766d #595c54 #3e413a #232722 #1a1e19 #121512"),
  blue: hue("#f9fde7 #f0f9d3 #e2f2ac #cfed58 #b3d53f #161a16 #2b302a #232722 #1f231e #1a1e19 #121512"),
  red: hue("#fff6f5 #ffe7e5 #ffdedc #fdada5 #f77769 #ef4434 #cc2819 #8b2018 #4d1714 #321615 #1e1011"),
  orange: hue("#fff7f0 #ffeadb #ffddc7 #ffb685 #ff8e42 #fa6400 #b14802 #7c3404 #461e07 #32160b #21120d"),
  yellow: hue("#fefae1 #fcf3bb #f9e994 #f7d455 #f9bc15 #d28a04 #965908 #653a0b #3b220c #271a11 #181410"),
  green: hue("#e7fef5 #c5fce8 #a9f9dc #59f3ba #0ff0a1 #04b97a #01794f #015133 #023120 #06231a #071715"),
  purple: hue("#f8f5ff #f1ebff #ece1fe #ccb1fc #b087f7 #8f57ef #721fe5 #4c1a9e #2f1862 #23173f #181128"),
  magenta: hue("#fef6f9 #fde8ef #fcdee9 #f7abc5 #f0709b #e72767 #b11651 #7c1342 #4b1130 #341325 #1f0f14"),
  cyan: hue("#e7fefe #c5fcfc #96f8f8 #62efef #18e2e2 #04b8be #037782 #024950 #042f34 #072227 #0d181c"),
};

export const theme = buildTheme({ palette, radius: [0, 3, 8, 12, 14, 16, 21] });

/** Newer Sanity parts read their colours from CSS variables instead of the theme: the same colours for those. */
export const themeVariables = `html:root{${(["gray", "blue"] as const)
  .flatMap((name) => TINTS.map((tint) => `--${name}-${tint}:${palette[name][tint]}`))
  .join(";")}}`;
