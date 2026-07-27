const STORAGE_KEY = "wisebalance.v1.data";
const LEGACY_STORAGE_KEY = "warikan.v1.data";
const SELECTED_EVENT_KEY = "wisebalance.selectedEventId";
const LEGACY_SELECTED_EVENT_KEY = "warikan.selectedEventId";
const DEFAULT_CATEGORY_NAMES = ["Food", "Transport", "Stay", "Tickets", "Shopping", "Others"];

const el = {
  eventForm: document.querySelector("#event-form"),
  eventName: document.querySelector("#event-name"),
  eventList: document.querySelector("#event-list")
};

function emptyData() {
  return {
    schemaVersion: 1,
    events: [],
    members: [],
    categories: [],
    expenses: [],
    expenseShares: [],
    payments: []
  };
}

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
  if (!raw) {
    return emptyData();
  }

  try {
    const data = JSON.parse(raw);
    return {
      schemaVersion: Number(data.schemaVersion) || 1,
      events: Array.isArray(data.events) ? data.events : [],
      members: Array.isArray(data.members) ? data.members : [],
      categories: Array.isArray(data.categories) ? data.categories : [],
      expenses: Array.isArray(data.expenses) ? data.expenses : [],
      expenseShares: Array.isArray(data.expenseShares) ? data.expenseShares : [],
      payments: Array.isArray(data.payments) ? data.payments : []
    };
  } catch {
    return emptyData();
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function migrateLegacyStorageKeys() {
  const legacyData = localStorage.getItem(LEGACY_STORAGE_KEY);
  if (!localStorage.getItem(STORAGE_KEY) && legacyData) {
    localStorage.setItem(STORAGE_KEY, legacyData);
  }

  const legacySelected = localStorage.getItem(LEGACY_SELECTED_EVENT_KEY);
  if (!localStorage.getItem(SELECTED_EVENT_KEY) && legacySelected) {
    localStorage.setItem(SELECTED_EVENT_KEY, legacySelected);
  }
}

function nowIso() {
  return new Date().toISOString();
}

function createId(prefix) {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

function newEvent(name) {
  return {
    id: createId("evt"),
    name: name.trim(),
    collectorMemberId: null,
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
}

function newCategory(eventId, name) {
  return {
    id: createId("cat"),
    eventId,
    name,
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
}

function ensureDefaultCategories(data, eventId) {
  const existing = data.categories.filter((category) => category.eventId === eventId);
  const names = new Set(existing.map((category) => category.name.trim().toLowerCase()));
  DEFAULT_CATEGORY_NAMES.forEach((name) => {
    if (!names.has(name.toLowerCase())) {
      data.categories.push(newCategory(eventId, name));
    }
  });
}

function sumEventExpense(data, eventId) {
  return data.expenses
    .filter((expense) => expense.eventId === eventId)
    .reduce((sum, expense) => sum + expense.amountJPY, 0);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatJPY(value) {
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
    maximumFractionDigits: 0
  }).format(value);
}

const state = {
  data: loadData()
};

migrateLegacyStorageKeys();
state.data = loadData();

function removeEventCascade(eventId) {
  const expenseIds = state.data.expenses
    .filter((expense) => expense.eventId === eventId)
    .map((expense) => expense.id);

  state.data.events = state.data.events.filter((event) => event.id !== eventId);
  state.data.members = state.data.members.filter((member) => member.eventId !== eventId);
  state.data.categories = state.data.categories.filter((category) => category.eventId !== eventId);
  state.data.expenses = state.data.expenses.filter((expense) => expense.eventId !== eventId);
  state.data.expenseShares = state.data.expenseShares.filter((share) => !expenseIds.includes(share.expenseId));
  state.data.payments = state.data.payments.filter((payment) => payment.eventId !== eventId);

  const selectedId = localStorage.getItem(SELECTED_EVENT_KEY);
  if (selectedId === eventId) {
    localStorage.removeItem(SELECTED_EVENT_KEY);
  }
}

function renderEvents() {
  if (state.data.events.length === 0) {
    el.eventList.innerHTML = "<li class='list-item'>No events yet</li>";
    return;
  }

  el.eventList.innerHTML = state.data.events
    .map((event) => {
      const members = state.data.members.filter((member) => member.eventId === event.id).length;
      const total = sumEventExpense(state.data, event.id);
      return `
      <li class="list-item">
        <button class="list-main" data-role="open" data-id="${event.id}">
          ${escapeHtml(event.name)}
          <small>${members} members • ${formatJPY(total)}</small>
        </button>
        <div class="item-actions">
          <button class="edit" data-role="edit" data-id="${event.id}">Edit</button>
          <button class="ghost" data-role="choose" data-id="${event.id}">Open</button>
          <button class="danger" data-role="delete" data-id="${event.id}">Delete</button>
        </div>
      </li>`;
    })
    .join("");

  el.eventList.querySelectorAll("[data-role='open'], [data-role='choose']").forEach((button) => {
    button.addEventListener("click", () => {
      const eventId = button.dataset.id;
      localStorage.setItem(SELECTED_EVENT_KEY, eventId);
      window.location.href = `index.html?eventId=${encodeURIComponent(eventId)}`;
    });
  });

  el.eventList.querySelectorAll("[data-role='edit']").forEach((button) => {
    button.addEventListener("click", () => {
      const eventId = button.dataset.id;
      const item = state.data.events.find((event) => event.id === eventId);
      if (!item) {
        return;
      }
      const nextName = prompt("Edit event name", item.name);
      if (nextName === null) {
        return;
      }
      const trimmed = nextName.trim();
      if (!trimmed) {
        alert("Event name cannot be empty.");
        return;
      }
      item.name = trimmed.slice(0, 120);
      item.updatedAt = nowIso();
      saveData(state.data);
      renderEvents();
    });
  });

  el.eventList.querySelectorAll("[data-role='delete']").forEach((button) => {
    button.addEventListener("click", () => {
      if (!confirm("Delete this event and all related data?")) {
        return;
      }
      removeEventCascade(button.dataset.id);
      saveData(state.data);
      renderEvents();
    });
  });
}

el.eventForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = el.eventName.value.trim();
  if (!name) {
    return;
  }

  const eventItem = newEvent(name);
  state.data.events.unshift(eventItem);
  ensureDefaultCategories(state.data, eventItem.id);
  localStorage.setItem(SELECTED_EVENT_KEY, eventItem.id);
  saveData(state.data);
  el.eventName.value = "";
  renderEvents();
});

renderEvents();
