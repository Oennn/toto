import { createContext, PropsWithChildren, useCallback, useContext, useState } from "react";
import { listsApi, TodoList } from "@/services/api";
import { useAuth } from "./AuthContext";

type Value = { lists: TodoList[]; loading: boolean; error: string; refresh: () => Promise<void>; addList: (title: string) => Promise<void>; renameList: (id: string, title: string) => Promise<void>; deleteList: (id: string) => Promise<void>; clear: () => void };
const Context = createContext<Value | null>(null);
export function DataProvider({ children }: PropsWithChildren) {
  const { username, token } = useAuth();
  const [lists, setLists] = useState<TodoList[]>([]); const [loading, setLoading] = useState(false); const [error, setError] = useState("");
  const refresh = useCallback(async () => { if (!token) return; setLoading(true); setError(""); try { setLists(await listsApi.all(username, token)); } catch (e) { setError(e instanceof Error ? e.message : "Une erreur est survenue."); } finally { setLoading(false); } }, [token, username]);
  const addList = async (title: string) => { const item = await listsApi.create(title, username, token); setLists(current => [...current, { ...item, todos: [] }]); };
  const renameList = async (id: string, title: string) => { const item = await listsApi.update(id, title, token); setLists(current => current.map(list => list.id === id ? { ...list, ...item } : list)); };
  const deleteList = async (id: string) => { await listsApi.remove(id, token); setLists(current => current.filter(list => list.id !== id)); };
  const value = { lists, loading, error, refresh, addList, renameList, deleteList, clear: () => setLists([]) };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useData() { const value = useContext(Context); if (!value) throw new Error("DataProvider manquant"); return value; }
