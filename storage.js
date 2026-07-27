const STORAGE_KEY = "wisebalance.v1.data";
const LEGACY_STORAGE_KEY = "warikan.v1.data";

const defaultData = {
  schemaVersion: 1,
  groups: [],
  events: [],
  members: [],
  categories: []
};

function parseData(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function ensureShape(data) {
  if (!data || typeof data !== "object") {
    return { ...defaultData };
  }

  return {
    schemaVersion: Number(data.schemaVersion) || 1,
    groups: Array.isArray(data.groups) ? data.groups : [],
    events: Array.isArray(data.events) ? data.events : [],
    members: Array.isArray(data.members) ? data.members : [],
    categories: Array.isArray(data.categories) ? data.categories : []
  };
}

export function loadAppData() {
  const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
  if (!raw) {
    return { ...defaultData };
  }
  return ensureShape(parseData(raw));
}

export function saveAppData(data) {
  const safe = ensureShape(data);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
}

export function replaceAppData(data) {
  saveAppData(data);
  return loadAppData();
}
