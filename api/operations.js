// Ce module ne reçoit que des paramètres liés par le serveur.
// Toutes les opérations partent du compte identifié par le jeton.
export const account = `
    MATCH (u:User {id: $uid})
    WHERE coalesce(u.version, 0) = $version
`;
const list = `MATCH (u)<-[:OWNED_BY]-(l:TodoList {id: $id})`;
const parent = `MATCH (u)<-[:OWNED_BY]-(l:TodoList {id: $listId})`;
const item = `MATCH (u)<-[:OWNED_BY]-(:TodoList)<-[:BELONGS_TO]-(i:TodoItem {id: $id})`;

export const readWorkspace =
  account +
  `
    OPTIONAL MATCH (u)<-[:OWNED_BY]-(l:TodoList)
    OPTIONAL MATCH (l)<-[:BELONGS_TO]-(i:TodoItem)
    WITH u, l, i ORDER BY i.created, i.id
    WITH u, l, collect(i { .id, content: coalesce(i.content, ''), done: coalesce(i.done, false) }) AS tasks
    ORDER BY l.created, l.id
    RETURN u.username AS username, coalesce(u.dark, false) AS dark,
           collect(l { .id, title: coalesce(l.title, ''), items: tasks }) AS lists
`;

// MATCH restreint la suppression à la liste sélectionnée. OPTIONAL MATCH
// permet aussi d'effacer une liste vide ou un compte sans aucune liste.
function cascade(oneList, removeUser) {
  return `
        ${oneList ? list : "OPTIONAL MATCH (u)<-[:OWNED_BY]-(l:TodoList)"}
        OPTIONAL MATCH (l)<-[:BELONGS_TO]-(i:TodoItem)
        WITH u, collect(DISTINCT i) AS tasks, collect(DISTINCT l) AS lists
        FOREACH (t IN tasks | DETACH DELETE t)
        FOREACH (folder IN lists | DETACH DELETE folder)
        ${removeUser ? "DETACH DELETE u" : ""}
    `;
}

export const operations = {
  createList: `CREATE (:TodoList {id: randomUUID(), title: $title, created: timestamp()})-[:OWNED_BY]->(u)`,
  renameList: list + " SET l.title = $title",
  deleteList: cascade(true, false),
  createItem:
    parent +
    ` CREATE (:TodoItem {id: randomUUID(), content: $content,
        created: timestamp(), done: false})-[:BELONGS_TO]->(l)`,
  renameItem: item + " SET i.content = $content",
  setDone: item + " SET i.done = $done",
  setAll:
    parent +
    ` OPTIONAL MATCH (l)<-[:BELONGS_TO]-(i:TodoItem)
        WITH l, collect(i) AS tasks FOREACH (t IN tasks | SET t.done = $done)`,
  deleteItem: item + " DETACH DELETE i",
  setTheme: "SET u.dark = $dark",
  clearLists: cascade(false, false),
  deleteAccount: cascade(false, true),
  changePassword:
    "SET u.passwordHash = $hash, u.version = coalesce(u.version,0) + 1",
};
