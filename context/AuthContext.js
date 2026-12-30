import { createContext, useContext, useState, useRef } from "react";
import { university } from "../client/unicaen/actions";
import { request } from "../client/graphql.mjs";

const Context = createContext(null);
export function useAuth() {
  return useContext(Context);
}

const docker = process.env.EXPO_PUBLIC_MODE === "docker";
const service = docker ? request : university;

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // Empêche un double clic avant la mise à jour des boutons.
  const lock = useRef(false);

  function logout() {
    setToken(null);
    setData(null);
    setError("");
  }

  async function run(action, args = {}) {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await service(action, args, token, data);
      if (action === "signIn" || action === "signUp") {
        // Attendre les listes avant de montrer les écrans du compte.
        const initial = await service("workspace", {}, result, { username: args.username });
        setData(initial);
        setToken(result);
      } else if (action === "deleteAccount") {
        logout();
      } else if (action === "changePassword") {
        setToken(result);
      } else {
        setData(result);
      }
      return true;
    } catch (reason) {
      if (reason.code === "SESSION") logout();
      setError(reason.message);
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  const value = { data, token, busy, error, docker, run, logout, dismiss: () => setError("") };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
