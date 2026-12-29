import * as SecureStore from "expo-secure-store";
import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from "react";
import { Platform, useColorScheme } from "react-native";
import { AppColors, palettes } from "@/theme/colors";

export type ThemePreference = "system" | "light" | "dark";
type Value = { preference: ThemePreference; scheme: "light" | "dark"; colors: AppColors; setPreference: (value: ThemePreference) => void };
const Context = createContext<Value | null>(null);
const KEY = "taskflow.theme";
const readValue = async () => Platform.OS === "web" ? localStorage.getItem(KEY) : SecureStore.getItemAsync(KEY);
const writeValue = async (value: string) => { if (Platform.OS === "web") localStorage.setItem(KEY, value); else await SecureStore.setItemAsync(KEY, value); };

export function ThemeProvider({ children }: PropsWithChildren) {
  const system = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  useEffect(() => { readValue().then(value => { if (value === "light" || value === "dark" || value === "system") setPreferenceState(value); }).catch(() => undefined); }, []);
  const setPreference = (value: ThemePreference) => { setPreferenceState(value); void writeValue(value); };
  const scheme = preference === "system" ? (system === "dark" ? "dark" : "light") : preference;
  const value = useMemo(() => ({ preference, scheme, colors: palettes[scheme] as AppColors, setPreference }), [preference, scheme]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useAppTheme() { const value = useContext(Context); if (!value) throw new Error("ThemeProvider manquant"); return value; }
