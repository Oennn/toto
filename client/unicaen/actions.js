import { signIn, signUp } from "./sign.js";
import {
  getTodoLists,
  createTodoList,
  updateTodoList,
  deleteTodoList,
} from "./todoList.js";
import { getTodos, createTodo, updateTodo, deleteTodo } from "./todo.js";

// Une liste est lue en deux étapes avec les requêtes du TP.
async function load(username, token, dark = false) {
  const lists = await getTodoLists(username, token);
  for (const list of lists) {
    list.items = await getTodos(list.id, token);
  }
  return { username, lists, dark };
}

async function removeList(id, token) {
  // Ne pas supposer que le serveur efface les tâches automatiquement.
  const items = await getTodos(id, token);
  for (const item of items) {
    if (!(await deleteTodo(item.id, token)))
      throw new Error("Suppression partielle. Actualise les listes.");
  }
  return deleteTodoList(id, token);
}

export async function university(action, args, token, data) {
  if (action === "signIn") return signIn(args.username, args.password);
  if (action === "signUp") return signUp(args.username, args.password);
  if (action === "setTheme") return { ...data, dark: args.dark };
  const { username, dark, lists } = data;
  const { id, title, content, listId, done } = args;
  let result = true;
  switch (action) {
    case "workspace":
      break;
    case "createList":
      result = await createTodoList(username, title, token);
      break;
    case "renameList":
      result = await updateTodoList(id, title, token);
      break;
    case "deleteList":
      result = await removeList(id, token);
      break;
    case "createItem":
      result = await createTodo(content, listId, token);
      break;
    case "renameItem":
      result = await updateTodo(id, { content }, token);
      break;
    case "setDone":
      result = await updateTodo(id, { done }, token);
      break;
    case "deleteItem":
      result = await deleteTodo(id, token);
      break;
    case "setAll": {
      const list = lists.find((list) => list.id === listId);
      for (const task of list.items) {
        if (task.done !== done && !(await updateTodo(task.id, { done }, token)))
          throw new Error("Modification partielle. Actualise les listes.");
      }
      break;
    }
    case "clearLists":
      await signIn(username, args.password);
      for (const list of lists) {
        if (!(await removeList(list.id, token)))
          throw new Error("Suppression partielle. Actualise les listes.");
      }
      break;
    default:
      throw new Error("Cette opération nécessite le serveur Docker.");
  }
  if (!result) throw new Error("Action non confirmée. Actualise les listes.");
  try {
    return await load(username, token, dark);
  } catch (error) {
    if (action === "workspace") throw error;
    throw new Error(
      "Action envoyée. Actualise avant de recommencer. " + error.message,
    );
  }
}
