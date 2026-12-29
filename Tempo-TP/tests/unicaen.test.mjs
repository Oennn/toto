import { test } from "node:test";
import assert from "node:assert/strict";
import { university } from "../client/unicaen/actions.js";

test("Unicaen : connexion, ajout, modification et suppression en cascade simulés", async (t) => {
  const list = { id: "L", title: "Cours" };
  const task = { id: "T", content: "Lire", done: false };
  const session = { username: "lea" };
  const steps = [
    ["signIn", "token"],
    ["createTodoLists", { todoLists: [list] }],
    ["todoLists", [list]],
    ["todos", []],
    ["createTodos", { todos: [task] }],
    ["todoLists", [list]],
    ["todos", [task]],
    ["updateTodos", { todos: [{ ...task, content: "Réviser" }] }],
    ["todoLists", [list]],
    ["todos", [{ ...task, content: "Réviser" }]],
    ["todos", [task]],
    ["deleteTodos", { nodesDeleted: 1 }],
    ["deleteTodoLists", { nodesDeleted: 1 }],
    ["todoLists", []],
  ];
  t.mock.method(global, "fetch", async (url, options) => {
    const [field, value] = steps.shift();
    const { query, variables } = JSON.parse(options.body);
    assert.ok(query.includes(field + "("));
    if (field !== "signIn")
      assert.equal(options.headers.Authorization, "Bearer token");
    if (field === "createTodoLists")
      assert.equal(variables.input[0].owner.connect.where.username, "lea");
    if (field === "createTodos")
      assert.equal(variables.input[0].belongsTo.connect.where.id, "L");
    if (field === "updateTodos")
      assert.deepEqual(variables.update, { content: "Réviser" });
    return Response.json({ data: { [field]: value } });
  });
  const token = await university("signIn", { ...session, password: "fictif" });
  let data = await university("createList", { title: "Cours" }, token, session);
  data = await university(
    "createItem",
    { listId: "L", content: "Lire" },
    token,
    data,
  );
  assert.equal(data.lists[0].items.length, 1);
  data = await university(
    "renameItem",
    { id: "T", content: "Réviser" },
    token,
    data,
  );
  assert.equal(data.lists[0].items[0].content, "Réviser");
  data = await university("deleteList", { id: "L" }, token, data);
  assert.deepEqual(data.lists, []);
  assert.equal(steps.length, 0);
});
test("Unicaen : conserver le détail de validation HTTP 400", async (t) => {
  t.mock.method(global, "fetch", async () =>
    Response.json({ errors: [{ message: "Champ inconnu" }] }, { status: 400 }),
  );
  await assert.rejects(
    university("createList", { title: "Test" }, "token", { username: "lea" }),
    /CreateTodoLists.*400.*Champ inconnu/,
  );
});
