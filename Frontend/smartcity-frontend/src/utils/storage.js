const KEY = 'scp.session';

// Session = { token, user }. localStorage can throw (private mode, disabled storage),
// so every access is guarded.
export const storage = {
  getSession() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setSession(session) {
    try {
      localStorage.setItem(KEY, JSON.stringify(session));
    } catch {
      /* storage unavailable: the session just won't survive a refresh */
    }
  },
  getToken() {
    const session = storage.getSession();
    return session ? session.token : null;
  },
  clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
};
