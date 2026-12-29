import * as SecureStore from "expo-secure-store";
import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";

type Session = { username: string; token: string };
type Value = Session & { ready: boolean; login: (username: string, token: string) => Promise<void>; logout: () => Promise<void> };
const Context = createContext<Value | null>(null);
const KEY = "taskflow.session";
const empty: Session = { username: "", token: "" };
async function getStored() { const raw = Platform.OS === "web" ? localStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY); return raw ? JSON.parse(raw) as Session : empty; }
async function setStored(session: Session | null) {
  if (Platform.OS === "web") { if (session) localStorage.setItem(KEY, JSON.stringify(session)); else localStorage.removeItem(KEY); }
  else if (session) await SecureStore.setItemAsync(KEY, JSON.stringify(session)); else await SecureStore.deleteItemAsync(KEY);
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState(empty);
  const [ready, setReady] = useState(false);
  useEffect(() => { getStored().then(setSession).catch(() => setSession(empty)).finally(() => setReady(true)); }, []);
  const value = useMemo<Value>(() => ({ ...session, ready, login: async (username, token) => { const next = { username, token }; await setStored(next); setSession(next); }, logout: async () => { await setStored(null); setSession(empty); } }), [ready, session]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useAuth() { const value = useContext(Context); if (!value) throw new Error("AuthProvider manquant"); return value; }
