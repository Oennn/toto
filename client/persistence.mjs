const SESSION_KEY = "tempo.session";
const themeKey = (username) => `tempo.theme.${encodeURIComponent(username)}`;

export function createPersistence({ platform, secureStore, webStorage }) {
  const isWeb = platform === "web";
  const read = (key) =>
    isWeb ? (webStorage?.getItem(key) ?? null) : secureStore.getItemAsync(key);
  const write = (key, value) =>
    isWeb
      ? webStorage?.setItem(key, value)
      : secureStore.setItemAsync(key, value);

  async function clearSession() {
    if (!isWeb) await secureStore.deleteItemAsync(SESSION_KEY);
  }

  return {
    async readSession() {
      if (isWeb) return null;
      const raw = await read(SESSION_KEY);
      if (!raw) return null;

      try {
        const session = JSON.parse(raw);
        if (
          typeof session.username === "string" &&
          session.username.length > 0 &&
          typeof session.token === "string" &&
          session.token.length > 0
        ) {
          return session;
        }
      } catch {
        await clearSession();
        return null;
      }

      await clearSession();
      return null;
    },
    async saveSession(session) {
      if (!isWeb) await write(SESSION_KEY, JSON.stringify(session));
    },
    clearSession,
    async readTheme(username) {
      const value = await read(themeKey(username));
      if (value === "dark") return true;
      if (value === "light") return false;
      return null;
    },
    async saveTheme(username, dark) {
      await write(themeKey(username), dark ? "dark" : "light");
    },
  };
}
