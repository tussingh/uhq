export async function loadKey(key, fallback) {
  try {
    const res = await window.storage.get(key);
    if (!res || res.value === undefined || res.value === null) return fallback;
    return JSON.parse(res.value);
  } catch {
    return fallback;
  }
}

export async function saveKey(key, value) {
  try {
    const res = await window.storage.set(key, JSON.stringify(value));
    return !!res;
  } catch (e) {
    console.error("storage save failed", key, e);
    return false;
  }
}
