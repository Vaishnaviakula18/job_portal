// Remembers who is logged in, in the browser's localStorage.
// This is a simple demo: there are no tokens, and the backend does not check
// who is calling its endpoints.
const KEY = "jobPortalUser";

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function saveUser(user) {
  try {
    localStorage.setItem(KEY, JSON.stringify(user));
  } catch {
    /* storage unavailable: the user just won't stay logged in */
  }
}

export function clearUser() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
