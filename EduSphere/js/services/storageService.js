const STORAGE_PREFIX = 'edusphere_v1_';
const memoryFallback = new Map();

function hasLocalStorage() {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function loadFromStorage(key, defaultValue) {
  const fullKey = STORAGE_PREFIX + key;
  try {
    const raw = hasLocalStorage() ? window.localStorage.getItem(fullKey) : memoryFallback.get(fullKey);
    if (raw === null || raw === undefined) {
      return structuredClone(defaultValue);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(defaultValue);
  }
}

export function saveToStorage(key, value) {
  const fullKey = STORAGE_PREFIX + key;
  const serialized = JSON.stringify(value);
  try {
    if (hasLocalStorage()) {
      window.localStorage.setItem(fullKey, serialized);
    } else {
      memoryFallback.set(fullKey, serialized);
    }
  } catch {
    memoryFallback.set(fullKey, serialized);
  }
}

export function clearAllStorage() {
  try {
    if (hasLocalStorage()) {
      const keysToRemove = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(STORAGE_PREFIX)) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => window.localStorage.removeItem(k));
    }
  } catch {
    // ignore storage errors
  }
  memoryFallback.clear();
}
