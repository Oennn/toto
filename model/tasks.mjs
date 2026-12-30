export function stats(items) {
  const total = items.length;
  const done = items.filter((item) => item.done).length;
  return {
    total,
    done,
    remaining: total - done,
    percent: total ? Math.round((100 * done) / total) : 0,
  };
}

// Comparer les textes sans tenir compte des majuscules ni des accents.
function normalize(text) {
  return text
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function visible(items, filter, search) {
  const text = normalize(search);
  return items.filter(
    (item) =>
      (filter === "Toutes" || item.done === (filter === "Faites")) &&
      normalize(item.content).includes(text),
  );
}

// Chaque résultat garde sa liste pour afficher le bon titre et ouvrir le bon écran.
export function findTasks(lists, filter, search) {
  const results = [];
  for (const list of lists) {
    for (const task of visible(list.items, filter, search)) {
      results.push({ list, task });
    }
  }
  return results;
}
