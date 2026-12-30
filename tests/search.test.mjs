import { test } from "node:test";
import assert from "node:assert/strict";
import { findTasks, stats } from "../model/tasks.mjs";
const lists = [
  { title: "Fac", items: [{ content: "Réviser", done: false }] },
  {
    title: "Maison",
    items: [
      { content: "Réviser", done: true },
      { content: "Lire", done: false },
    ],
  },
  { title: "Vide", items: [] },
];
test("Les doublons gardent chacun leur liste", () => {
  const results = findTasks(lists, "Toutes", "  REVISER ");
  assert.deepEqual(
    results.map((r) => r.list.title),
    ["Fac", "Maison"],
  );
});
test("Recherche et état se combinent sans changer le bilan", () => {
  assert.equal(findTasks(lists, "Faites", "rév")[0].list.title, "Maison");
  assert.equal(findTasks(lists, "À faire", "rév")[0].list.title, "Fac");
  assert.equal(stats(lists.flatMap((l) => l.items)).percent, 33);
});
test("Une recherche sans résultat renvoie un tableau vide", () => {
  assert.deepEqual(findTasks(lists, "Toutes", "introuvable"), []);
  assert.deepEqual(findTasks([], "Toutes", ""), []);
});
