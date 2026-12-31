import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stats, visible } from "../model/tasks.mjs";
import { request, operation } from "../client/graphql.mjs";
import { service, sample } from "./demo.mjs";
import { operations } from "../api/operations.js";
const tasks = [
  { done: true, content: "Expo" },
  { done: false, content: "Démo Expo" },
  { done: false, content: "GraphQL" },
];

test("Liste vide et compteur arrondi", () => {
  assert.deepEqual(stats([]), { total: 0, done: 0, remaining: 0, percent: 0 });
  assert.deepEqual(stats(tasks), {
    total: 3,
    done: 1,
    remaining: 2,
    percent: 33,
  });
});
test("Filtres réversibles et recherche sans distinction de casse", () => {
  assert.deepEqual(visible(tasks, "Faites", ""), [tasks[0]]);
  assert.deepEqual(visible(tasks, "À faire", " expo "), [tasks[1]]);
  assert.deepEqual(visible(tasks, "Toutes", ""), tasks);
});
test("Les arguments du client correspondent au schéma Docker", () => {
  const schema = readFileSync(
    new URL("../api/schema.graphql", import.meta.url),
    "utf8",
  );
  for (const name of ["signIn", "signUp", ...Object.keys(operations)]) {
    const line = schema
      .split("\n")
      .find((l) => l.trim().startsWith(name + "("));
    assert.ok(line, name);
    const signature = line
      .slice(line.indexOf("(") + 1, line.indexOf(")"))
      .replace(/(\w+):/g, "$$$1:");
    assert.ok(operation(name).includes("(" + signature + ")"), name);
  }
});
test("Les variables et le jeton sont transmis séparément de la requête", async (t) => {
  const fn = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ data: { renameItem: sample } }),
  );
  const args = { id: "x", content: 'Réviser "GraphQL"' };
  await request("renameItem", args, "abc");
  const opts = fn.mock.calls[0].arguments[1];
  assert.equal(opts.headers.Authorization, "Bearer abc");
  assert.deepEqual(JSON.parse(opts.body).variables, args);
  assert.ok(!JSON.parse(opts.body).query.includes(args.content));
});
for (const [title, response, pattern] of [
  ["Réseau", () => Promise.reject(new Error("network")), /inaccessible/],
  ["Statut HTTP", () => new Response(null, { status: 503 }), /503/],
  ["Réponse vide", () => Response.json({ data: {} }), /incomplète/],
  [
    "Session expirée",
    () =>
      Response.json({
        errors: [
          { message: "Session expirée", extensions: { code: "SESSION" } },
        ],
      }),
    /expirée/,
  ],
  [
    "Erreur GraphQL interne masquée",
    () => Response.json({ errors: [{ message: "trace privée" }] }),
    /refusée/,
  ],
])
  test(title, async (t) => {
    t.mock.method(globalThis, "fetch", response);
    await assert.rejects(request("workspace"), pattern);
  });
test("Démo locale, cycle complet d’une liste et de ses tâches", async () => {
  let state = await service("createList", { title: "L" });
  const listId = state.lists.at(-1).id;
  await service("renameList", { id: listId, title: "Cours" });
  state = await service("createItem", { listId, content: "Réviser" });
  const id = state.lists.at(-1).items[0].id;
  await service("renameItem", { id, content: "Réviser React" });
  await service("setDone", { id, done: true });
  await service("createItem", { listId, content: "Réviser JS" });
  state = await service("setAll", { listId, done: true });
  assert.equal(state.lists.at(-1).title, "Cours");
  assert.equal(state.lists.at(-1).items[0].content, "Réviser React");
  assert.equal(stats(state.lists.at(-1).items).done, 2);
  state = await service("deleteItem", { id });
  assert.equal(state.lists.at(-1).items.length, 1);
  state = await service("deleteList", { id: listId });
  assert.deepEqual(state, sample);
});
