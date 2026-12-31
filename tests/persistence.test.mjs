import { test } from "node:test";
import assert from "node:assert/strict";
import { createPersistence } from "../client/persistence.mjs";

function memoryStore() {
  const values = new Map();
  return {
    getItemAsync: async (key) => values.get(key) ?? null,
    setItemAsync: async (key, value) => values.set(key, value),
    deleteItemAsync: async (key) => values.delete(key),
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

test("La session mobile est enregistrée, restaurée et supprimée du stockage sécurisé", async () => {
  const store = memoryStore();
  const persistence = createPersistence({
    platform: "ios",
    secureStore: store,
  });
  const session = { username: "lea", token: "secret-token" };

  await persistence.saveSession(session);
  assert.deepEqual(await persistence.readSession(), session);
  await persistence.clearSession();
  assert.equal(await persistence.readSession(), null);
});

test("Le Web ne persiste pas le jeton, mais conserve le thème localement", async () => {
  const store = memoryStore();
  const persistence = createPersistence({
    platform: "web",
    secureStore: store,
    webStorage: store,
  });

  await persistence.saveSession({ username: "lea", token: "secret-token" });
  assert.equal(await persistence.readSession(), null);
  await persistence.saveTheme("lea", true);
  assert.equal(await persistence.readTheme("lea"), true);
});

test("Une session stockée invalide est effacée", async () => {
  const store = memoryStore();
  await store.setItemAsync("tempo.session", "{");
  const persistence = createPersistence({
    platform: "android",
    secureStore: store,
  });

  assert.equal(await persistence.readSession(), null);
  assert.equal(await store.getItemAsync("tempo.session"), null);
});
