const sessionKey = 'hybrid-cloud-session';

export function readSessionUser() {
  try {
    const value = window.sessionStorage.getItem(sessionKey);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function saveSessionUser(user) {
  window.sessionStorage.setItem(sessionKey, JSON.stringify(user));
}

export function clearSessionUser() {
  window.sessionStorage.removeItem(sessionKey);
}
