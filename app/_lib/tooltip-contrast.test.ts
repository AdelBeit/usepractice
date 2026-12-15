import { expect, it } from "vitest";
import { THEMES } from "./themes";

it("keeps tooltip text readable on every theme", () => {
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const luminance = (color: number[]) => color.reduce((sum, value, i) => sum + [0.2126, 0.7152, 0.0722][i] * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4), 0);
  for (const theme of THEMES) {
    const background = rgb(theme.colors.background).map((v, i) => v * 0.9 + rgb(theme.colors.foreground)[i] * 0.1);
    for (const key of ["keyword", "string", "number", "constant", "function", "type", "property", "foreground"] as const) {
      const color = rgb(theme.colors[key]).map((v) => key === "foreground" ? v * 0.9 + (theme.mode === "dark" ? 0.1 : 0) : (v + (theme.mode === "dark" ? 1 : 0)) / 2);
      const [low, high] = [luminance(background), luminance(color)].sort((a, b) => a - b);
      expect((high + 0.05) / (low + 0.05), `${theme.id} ${key}`).toBeGreaterThanOrEqual(4.5);
    }
  }
});
