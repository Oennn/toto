export const API_URL =
  process.env.EXPO_PUBLIC_GRAPHQL_URL ?? "http://graphql.unicaen.fr:4000";
export class ApiError extends Error {
  status;
  constructor(message, status) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}
export async function graphqlRequest(query, variables = {}, token) {
  let response;
  try {
    response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
      },
      body: JSON.stringify({
        query,
        variables,
      }),
    });
  } catch {
    throw new ApiError(
      "Impossible de joindre le serveur. Vérifiez votre connexion et l’adresse de l’API.",
    );
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError(
      "Le serveur a renvoyé une réponse invalide.",
      response.status,
    );
  }
  const operation = query.match(/(?:query|mutation)\s+(\w+)/)?.[1] ?? "GraphQL";
  const label =
    operation + (response.ok ? "" : " (HTTP " + response.status + ")");
  if (payload?.errors?.length) {
    const message = payload.errors
      .map((e) => e.message)
      .join(" ")
      .slice(0, 450);
    const detail = /password|token|bearer|secret/i.test(message)
      ? "Demande refusée. Vérifiez la session et les champs saisis."
      : message;
    throw new ApiError(label + " · " + detail, response.status);
  }
  if (!response.ok)
    throw new ApiError(label + " · Requête refusée.", response.status);
  if (!payload?.data) throw new ApiError("Aucune donnée reçue du serveur.");
  return payload.data;
}
