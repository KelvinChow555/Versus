export const theme = {
  colors: {
    bg: "#0e0e12",
    surface: "#17171d",
    raised: "#1e1e26",
    text: "#f5f4f0",
    dim: "#8a8a96",
    accent: "#ff4d2e",
    accentDim: "#c73d24",
    accentWash: "rgba(255, 77, 46, 0.08)",
    border: "#2c2c36",
    success: "#3fb97f",
    successWash: "rgba(63, 185, 127, 0.1)",
    error: "#ff6b5b",
    errorWash: "rgba(255, 107, 91, 0.1)",
  },
  fonts: {
    display: "'Archivo Variable', system-ui, sans-serif",
    body: "'Inter Variable', system-ui, sans-serif",
    mono: "ui-monospace, 'SF Mono', Menlo, monospace",
  },
  radius: {
    sm: "4px",
    md: "8px",
    pill: "999px",
  },
  space: (n: number) => `${n * 0.25}rem`,
  breakpoints: {
    sm: "@media (max-width: 640px)",
    md: "@media (max-width: 900px)",
  },
};

export type Theme = typeof theme;
