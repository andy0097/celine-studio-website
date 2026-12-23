import { buildTheme, type ThemeColorPalette, type ThemeColorStatesTokens, type ThemeColorStateTokens } from "@sanity/ui/theme";

const TINTS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"] as const;

const hue = (hexes: string) => {
  const list = hexes.split(" ");
  return Object.fromEntries(TINTS.map((tint, i) => [tint, list[i]])) as Record<(typeof TINTS)[number], string>;
};

/**
 * The admin in Greenhouse colours: warm greys, near-black text and Greenhouse
 * green (#aeffa7, blue/300 here) for buttons and what is chosen. Sanity's blue
 * is its main colour, so its light steps are the green and its dark ones
 * near-black, which stays readable as text and as a focus ring. The colours
 * for published, draft, warning and error stay, because they mean something.
 */
const palette: ThemeColorPalette = {
  black: "#17170d",
  white: "#ffffff",
  gray: hue("#f7f7f3 #eeeee6 #ddddcd #bfbfae #97978a #717165 #57574b #3d3d31 #272719 #1f1f13 #17170d"),
  blue: hue("#f3fff2 #e4ffe1 #ccffc7 #aeffa7 #8ff086 #272719 #3a3a2b #2f2f1f #272719 #1f1f13 #17170d"),
  red: hue("#fff6f5 #ffe7e5 #ffdedc #fdada5 #f77769 #ef4434 #cc2819 #8b2018 #4d1714 #321615 #1e1011"),
  orange: hue("#fff7f0 #ffeadb #ffddc7 #ffb685 #ff8e42 #fa6400 #b14802 #7c3404 #461e07 #32160b #21120d"),
  yellow: hue("#fefae1 #fcf3bb #f9e994 #f7d455 #f9bc15 #d28a04 #965908 #653a0b #3b220c #271a11 #181410"),
  green: hue("#e7fef5 #c5fce8 #a9f9dc #59f3ba #0ff0a1 #04b97a #01794f #015133 #023120 #06231a #071715"),
  purple: hue("#f8f5ff #f1ebff #ece1fe #ccb1fc #b087f7 #8f57ef #721fe5 #4c1a9e #2f1862 #23173f #181128"),
  magenta: hue("#fef6f9 #fde8ef #fcdee9 #f7abc5 #f0709b #e72767 #b11651 #7c1342 #4b1130 #341325 #1f0f14"),
  cyan: hue("#e7fefe #c5fcfc #96f8f8 #62efef #18e2e2 #04b8be #037782 #024950 #042f34 #072227 #0d181c"),
};

/** Dark text on Greenhouse green, for filled buttons and chosen rows. */
const onGreen = {
  // Sanity lightens what is on a filled button, which would turn black text green
  _blend: ["multiply", "multiply"],
  accent: { fg: ["black", "black"] },
  border: ["blue/300", "blue/300"],
  fg: ["black", "black"],
  icon: ["black", "black"],
  link: { fg: ["black", "black"] },
  muted: { bg: ["blue/200", "blue/200"], fg: ["gray/700", "gray/700"] },
} satisfies ThemeColorStateTokens;

/** State by state, so a button that is off keeps its own grey. */
const greenButton = {
  enabled: { ...onGreen, bg: ["blue/300", "blue/300"] },
  hovered: { ...onGreen, bg: ["blue/400", "blue/400"], border: ["blue/400", "blue/400"] },
  pressed: { ...onGreen, bg: ["blue/400", "blue/400"], border: ["blue/400", "blue/400"] },
  selected: { ...onGreen, bg: ["blue/400", "blue/400"], border: ["blue/400", "blue/400"] },
} satisfies ThemeColorStatesTokens;

const greenRow = {
  selected: {
    ...onGreen,
    bg: ["blue/300", "blue/300"],
    // Published, edited or wrong keep their colours, as on white
    badge: { "*": { bg: ["100", "100"], fg: ["600", "600"], dot: ["500", "500"], icon: ["500", "500"] } },
  },
} satisfies ThemeColorStatesTokens;

const FONT = '"Instrument Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
export const FONT_URL = "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..700&display=swap";

const fonts = buildTheme().v2!.font;

export const theme = buildTheme({
  palette,
  radius: [0, 3, 8, 12, 14, 16, 21],
  color: {
    button: { default: { default: greenButton, primary: greenButton } },
    selectable: { default: greenRow, primary: greenRow },
  },
  font: {
    ...fonts,
    heading: { ...fonts.heading, family: FONT },
    label: { ...fonts.label, family: FONT },
    text: { ...fonts.text, family: FONT },
  },
});

/**
 * Newer Sanity parts read their colours and font from CSS variables instead of the theme: the same ones for those.
 * Their text styles name Inter themselves, so those get the font by class (code keeps its own).
 */
export const themeVariables = `html:root{${(["gray", "blue"] as const)
  .flatMap((name) => TINTS.map((tint) => `--${name}-${tint}:${palette[name][tint]}`))
  .join(";")};--font-family-base:${FONT};--sans:${FONT}}
html :is([class*="sui-text-body"],[class*="sui-text-heading"],[class*="sui-text-eyebrow"]){font-family:${FONT}}`;
