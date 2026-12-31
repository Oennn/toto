import * as SecureStore from "expo-secure-store";
import { createContext, useContext, useState, useRef, useEffect } from "react";
import { Platform } from "react-native";
import { university } from "../client/unicaen/actions";
import { request } from "../client/graphql.mjs";
import { createPersistence } from "../client/persistence.mjs";

const Context = createContext(null);
export function useAuth() {
  return useContext(Context);
}

const docker = process.env.EXPO_PUBLIC_MODE === "docker";
const service = docker ? request : university;
const persistence = createPersistence({
  platform: Platform.OS,
  secureStore: SecureStore,
  webStorage:
    Platform.OS === "web" && typeof globalThis.localStorage !== "undefined"
      ? globalThis.localStorage
      : null,
});

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  // Empêche un double clic avant la mise à jour des boutons.
  const lock = useRef(false);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const session = await persistence.readSession();
        if (session) {
          const initial = await service("workspace", {}, session.token, {
            username: session.username,
          });
          const savedTheme = docker
            ? null
            : await persistence.readTheme(session.username);
          if (active) {
            setToken(session.token);
            setData(
              savedTheme === null ? initial : { ...initial, dark: savedTheme },
            );
          }
        }
      } catch (reason) {
        let message =
          reason instanceof Error
            ? reason.message
            : "Restauration de session impossible.";
        if (reason?.code === "SESSION") {
          try {
            await persistence.clearSession();
          } catch {
            message =
              "La session a expiré et n’a pas pu être effacée. Reconnecte-toi.";
          }
        }
        if (active) setError(message);
      } finally {
        if (active) setReady(true);
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  async function logout() {
    setToken(null);
    setData(null);
    setError("");
    try {
      await persistence.clearSession();
    } catch {
      setError(
        "Déconnexion effectuée, mais la session enregistrée n’a pas pu être effacée.",
      );
    }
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
        const initial = await service("workspace", {}, result, {
          username: args.username,
        });
        const savedTheme = docker
          ? null
          : await persistence.readTheme(args.username);
        await persistence.saveSession({
          username: args.username,
          token: result,
        });
        setData(
          savedTheme === null ? initial : { ...initial, dark: savedTheme },
        );
        setToken(result);
      } else if (action === "deleteAccount") {
        setToken(null);
        setData(null);
        await persistence.clearSession();
      } else if (action === "changePassword") {
        await persistence.saveSession({
          username: data.username,
          token: result,
        });
        setToken(result);
      } else if (action === "setTheme") {
        if (!docker) await persistence.saveTheme(data.username, args.dark);
        setData(result);
      } else {
        setData(result);
      }
      return true;
    } catch (reason) {
      let message =
        reason instanceof Error ? reason.message : "Une erreur est survenue.";
      if (reason?.code === "SESSION") {
        setToken(null);
        setData(null);
        try {
          await persistence.clearSession();
        } catch {
          message =
            "La session a expiré et n’a pas pu être effacée. Reconnecte-toi.";
        }
      }
      setError(message);
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  const value = {
    data,
    token,
    busy,
    error,
    docker,
    ready,
    run,
    logout,
    dismiss: () => setError(""),
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
