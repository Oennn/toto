export const palettes = {
  light: { background: "#F5F7FB", surface: "#FFFFFF", surfaceAlt: "#EEF2FF", text: "#15213B", muted: "#667085", primary: "#5B5CE2", primarySoft: "#E9E9FF", success: "#18A66A", danger: "#D94A5A", border: "#E3E8F0", input: "#F9FAFC" },
  dark: { background: "#0D1321", surface: "#171F31", surfaceAlt: "#202A40", text: "#F4F7FF", muted: "#9AA7BE", primary: "#8889FF", primarySoft: "#292A55", success: "#42D39A", danger: "#FF7582", border: "#2A354D", input: "#11192A" },
} as const;
export type AppColors = typeof palettes.light;
