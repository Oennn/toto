const selection =
  "{ username dark lists { id title items { id content done } } }";
const fields = {
  signUp: "username password",
  signIn: "username password",
  createList: "title",
  renameList: "id title",
  deleteList: "id",
  createItem: "listId content",
  renameItem: "id content",
  deleteItem: "id",
  setDone: "id done",
  setAll: "listId done",
  setTheme: "dark",
  deleteAccount: "password",
  clearLists: "password",
  changePassword: "password newPassword",
};
const simple = ["signUp", "signIn", "changePassword", "deleteAccount"];
function type(name) {
  if (["id", "listId"].includes(name)) return "ID!";
  return ["done", "dark"].includes(name) ? "Boolean!" : "String!";
}

export function operation(name) {
  if (name === "workspace") return `query { workspace ${selection} }`;
  const keys = fields[name].split(" ");
  const defs = keys.map((k) => `$${k}: ${type(k)}`).join(", ");
  const values = keys.map((k) => `${k}: $${k}`).join(", ");
  return `mutation (${defs}) { ${name}(${values}) ${simple.includes(name) ? "" : selection} }`;
}

export async function request(name, variables = {}, token) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    let response;
    try {
      response = await fetch(
        process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: "Bearer " + token } : {}),
          },
          body: JSON.stringify({ query: operation(name), variables }),
          signal: controller.signal,
        },
      );
    } catch {
      throw new Error(
        controller.signal.aborted
          ? "Le serveur tarde à répondre. Actualise avant de réessayer."
          : "Serveur inaccessible. Vérifie le réseau et le démarrage de Docker.",
      );
    }
    if (!response.ok)
      throw new Error(
        `Serveur indisponible (HTTP ${response.status}). Vérifie l’API Tempo.`,
      );
    const body = await response.json().catch(() => null);
    const problem = body?.errors?.[0];
    if (problem) {
      const code = problem.extensions?.code;
      const safe = ["BAD_USER_INPUT", "UNAUTHENTICATED", "SESSION"].includes(
        code,
      );
      const error = new Error(
        safe
          ? problem.message
          : "Opération refusée. Vérifie que le serveur Tempo est à jour.",
      );
      error.code = code;
      throw error;
    }
    const result = body?.data?.[name];
    const valid =
      name === "deleteAccount"
        ? result === true
        : simple.includes(name)
          ? typeof result === "string" && result.length > 0
          : Array.isArray(result?.lists) &&
            result.lists.every((l) => Array.isArray(l.items));
    if (!valid)
      throw new Error("Réponse du serveur incomplète. Actualise les données.");
    return result;
  } finally {
    clearTimeout(timer);
  }
}
