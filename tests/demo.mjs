// Ce service n'est importé que par la démo autonome. Aucun appel réseau.
let next = 30;
const tasks = (entries) =>
  entries.map(([content, done]) => ({ id: String(next++), content, done }));
export const sample = {
  username: "Camille",
  dark: false,
  lists: [
    {
      id: "1",
      title: "Projet React",
      items: tasks([
        ["Créer le formulaire de connexion", true],
        ["Brancher les listes sur GraphQL", true],
        ["Tester une erreur réseau", false],
        ["Préparer la présentation", false],
      ]),
    },
    {
      id: "2",
      title: "À la maison",
      items: tasks([
        ["Arroser les plantes", true],
        ["Récupérer le colis", false],
        ["Classer les factures", true],
      ]),
    },
    {
      id: "3",
      title: "Lecture",
      items: tasks([["Finir le dernier chapitre", true]]),
    },
  ],
};
let data = sample;
export async function service(name, args) {
  const state = JSON.parse(JSON.stringify(data));
  const folder = state.lists.find((l) => l.id === (args.listId || args.id));
  const item = state.lists
    .flatMap((l) => l.items)
    .find((t) => t.id === args.id);
  switch (name) {
    case "workspace":
      break;
    case "createList":
      state.lists.push({ id: String(next++), title: args.title, items: [] });
      break;
    case "renameList":
      folder.title = args.title;
      break;
    case "deleteList":
      state.lists = state.lists.filter((l) => l !== folder);
      break;
    case "createItem":
      folder.items.push({
        id: String(next++),
        content: args.content,
        done: false,
      });
      break;
    case "renameItem":
      item.content = args.content;
      break;
    case "setDone":
      item.done = args.done;
      break;
    case "setAll":
      folder.items.forEach((t) => {
        t.done = args.done;
      });
      break;
    case "deleteItem":
      state.lists.forEach((l) => {
        l.items = l.items.filter((t) => t !== item);
      });
      break;
    case "setTheme":
      state.dark = args.dark;
      break;
    default:
      throw new Error("Fonction réservée au serveur de démonstration Docker.");
  }
  data = state;
  return state;
}
