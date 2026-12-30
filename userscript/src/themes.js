const glowThemeKey = "glow:theme";
const brand = glowBrand.colors;
const glowThemes = {
  glow: {
    label: "Glow",
    colors: {
      "glow-scheme": "dark",
      bg: brand.midnight, bg1: brand.deepSteel, bg2: brand.deepSteel, bg3: "#375874",
      bdr: brand.steelBlue, wht: brand.ceramicIvory, dim: brand.champagneTitanium,
      acc: brand.iceBlue, info: brand.iceBlue, pur: brand.champagneTitanium, org: brand.warmLight,
      "glow-ink-rgb": "248,232,216", "glow-accent-rgb": "179,208,232",
      "glow-selected": brand.deepSteel, "glow-strong": brand.warmLight, "glow-on-fill": brand.ink,
      "glow-status": brand.deepSteel, "glow-status-active": brand.iceBlue,
      "glow-inset": brand.ink, "glow-shadow": "rgba(23,42,58,.65)",
      "glow-hero-start": brand.deepSteel, "glow-hero-end": brand.midnight,
      "glow-edge": brand.steelBlue + "80", "glow-outline": brand.iceBlue + "80",
      "glow-tag": brand.iceBlue, "glow-keyword": brand.iceBlue, "glow-string": brand.ceramicIvory,
      "glow-number": brand.champagneTitanium, "glow-comment": brand.champagneTitanium,
      "glow-function": brand.warmLight, "glow-property": brand.iceBlue, "glow-regexp": brand.ceramicIvory,
    },
  },
  dark: { label: "Glow Dark" },
  dracula: {
    label: "Dracula",
    colors: {
      "glow-scheme": "dark",
      bg: "#282a36", bg1: "#21222c", bg2: "#343746", bg3: "#44475a",
      bdr: "#44475a", wht: "#f8f8f2", dim: "#a5add0",
      acc: "#bd93f9", info: "#8be9fd", grn: "#50fa7b", yel: "#f1fa8c",
      red: "#ff6e6e", pur: "#ff79c6", org: "#ffb86c",
      "warn-bg": "rgba(241,250,140,.09)", "err-bg": "rgba(255,85,85,.12)",
      "glow-ink-rgb": "248,248,242", "glow-accent-rgb": "189,147,249",
      "glow-selected": "#44475a", "glow-strong": "#fff", "glow-on-fill": "#21222c",
      "glow-status": "#44475a", "glow-status-active": "#e2c8ff",
      "glow-inset": "#21222c", "glow-shadow": "rgba(0,0,0,.6)",
      "glow-hero-start": "#44475a", "glow-hero-end": "#282a36",
      "glow-edge": "#bd93f940", "glow-outline": "#bd93f980",
      "glow-tag": "#ff79c6", "glow-keyword": "#ff79c6", "glow-string": "#f1fa8c",
      "glow-number": "#bd93f9", "glow-comment": "#98a5ce", "glow-function": "#50fa7b",
      "glow-property": "#8be9fd", "glow-regexp": "#ffb86c",
      "glow-react": "#8be9fd", "glow-vue": "#50fa7b", "glow-angular": "#ff79c6",
    },
  },
  pixel: {
    label: "Pixel",
    colors: {
      "glow-scheme": "light",
      bg: "#f7f4ef", bg1: "#d7e4ee", bg2: "#eef3f6", bg3: "#c9d7e3",
      bdr: "#8aa0b3", wht: "#172a3a", dim: "#5c6d7c",
      acc: "#2d4c68", info: "#24557a", grn: "#1f6b4a", yel: "#8a5a12",
      red: "#9b2f3c", pur: "#5a4a78", org: "#8a4e22",
      "warn-bg": "#f3e6c4", "err-bg": "#f0ddd8",
      "glow-ink-rgb": "23,42,58", "glow-accent-rgb": "45,76,104",
      "glow-selected": "#d4e4f0", "glow-strong": "#172a3a", "glow-on-fill": "#f7f4ef",
      "glow-status": "#203345", "glow-status-active": "#d9e8f4",
      "glow-inset": "#ebe4d8", "glow-shadow": "rgba(23,42,58,.28)",
      "glow-hero-start": "#203345", "glow-hero-end": "#2d4c68",
      "glow-edge": "#2d4c6880", "glow-outline": "#2d4c6880",
      "glow-tag": "#2d4c68", "glow-keyword": "#1a4f86", "glow-string": "#8a3d1a",
      "glow-number": "#1f6b4a", "glow-comment": "#5d6c61", "glow-function": "#6b4a12",
      "glow-property": "#1d5a7a", "glow-regexp": "#9b2f3c",
      "glow-react": "#1d5a7a", "glow-vue": "#1f6b4a", "glow-angular": "#9b2f3c",
    },
  },
  light: {
    label: "Chrome DevTools Light",
    colors: {
      "glow-scheme": "light",
      bg: "#fff", bg1: "#f3f3f3", bg2: "#f8f9fa", bg3: "#e8eaed",
      bdr: "#d5d9df", wht: "#202124", dim: "#5f6368",
      acc: "#185abc", info: "#185abc", grn: "#137333", yel: "#7d5100",
      red: "#b3261e", pur: "#7b1fa2", org: "#914400",
      "warn-bg": "#fef7e0", "err-bg": "#fce8e6",
      "glow-ink-rgb": "32,33,36", "glow-accent-rgb": "26,115,232",
      "glow-selected": "#d2e3fc", "glow-strong": "#202124", "glow-on-fill": "#fff",
      "glow-status": "#185abc", "glow-status-active": "#e4eeff",
      "glow-inset": "#f8f9fa", "glow-shadow": "rgba(32,33,36,.24)",
      "glow-hero-start": "#e8f0fe", "glow-hero-end": "#f8f9fa",
      "glow-edge": "#1a73e840", "glow-outline": "#1a73e880",
      "glow-tag": "#881280", "glow-keyword": "#aa0d91", "glow-string": "#c41a16",
      "glow-number": "#1c00cf", "glow-comment": "#5d6c61", "glow-function": "#795e26",
      "glow-property": "#275b85", "glow-regexp": "#9c2b24",
      "glow-react": "#12617a", "glow-vue": "#137333", "glow-angular": "#a32255",
    },
  },
};

const savedGlowTheme = readSession(glowThemeKey, "glow");
let glowTheme = typeof savedGlowTheme === "string" && Object.hasOwn(glowThemes, savedGlowTheme) ? savedGlowTheme : "glow";

function setGlowTheme(theme) {
  if (!Object.hasOwn(glowThemes, theme)) return;
  glowTheme = theme;
  writeSession(glowThemeKey, theme);
}

function glowThemeCSS() {
  return Object.entries(glowThemes).flatMap(([id, { colors }]) => {
    if (!colors) return [];
    const declarations = Object.entries(colors).map(([name, value]) => `--${name}: ${value};`);
    return `:host([data-glow-theme="${id}"]) {
      ${declarations.join(" ")}
      --glow-muted: var(--dim); --glow-popover: var(--bg1); --glow-popover-border: var(--bdr);
      --ph-pass: var(--grn); --ph-average: var(--org); --ph-fail: var(--red); --ph-na: var(--dim);
    }`;
  }).join("\n") + "\n" + glowPixelCSS();
}
