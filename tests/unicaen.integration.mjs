import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { university } from "../client/unicaen/actions.js";

const username = process.env.UNICAEN_USERNAME?.trim();
const password = process.env.UNICAEN_PASSWORD;

if (!username || !password) {
  throw new Error(
    "Définis UNICAEN_USERNAME et UNICAEN_PASSWORD avec les identifiants d’un compte de test.",
  );
}

const marker = `Tempo test ${randomUUID()}`;
let token;
let failure;

console.log(`Test réel Unicaen — liste temporaire : « ${marker} »`);

try {
  token = await university("signIn", { username, password });
  let data = await university("workspace", {}, token, { username });

  data = await university("createList", { title: marker }, token, data);
  let list = data.lists.find((item) => item.title === marker);
  assert.ok(list, "La liste de test doit être créée et relue.");
  const listId = list.id;

  data = await university(
    "renameList",
    { id: listId, title: `${marker} modifiée` },
    token,
    data,
  );
  list = data.lists.find((item) => item.id === listId);
  assert.equal(
    list?.title,
    `${marker} modifiée`,
    "Le renommage de liste doit être relu.",
  );

  data = await university(
    "createItem",
    { listId, content: `${marker} tâche` },
    token,
    data,
  );
  let item = data.lists.find((entry) => entry.id === listId)?.items[0];
  assert.ok(item, "La tâche de test doit être créée et relue.");

  data = await university(
    "renameItem",
    { id: item.id, content: `${marker} modifiée` },
    token,
    data,
  );
  item = data.lists.find((entry) => entry.id === listId)?.items[0];
  assert.equal(
    item?.content,
    `${marker} modifiée`,
    "La modification de tâche doit être relue.",
  );

  data = await university("setDone", { id: item.id, done: true }, token, data);
  item = data.lists.find((entry) => entry.id === listId)?.items[0];
  assert.equal(item?.done, true, "Le changement d’état doit être relu.");

  data = await university("deleteList", { id: listId }, token, data);
  assert.ok(
    !data.lists.some((entry) => entry.id === listId),
    "La liste de test doit être supprimée.",
  );
} catch (error) {
  failure = error;
} finally {
  if (token) {
    try {
      const latest = await university("workspace", {}, token, { username });
      const testList = latest.lists.find(
        (item) => item.title === marker || item.title === `${marker} modifiée`,
      );
      if (testList) {
        await university("deleteList", { id: testList.id }, token, latest);
      }
    } catch (error) {
      console.error(
        `Nettoyage impossible : vérifie et supprime la liste temporaire « ${marker} ».`,
      );
      failure ??= error;
    }
  }
}

if (failure) throw failure;
console.log("Connexion, listes, tâches et nettoyage Unicaen validés.");
