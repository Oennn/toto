// Exercice local. Le test ne crée et ne modifie que son propre compte éphémère.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { request } from "../client/graphql.mjs";
process.env.EXPO_PUBLIC_API_URL = "http://localhost:4000/";
const username = "essai-" + randomUUID();
let password = randomUUID();
let token = await request("signUp", { username, password });
const call = (action, args) => request(action, args, token);
try {
  assert.deepEqual((await call("workspace")).lists, []);
  token = await request("signIn", { username, password });
  let state = await call("createList", { title: "A" });
  const listId = state.lists[0].id;
  state = await call("renameList", { id: listId, title: "B" });
  assert.equal(state.lists[0].title, "B");
  state = await call("createItem", { listId, content: "Un" });
  const id = state.lists[0].items[0].id;
  state = await call("renameItem", { id, content: "Deux" });
  assert.equal(state.lists[0].items[0].content, "Deux");
  state = await call("setDone", { id, done: true });
  assert.ok(state.lists[0].items[0].done);
  state = await call("setAll", { listId, done: false });
  assert.equal(state.lists[0].items[0].done, false);
  assert.equal((await call("deleteItem", { id })).lists[0].items.length, 0);
  await call("createItem", { listId, content: "Test" });
  assert.equal((await call("deleteList", { id: listId })).lists.length, 0);
  await call("setTheme", { dark: true });
  assert.equal((await call("workspace")).dark, true);
  const old = token;
  const newPassword = randomUUID();
  token = await call("changePassword", { password, newPassword });
  password = newPassword;
  await assert.rejects(request("workspace", {}, old), { code: "SESSION" });
  token = await request("signIn", { username, password });
  await call("createList", { title: "À vider" });
  assert.equal((await call("clearLists", { password })).lists.length, 0);
  await call("createList", { title: "Archive" });
} finally {
  await call("deleteAccount", { password });
}
await assert.rejects(call("workspace"), { code: "SESSION" });
console.log("Parcours local Docker validé. Compte de test supprimé.");
