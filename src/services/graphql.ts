export const API_URL = process.env.EXPO_PUBLIC_GRAPHQL_URL ?? "http://graphql.unicaen.fr:4000";
type Variables = Record<string, unknown>;
type GraphQLResponse<T> = { data?: T; errors?: { message: string }[] };
export class ApiError extends Error { constructor(message: string, public readonly status?: number) { super(message); this.name = "ApiError"; } }

export async function graphqlRequest<T>(query: string, variables: Variables = {}, token?: string | null): Promise<T> {
  let response: Response;
  try { response = await fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ query, variables }) }); }
  catch { throw new ApiError("Impossible de joindre le serveur. Vérifiez votre connexion et l’adresse de l’API."); }
  let payload: GraphQLResponse<T>;
  try { payload = await response.json(); } catch { throw new ApiError("Le serveur a renvoyé une réponse invalide.", response.status); }
  if (!response.ok) throw new ApiError(`Erreur serveur (${response.status}).`, response.status);
  if (payload.errors?.length) throw new ApiError(payload.errors.map(error => error.message).join("\n"));
  if (!payload.data) throw new ApiError("Aucune donnée reçue du serveur.");
  return payload.data;
}
