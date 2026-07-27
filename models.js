function nowIso() {
  return new Date().toISOString();
}

export function createId(prefix) {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function newGroup(name) {
  return {
    id: createId("grp"),
    name: name.trim(),
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
}

export function newEvent(groupId, name) {
  return {
    id: createId("evt"),
    groupId,
    name: name.trim(),
    collectorMemberId: null,
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
}

export function newMember(eventId, name) {
  return {
    id: createId("mem"),
    eventId,
    name: name.trim(),
    isActive: true,
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
}

export function newCategory(eventId, name) {
  return {
    id: createId("cat"),
    eventId,
    name: name.trim(),
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
}
