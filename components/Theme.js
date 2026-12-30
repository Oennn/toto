import { useAuth } from "../context/AuthContext";

export const light = {
  bg: "#F4F5FA",
  paper: "#FFFFFF",
  ink: "#1C2043",
  muted: "#606782",
  line: "#E0E3EF",
  accent: "#5144D6",
  tint: "#EEECFF",
  green: "#107060",
  danger: "#AE3045",
  warn: "#FFEDF0",
};
export const dark = {
  bg: "#121426",
  paper: "#1F223B",
  ink: "#F6F6FE",
  muted: "#B7BCD4",
  line: "#383C59",
  accent: "#B6AEFF",
  tint: "#35305C",
  green: "#6EE0C3",
  danger: "#FFADB7",
  warn: "#422433",
};
export function useColors() {
  return useAuth().data?.dark ? dark : light;
}
