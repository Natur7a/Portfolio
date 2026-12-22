import type { VisualName } from "./projects"

/** The color each project's panel has, on the home page and on its own page */
export const panels: Record<VisualName, { background: string; color: string }> = {
  kome: { background: "#d7421b", color: "#fff" },
  scoutup: { background: "#1d5b3f", color: "#fff" },
  flood: { background: "#f7f7f5", color: "#0d5fb8" },
  backtest: { background: "#0b0d10", color: "#fff" },
  inactivity: { background: "#c9c2ee", color: "#1b1440" },
  sustainability: { background: "#9cb0a4", color: "#0e1c14" },
}
