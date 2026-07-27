const STORAGE_KEY = "wisebalance.v1.data";
const LEGACY_STORAGE_KEY = "warikan.v1.data";
const SELECTED_EVENT_KEY = "wisebalance.selectedEventId";
const LEGACY_SELECTED_EVENT_KEY = "warikan.selectedEventId";
const DEFAULT_CATEGORY_NAMES = ["Food", "Transport", "Stay", "Tickets", "Shopping", "Others"];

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

function loadAppData() {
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

function saveAppData(data) {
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

function newMember(eventId, name) {
  return {
    id: createId("mem"),
    eventId,
    name: name.trim(),
    isActive: true,
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
}

function newCategory(eventId, name) {
  return {
    id: createId("cat"),
    eventId,
    name: name.trim(),
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
}

function newExpense({ eventId, amountJPY, categoryId, paidByMemberId, note }) {
  return {
    id: createId("exp"),
    eventId,
    amountJPY,
    categoryId: categoryId || null,
    paidByMemberId,
    note: note.trim(),
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
}

function newExpenseShare(expenseId, memberId, shareJPY) {
  return {
    id: createId("shr"),
    expenseId,
    memberId,
    shareJPY
  };
}

function newPayment({ eventId, fromMemberId, toMemberId, amountJPY }) {
  return {
    id: createId("pay"),
    eventId,
    fromMemberId,
    toMemberId,
    amountJPY,
    createdAt: nowIso()
  };
}

function formatJPY(value) {
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
    maximumFractionDigits: 0
  }).format(value);
}

function formatDateTime(value) {
  const date = new Date(value || 0);
  if (Number.isNaN(date.getTime())) {
    return "Unknown";
  }
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const appState = {
  data: loadAppData(),
  selectedEventId: null,
  editingExpenseId: null,
  viewerMemberId: ""
};

migrateLegacyStorageKeys();
appState.data = loadAppData();

const el = {
  noEventMessage: document.querySelector("#no-event-message"),
  eventView: document.querySelector("#event-view"),
  eventTitle: document.querySelector("#event-title"),
  eventSubtitle: document.querySelector("#event-subtitle"),
  dashboardTotal: document.querySelector("#dashboard-total"),
  heroEventName: document.querySelector("#hero-event-name"),
  heroMemberCount: document.querySelector("#hero-member-count"),
  heroTotal: document.querySelector("#hero-total"),
  heroMembers: document.querySelector("#hero-members"),
  collectorSelect: document.querySelector("#collector-select"),
  viewerMemberSelect: document.querySelector("#viewer-member-select"),
  memberForm: document.querySelector("#member-form"),
  memberName: document.querySelector("#member-name"),
  memberList: document.querySelector("#member-list"),
  categoryForm: document.querySelector("#category-form"),
  categoryName: document.querySelector("#category-name"),
  categoryList: document.querySelector("#category-list"),
  useDefaultCategories: document.querySelector("#use-default-categories"),
  expenseForm: document.querySelector("#expense-form"),
  expenseAmount: document.querySelector("#expense-amount"),
  expensePaidBy: document.querySelector("#expense-paid-by"),
  expenseCategory: document.querySelector("#expense-category"),
  expenseNote: document.querySelector("#expense-note"),
  splitEqualBtn: document.querySelector("#split-equal-btn"),
  expenseSubmitBtn: document.querySelector("#expense-submit-btn"),
  expenseCancelEdit: document.querySelector("#expense-cancel-edit"),
  assignmentList: document.querySelector("#assignment-list"),
  expenseHint: document.querySelector("#expense-hint"),
  expenseList: document.querySelector("#expense-list"),
  snapshotMetrics: document.querySelector("#snapshot-metrics"),
  snapshotStripWrap: document.querySelector("#snapshot-strip-wrap"),
  expenseChartList: document.querySelector("#expense-chart-list"),
  snapshotLegend: document.querySelector("#snapshot-legend"),
  snapshotTrend: document.querySelector("#snapshot-trend"),
  snapshotInsights: document.querySelector("#snapshot-insights"),
  statTotal: document.querySelector("#stat-total"),
  statAssigned: document.querySelector("#stat-assigned"),
  statRemaining: document.querySelector("#stat-remaining"),
  balanceTableBody: document.querySelector("#balance-table-body"),
  owesTableBody: document.querySelector("#owes-table-body"),
  transactionHistoryBody: document.querySelector("#transaction-history-body")
};

function persist() {
  saveAppData(appState.data);
}

function getSelectedEvent() {
  return appState.data.events.find((event) => event.id === appState.selectedEventId) || null;
}

function initializeSelectedEvent() {
  const fromQuery = new URLSearchParams(window.location.search).get("eventId");
  if (fromQuery) {
    appState.selectedEventId = fromQuery;
    localStorage.setItem(SELECTED_EVENT_KEY, fromQuery);
    return;
  }

  const saved = localStorage.getItem(SELECTED_EVENT_KEY);
  if (saved) {
    appState.selectedEventId = saved;
  }
}

function pickFirstEvent() {
  if (!appState.selectedEventId || !getSelectedEvent()) {
    appState.selectedEventId = appState.data.events[0]?.id || null;
  }
  if (appState.selectedEventId) {
    localStorage.setItem(SELECTED_EVENT_KEY, appState.selectedEventId);
  }
}

function getEventMembers(eventId) {
  return appState.data.members.filter((member) => member.eventId === eventId);
}

function getEventCategories(eventId) {
  return appState.data.categories.filter((category) => category.eventId === eventId);
}

function getEventExpenses(eventId) {
  return appState.data.expenses.filter((expense) => expense.eventId === eventId);
}

function getSharesForExpense(expenseId) {
  return appState.data.expenseShares.filter((share) => share.expenseId === expenseId);
}

function getEventPayments(eventId) {
  return appState.data.payments.filter((payment) => payment.eventId === eventId);
}

function ensureDefaultCategories(eventId) {
  const existing = getEventCategories(eventId);
  const existingNames = new Set(existing.map((category) => category.name.trim().toLowerCase()));
  let created = 0;

  DEFAULT_CATEGORY_NAMES.forEach((name) => {
    if (existingNames.has(name.toLowerCase())) {
      return;
    }
    appState.data.categories.push(newCategory(eventId, name));
    created += 1;
  });

  return created;
}

function removeEventCascade(eventId) {
  const expensesToDelete = getEventExpenses(eventId).map((expense) => expense.id);
  appState.data.events = appState.data.events.filter((event) => event.id !== eventId);
  appState.data.members = appState.data.members.filter((member) => member.eventId !== eventId);
  appState.data.categories = appState.data.categories.filter((category) => category.eventId !== eventId);
  appState.data.expenses = appState.data.expenses.filter((expense) => expense.eventId !== eventId);
  appState.data.expenseShares = appState.data.expenseShares.filter((share) => !expensesToDelete.includes(share.expenseId));
  appState.data.payments = appState.data.payments.filter((payment) => payment.eventId !== eventId);
}

function sumEventExpense(eventId) {
  return getEventExpenses(eventId).reduce((sum, expense) => sum + expense.amountJPY, 0);
}

function renderEventsList() {
  if (appState.data.events.length === 0) {
    el.eventList.innerHTML = "<li class='list-item'>No events yet</li>";
    return;
  }

  el.eventList.innerHTML = appState.data.events
    .map((event) => {
      const activeClass = event.id === appState.selectedEventId ? "active" : "";
      const memberCount = getEventMembers(event.id).length;
      const total = sumEventExpense(event.id);
      return `
      <li class="list-item">
        <button class="list-main ${activeClass}" data-role="pick-event" data-id="${event.id}">
          ${escapeHtml(event.name)}
          <small>${memberCount} members • ${formatJPY(total)}</small>
        </button>
        <div class="item-actions">
          <button class="edit" data-role="edit-event" data-id="${event.id}">Edit</button>
          <button class="danger" data-role="delete-event" data-id="${event.id}">Delete</button>
        </div>
      </li>`;
    })
    .join("");

  el.eventList.querySelectorAll("[data-role='pick-event']").forEach((button) => {
    button.addEventListener("click", () => {
      appState.selectedEventId = button.dataset.id;
      render();
    });
  });

  el.eventList.querySelectorAll("[data-role='delete-event']").forEach((button) => {
    button.addEventListener("click", () => {
      if (!confirm("Delete this event and all related data?")) {
        return;
      }
      removeEventCascade(button.dataset.id);
      if (appState.selectedEventId === button.dataset.id) {
        appState.selectedEventId = null;
      }
      persist();
      render();
    });
  });

  el.eventList.querySelectorAll("[data-role='edit-event']").forEach((button) => {
    button.addEventListener("click", () => {
      const eventId = button.dataset.id;
      const item = appState.data.events.find((event) => event.id === eventId);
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
      persist();
      render();
    });
  });
}

function renderEventSettings(eventItem, members, categories) {
  const currentViewerExists = members.some((member) => member.id === appState.viewerMemberId);
  if (!currentViewerExists) {
    appState.viewerMemberId = "";
  }

  el.viewerMemberSelect.innerHTML = [
    "<option value=''>All members</option>",
    ...members.map((member) => `<option value="${member.id}">${escapeHtml(member.name)}</option>`)
  ].join("");
  el.viewerMemberSelect.value = appState.viewerMemberId;

  el.collectorSelect.innerHTML = [
    "<option value=''>No collector set</option>",
    ...members.map((member) => `<option value="${member.id}">${escapeHtml(member.name)}</option>`)
  ].join("");
  el.collectorSelect.value = eventItem.collectorMemberId || "";

  el.memberList.innerHTML = members.length
    ? members
      .map((member) => `
      <li class="list-item">
        <div><strong>${escapeHtml(member.name)}</strong></div>
        <div class="item-actions">
          <button class="edit" data-role="edit-member" data-id="${member.id}">Edit</button>
          <button class="danger" data-role="delete-member" data-id="${member.id}">Delete</button>
        </div>
      </li>`)
      .join("")
    : "<li class='list-item'>No members yet</li>";

  el.categoryList.innerHTML = categories.length
    ? categories
      .map((category) => `
      <li class="list-item">
        <strong>${escapeHtml(category.name)}</strong>
        <div class="item-actions">
          <button class="edit" data-role="edit-category" data-id="${category.id}">Edit</button>
          <button class="danger" data-role="delete-category" data-id="${category.id}">Delete</button>
        </div>
      </li>`)
      .join("")
    : "<li class='list-item'>No categories yet</li>";

  el.memberList.querySelectorAll("[data-role='edit-member']").forEach((button) => {
    button.addEventListener("click", () => {
      const memberId = button.dataset.id;
      const item = appState.data.members.find((member) => member.id === memberId);
      if (!item) {
        return;
      }
      const nextName = prompt("Edit member name", item.name);
      if (nextName === null) {
        return;
      }
      const trimmed = nextName.trim();
      if (!trimmed) {
        alert("Member name cannot be empty.");
        return;
      }
      item.name = trimmed.slice(0, 30);
      item.updatedAt = nowIso();
      persist();
      render();
    });
  });

  el.categoryList.querySelectorAll("[data-role='edit-category']").forEach((button) => {
    button.addEventListener("click", () => {
      const categoryId = button.dataset.id;
      const item = appState.data.categories.find((category) => category.id === categoryId);
      if (!item) {
        return;
      }
      const nextName = prompt("Edit category name", item.name);
      if (nextName === null) {
        return;
      }
      const trimmed = nextName.trim();
      if (!trimmed) {
        alert("Category name cannot be empty.");
        return;
      }
      const duplicate = appState.data.categories.some(
        (category) =>
          category.eventId === item.eventId &&
          category.id !== item.id &&
          category.name.trim().toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicate) {
        alert("That category already exists.");
        return;
      }
      item.name = trimmed.slice(0, 30);
      item.updatedAt = nowIso();
      persist();
      render();
    });
  });

  el.memberList.querySelectorAll("[data-role='delete-member']").forEach((button) => {
    button.addEventListener("click", () => {
      const memberId = button.dataset.id;
      const payerExpenseIds = appState.data.expenses
        .filter((expense) => expense.eventId === eventItem.id && expense.paidByMemberId === memberId)
        .map((expense) => expense.id);

      appState.data.members = appState.data.members.filter((member) => member.id !== memberId);
      appState.data.expenseShares = appState.data.expenseShares.filter((share) => share.memberId !== memberId);
      appState.data.expenses = appState.data.expenses.filter((expense) => expense.paidByMemberId !== memberId);
      appState.data.expenseShares = appState.data.expenseShares.filter((share) => !payerExpenseIds.includes(share.expenseId));
      appState.data.payments = appState.data.payments.filter(
        (payment) => payment.fromMemberId !== memberId && payment.toMemberId !== memberId
      );
      if (eventItem.collectorMemberId === memberId) {
        eventItem.collectorMemberId = null;
      }
      persist();
      render();
    });
  });

  el.categoryList.querySelectorAll("[data-role='delete-category']").forEach((button) => {
    button.addEventListener("click", () => {
      const categoryId = button.dataset.id;
      appState.data.categories = appState.data.categories.filter((category) => category.id !== categoryId);
      appState.data.expenses = appState.data.expenses.map((expense) => {
        if (expense.categoryId === categoryId) {
          return { ...expense, categoryId: null, updatedAt: nowIso() };
        }
        return expense;
      });
      persist();
      render();
    });
  });
}

function buildAssignmentRows(members) {
  if (members.length === 0) {
    el.assignmentList.innerHTML = "<div class='list-item'>Add members first to assign shares</div>";
    return;
  }

  el.assignmentList.innerHTML = members
    .map((member) => `
      <label class="assign-row" data-member-id="${member.id}">
        <input type="checkbox" data-role="share-toggle" checked />
        <span>${escapeHtml(member.name)}</span>
        <input type="number" data-role="share-value" min="0" step="1" value="0" />
      </label>`)
    .join("");
}

function setExpenseEditMode(expenseId) {
  appState.editingExpenseId = expenseId;
  el.expenseSubmitBtn.textContent = "Update Expense";
  el.expenseCancelEdit.classList.remove("hidden");
}

function clearExpenseEditMode() {
  appState.editingExpenseId = null;
  el.expenseSubmitBtn.textContent = "Save Expense";
  el.expenseCancelEdit.classList.add("hidden");
}

function populateExpenseFormForEdit(expense, members) {
  el.expenseAmount.value = String(expense.amountJPY);
  el.expensePaidBy.value = expense.paidByMemberId;
  el.expenseCategory.value = expense.categoryId || "";
  el.expenseNote.value = expense.note || "";

  const shareByMemberId = Object.fromEntries(
    getSharesForExpense(expense.id).map((share) => [share.memberId, share.shareJPY])
  );

  const rows = [...el.assignmentList.querySelectorAll(".assign-row")];
  rows.forEach((row) => {
    const memberId = row.dataset.memberId;
    const checkbox = row.querySelector("[data-role='share-toggle']");
    const input = row.querySelector("[data-role='share-value']");
    const share = shareByMemberId[memberId];
    const included = Number.isInteger(share);
    checkbox.checked = included;
    input.disabled = !included;
    input.value = included ? String(share) : "0";
    row.classList.toggle("member-off", !included);
  });

  setExpenseEditMode(expense.id);
  updateExpenseStats();
}

function calculateShareStats() {
  const totalRaw = Number(el.expenseAmount.value);
  const total = Number.isInteger(totalRaw) && totalRaw > 0 ? totalRaw : 0;

  const assigned = [...el.assignmentList.querySelectorAll(".assign-row")]
    .filter((row) => row.querySelector("[data-role='share-toggle']")?.checked)
    .reduce((sum, row) => {
      const amount = Number(row.querySelector("[data-role='share-value']")?.value || 0);
      if (!Number.isInteger(amount) || amount < 0) {
        return sum;
      }
      return sum + amount;
    }, 0);

  return {
    total,
    assigned,
    remaining: total - assigned
  };
}

function updateExpenseStats() {
  const { total, assigned, remaining } = calculateShareStats();
  el.statTotal.textContent = formatJPY(total);
  el.statAssigned.textContent = formatJPY(assigned);
  el.statRemaining.textContent = formatJPY(remaining);
  el.statRemaining.classList.remove("remaining-ok", "remaining-warn", "remaining-over");

  if (remaining === 0) {
    el.statRemaining.classList.add("remaining-ok");
    if (total > 0) {
      el.expenseHint.textContent = "Looks good. You can save this expense.";
    }
  } else if (remaining > 0) {
    el.statRemaining.classList.add("remaining-warn");
    if (total > 0) {
      el.expenseHint.textContent = `Assign ${formatJPY(remaining)} more to members.`;
    }
  } else {
    el.statRemaining.classList.add("remaining-over");
    el.expenseHint.textContent = `Assigned exceeds total by ${formatJPY(Math.abs(remaining))}.`;
  }
}

function splitEqualAcrossSelected() {
  const amount = Number(el.expenseAmount.value);
  if (!Number.isInteger(amount) || amount <= 0) {
    el.expenseHint.textContent = "Enter a valid amount first.";
    return;
  }

  const rows = [...el.assignmentList.querySelectorAll(".assign-row")];
  const selected = rows.filter((row) => row.querySelector("[data-role='share-toggle']")?.checked);
  if (!selected.length) {
    el.expenseHint.textContent = "Select at least one member.";
    return;
  }

  const base = Math.floor(amount / selected.length);
  let remainder = amount % selected.length;

  rows.forEach((row) => {
    row.querySelector("[data-role='share-value']").value = "0";
  });

  selected.forEach((row) => {
    const extra = remainder > 0 ? 1 : 0;
    row.querySelector("[data-role='share-value']").value = String(base + extra);
    remainder -= extra;
  });

  updateExpenseStats();
}

function renderExpenseForm(eventId, members, categories) {
  el.expensePaidBy.innerHTML = members.length
    ? members.map((member) => `<option value="${member.id}">${escapeHtml(member.name)}</option>`).join("")
    : "<option value=''>No members</option>";

  el.expenseCategory.innerHTML = [
    "<option value=''>Uncategorized</option>",
    ...categories.map((category) => `<option value="${category.id}">${escapeHtml(category.name)}</option>`)
  ].join("");

  buildAssignmentRows(members);
  updateExpenseStats();

  const disableForm = members.length === 0;
  el.expenseForm.querySelectorAll("input,select,button").forEach((node) => {
    node.disabled = disableForm;
  });

  if (disableForm) {
    el.expenseHint.textContent = "Add members first to enter expenses.";
    el.statTotal.textContent = formatJPY(0);
    el.statAssigned.textContent = formatJPY(0);
    el.statRemaining.textContent = formatJPY(0);
  }

  const expenses = getEventExpenses(eventId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const memberById = Object.fromEntries(members.map((member) => [member.id, member]));
  const categoryById = Object.fromEntries(categories.map((category) => [category.id, category]));

  el.expenseList.innerHTML = expenses.length
    ? expenses.map((expense) => {
      const payerName = memberById[expense.paidByMemberId]?.name || "Unknown";
      const categoryName = expense.categoryId ? categoryById[expense.categoryId]?.name || "Removed category" : "Uncategorized";
      const sharesText = getSharesForExpense(expense.id)
        .map((share) => `${escapeHtml(memberById[share.memberId]?.name || "Removed")}: ${formatJPY(share.shareJPY)}`)
        .join(" | ");
      return `
      <li class="list-item">
        <div>
          <span class="expense-title">${formatJPY(expense.amountJPY)}</span>
          <small class="expense-meta">Paid by ${escapeHtml(payerName)} • ${escapeHtml(categoryName)}</small>
          <small class="expense-meta">${escapeHtml(expense.note || "No note")}</small>
          <small class="expense-meta">${sharesText}</small>
        </div>
        <div class="item-actions">
          <button class="edit" data-role="edit-expense" data-id="${expense.id}">Edit</button>
          <button class="danger" data-role="delete-expense" data-id="${expense.id}">Delete</button>
        </div>
      </li>`;
    }).join("")
    : "<li class='list-item'>No expenses yet</li>";

  el.expenseList.querySelectorAll("[data-role='edit-expense']").forEach((button) => {
    button.addEventListener("click", () => {
      const expense = appState.data.expenses.find((item) => item.id === button.dataset.id);
      if (!expense) {
        return;
      }
      populateExpenseFormForEdit(expense, members);
    });
  });

  el.expenseList.querySelectorAll("[data-role='delete-expense']").forEach((button) => {
    button.addEventListener("click", () => {
      const expenseId = button.dataset.id;
      appState.data.expenses = appState.data.expenses.filter((expense) => expense.id !== expenseId);
      appState.data.expenseShares = appState.data.expenseShares.filter((share) => share.expenseId !== expenseId);
      persist();
      render();
    });
  });
}

function renderExpenseSnapshot(eventId, categories, members) {
  const expenses = getEventExpenses(eventId);
  if (!expenses.length) {
    el.snapshotMetrics.innerHTML = "";
    el.snapshotStripWrap.innerHTML = "";
    el.snapshotLegend.innerHTML = "";
    el.snapshotTrend.innerHTML = "";
    el.snapshotInsights.innerHTML = "";
    el.expenseChartList.innerHTML = "<div class='chart-empty'>No expense data yet. Add expenses to generate analytics.</div>";
    return;
  }

  const categoryById = Object.fromEntries(categories.map((category) => [category.id, category.name]));
  const memberById = Object.fromEntries(members.map((member) => [member.id, member.name]));
  const totalsByCategory = {};
  const totalsByPayer = {};
  const totalsByDay = {};

  expenses.forEach((expense) => {
    const categoryName = expense.categoryId ? (categoryById[expense.categoryId] || "Uncategorized") : "Uncategorized";
    totalsByCategory[categoryName] = (totalsByCategory[categoryName] || 0) + expense.amountJPY;

    const payerName = memberById[expense.paidByMemberId] || "Unknown";
    totalsByPayer[payerName] = (totalsByPayer[payerName] || 0) + expense.amountJPY;

    const date = new Date(expense.createdAt || expense.updatedAt || Date.now());
    const dayKey = Number.isNaN(date.getTime())
      ? "Unknown"
      : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    totalsByDay[dayKey] = (totalsByDay[dayKey] || 0) + expense.amountJPY;
  });

  const entries = Object.entries(totalsByCategory)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const payerEntries = Object.entries(totalsByPayer)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const dayEntries = Object.entries(totalsByDay)
    .map(([day, value]) => ({ day, value }))
    .sort((a, b) => a.day.localeCompare(b.day));

  const total = entries.reduce((sum, entry) => sum + entry.value, 0);
  const highest = entries[0] || { name: "-", value: 0 };
  const maxValue = highest.value || 1;
  const expenseCount = expenses.length;
  const avgExpense = Math.round(total / Math.max(expenseCount, 1));
  const sortedAmounts = expenses.map((expense) => expense.amountJPY).sort((a, b) => a - b);
  const medianExpense = sortedAmounts.length % 2
    ? sortedAmounts[Math.floor(sortedAmounts.length / 2)]
    : Math.round((sortedAmounts[sortedAmounts.length / 2 - 1] + sortedAmounts[sortedAmounts.length / 2]) / 2);

  const topPayer = payerEntries[0] || { name: "-", value: 0 };
  const topPayerShare = total ? Math.round((topPayer.value / total) * 1000) / 10 : 0;
  const topCategoryShare = total ? Math.round((highest.value / total) * 1000) / 10 : 0;
  const hhi = total
    ? entries.reduce((sum, entry) => {
      const share = entry.value / total;
      return sum + share * share;
    }, 0)
    : 0;
  const concentration = hhi > 0.25 ? "High" : hhi > 0.15 ? "Medium" : "Low";

  el.snapshotMetrics.innerHTML = `
    <article class="metric-card">
      <span class="metric-label">Total Expense</span>
      <span class="metric-value">${formatJPY(total)}</span>
    </article>
    <article class="metric-card">
      <span class="metric-label">Highest Category</span>
      <span class="metric-value">${escapeHtml(highest.name)} (${formatJPY(highest.value)})</span>
    </article>
    <article class="metric-card">
      <span class="metric-label">Category Count</span>
      <span class="metric-value">${entries.length}</span>
    </article>
    <article class="metric-card">
      <span class="metric-label">Expense Count</span>
      <span class="metric-value">${expenseCount}</span>
    </article>
    <article class="metric-card">
      <span class="metric-label">Average Expense</span>
      <span class="metric-value">${formatJPY(avgExpense)}</span>
    </article>
    <article class="metric-card">
      <span class="metric-label">Median Expense</span>
      <span class="metric-value">${formatJPY(medianExpense)}</span>
    </article>`;

  const paletteClasses = ["a", "b", "c", "d", "e", "f"];

  el.snapshotStripWrap.innerHTML = `
    <div class="snapshot-strip" aria-label="Category distribution">
      ${entries
        .map((entry, index) => {
          const percent = Math.max(1, Math.round((entry.value / total) * 100));
          return `<span class="snapshot-segment ${paletteClasses[index % paletteClasses.length]}" style="width:${percent}%" title="${escapeHtml(entry.name)} ${percent}%"></span>`;
        })
        .join("")}
    </div>
    ${entries.length === 1 ? "<p class='snapshot-low-note'>Single category dataset: add more categories for comparative insights.</p>" : ""}
  `;

  el.expenseChartList.innerHTML = entries
    .map((entry, index) => {
      const percent = Math.round((entry.value / total) * 1000) / 10;
      const width = Math.max(4, Math.round((entry.value / maxValue) * 100));
      return `
      <article class="snapshot-row" title="${escapeHtml(entry.name)}: ${formatJPY(entry.value)} (${percent}%)">
        <div class="snapshot-row-top">
          <span class="snapshot-name">${escapeHtml(entry.name)}</span>
          <span class="snapshot-values">${percent}% | ${formatJPY(entry.value)}</span>
        </div>
        <div class="snapshot-track">
          <div class="snapshot-fill" data-target-width="${width}%"></div>
        </div>
      </article>`;
    })
    .join("");

  el.snapshotLegend.innerHTML = entries
    .slice(0, 6)
    .map((entry, index) => {
      const percent = Math.round((entry.value / total) * 1000) / 10;
      return `
      <span class="snapshot-chip">
        <span class="snapshot-dot snapshot-segment ${paletteClasses[index % paletteClasses.length]}"></span>
        ${escapeHtml(entry.name)} ${percent}%
      </span>`;
    })
    .join("");

  const recentDayEntries = dayEntries.slice(-7);
  const maxDayValue = Math.max(...recentDayEntries.map((entry) => entry.value), 1);
  el.snapshotTrend.innerHTML = recentDayEntries.length
    ? recentDayEntries
      .map((entry) => {
        const width = Math.max(6, Math.round((entry.value / maxDayValue) * 100));
        return `
        <div class="trend-row" title="${escapeHtml(entry.day)} ${formatJPY(entry.value)}">
          <span class="trend-date">${escapeHtml(entry.day)}</span>
          <div class="trend-track"><div class="trend-fill" style="width:${width}%"></div></div>
          <span class="trend-value">${formatJPY(entry.value)}</span>
        </div>`;
      })
      .join("")
    : "<div class='chart-empty'>No date trend available.</div>";

  const insights = [
    `Top category ${highest.name} contributes ${topCategoryShare}% of total spend.`,
    `Top payer ${topPayer.name} covered ${topPayerShare}% (${formatJPY(topPayer.value)}).`,
    `Spend concentration is ${concentration} (HHI ${hhi.toFixed(3)}).`,
    `Recent activity covers ${recentDayEntries.length} day(s) with ${formatJPY(recentDayEntries.reduce((sum, entry) => sum + entry.value, 0))} in volume.`
  ];

  el.snapshotInsights.innerHTML = insights
    .map((line) => `<li>${escapeHtml(line)}</li>`)
    .join("");

  const fills = [...el.expenseChartList.querySelectorAll(".snapshot-fill")];
  fills.forEach((fill) => {
    fill.style.width = "0";
  });
  requestAnimationFrame(() => {
    fills.forEach((fill) => {
      fill.style.width = fill.dataset.targetWidth || "0";
    });
  });
}

function computeBaseNetByMember(eventId, members) {
  const net = {};
  members.forEach((member) => {
    net[member.id] = 0;
  });

  getEventExpenses(eventId).forEach((expense) => {
    if (net[expense.paidByMemberId] !== undefined) {
      net[expense.paidByMemberId] += expense.amountJPY;
    }
    getSharesForExpense(expense.id).forEach((share) => {
      if (net[share.memberId] !== undefined) {
        net[share.memberId] -= share.shareJPY;
      }
    });
  });

  return net;
}

function computeOwesFromNet(net) {
  const debtors = [];
  const creditors = [];

  Object.entries(net).forEach(([memberId, amount]) => {
    if (amount < 0) {
      debtors.push({ memberId, amount: Math.abs(amount) });
    }
    if (amount > 0) {
      creditors.push({ memberId, amount });
    }
  });

  const result = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const moved = Math.min(debtors[i].amount, creditors[j].amount);
    result.push({
      fromMemberId: debtors[i].memberId,
      toMemberId: creditors[j].memberId,
      totalJPY: moved
    });
    debtors[i].amount -= moved;
    creditors[j].amount -= moved;
    if (debtors[i].amount === 0) {
      i += 1;
    }
    if (creditors[j].amount === 0) {
      j += 1;
    }
  }

  return result;
}

function applyPayments(owes, payments) {
  return owes.map((owe) => {
    const paid = payments
      .filter((payment) => payment.fromMemberId === owe.fromMemberId && payment.toMemberId === owe.toMemberId)
      .reduce((sum, payment) => sum + payment.amountJPY, 0);
    return {
      ...owe,
      paidJPY: Math.min(paid, owe.totalJPY),
      remainingJPY: Math.max(owe.totalJPY - paid, 0)
    };
  });
}

function renderBalanceTables(eventId, members) {
  if (!members.length) {
    el.balanceTableBody.innerHTML = "<tr><td colspan='3'>No members yet</td></tr>";
    el.owesTableBody.innerHTML = "<tr><td colspan='6'>No dues yet</td></tr>";
    return;
  }

  const memberById = Object.fromEntries(members.map((member) => [member.id, member]));
  const baseNet = computeBaseNetByMember(eventId, members);
  const payments = getEventPayments(eventId);
  const adjustedNet = { ...baseNet };

  payments.forEach((payment) => {
    if (adjustedNet[payment.fromMemberId] !== undefined) {
      adjustedNet[payment.fromMemberId] += payment.amountJPY;
    }
    if (adjustedNet[payment.toMemberId] !== undefined) {
      adjustedNet[payment.toMemberId] -= payment.amountJPY;
    }
  });

  const visibleMembers = appState.viewerMemberId
    ? members.filter((member) => member.id === appState.viewerMemberId)
    : members;

  el.balanceTableBody.innerHTML = visibleMembers
    .map((member) => {
      const value = adjustedNet[member.id] || 0;
      const toPay = value < 0 ? Math.abs(value) : 0;
      const toReceive = value > 0 ? value : 0;
      return `
      <tr>
        <td>${escapeHtml(member.name)}</td>
        <td class="${toPay ? "money-neg" : "money-zero"}">${formatJPY(toPay)}</td>
        <td class="${toReceive ? "money-pos" : "money-zero"}">${formatJPY(toReceive)}</td>
      </tr>`;
    })
    .join("");

  const owes = applyPayments(computeOwesFromNet(baseNet), payments);
  const visibleOwes = appState.viewerMemberId
    ? owes.filter((owe) => owe.fromMemberId === appState.viewerMemberId || owe.toMemberId === appState.viewerMemberId)
    : owes;
  if (!visibleOwes.length) {
    el.owesTableBody.innerHTML = "<tr><td colspan='6'>All settled</td></tr>";
    return;
  }

  el.owesTableBody.innerHTML = visibleOwes
    .map((owe) => {
      const fromName = memberById[owe.fromMemberId]?.name || "Unknown";
      const toName = memberById[owe.toMemberId]?.name || "Unknown";

      if (owe.remainingJPY === 0) {
        return `
        <tr>
          <td>${escapeHtml(fromName)}</td>
          <td>${escapeHtml(toName)}</td>
          <td>${formatJPY(owe.totalJPY)}</td>
          <td>${formatJPY(owe.paidJPY)}</td>
          <td class="money-zero">${formatJPY(owe.remainingJPY)}</td>
          <td>Settled</td>
        </tr>`;
      }

      return `
      <tr>
        <td>${escapeHtml(fromName)}</td>
        <td>${escapeHtml(toName)}</td>
        <td>${formatJPY(owe.totalJPY)}</td>
        <td>${formatJPY(owe.paidJPY)}</td>
        <td class="money-neg">${formatJPY(owe.remainingJPY)}</td>
        <td>
          <form class="inline-pay" data-from="${owe.fromMemberId}" data-to="${owe.toMemberId}" data-remaining="${owe.remainingJPY}">
            <input type="number" min="1" max="${owe.remainingJPY}" step="1" placeholder="Amount" required />
            <button type="submit">Pay</button>
          </form>
        </td>
      </tr>`;
    })
    .join("");
}

function renderTransactionHistory(eventId, members, categories) {
  const memberById = Object.fromEntries(members.map((member) => [member.id, member.name]));
  const categoryById = Object.fromEntries(categories.map((category) => [category.id, category.name]));

  const expenseTx = getEventExpenses(eventId).map((expense) => {
    const payerName = memberById[expense.paidByMemberId] || "Unknown";
    const categoryName = expense.categoryId ? categoryById[expense.categoryId] || "Removed category" : "Uncategorized";
    const shareMemberIds = getSharesForExpense(expense.id).map((share) => share.memberId);
    const toNames = shareMemberIds.map((memberId) => memberById[memberId] || "Unknown").join(", ");
    return {
      type: "expense",
      dateValue: expense.updatedAt || expense.createdAt || "",
      amountJPY: expense.amountJPY,
      from: payerName,
      to: toNames || "Shared members",
      category: categoryName,
      note: expense.note || "No note",
      memberIds: [expense.paidByMemberId, ...shareMemberIds]
    };
  });

  const paymentTx = getEventPayments(eventId).map((payment) => {
    const fromName = memberById[payment.fromMemberId] || "Unknown";
    const toName = memberById[payment.toMemberId] || "Unknown";
    return {
      type: "payment",
      dateValue: payment.createdAt || "",
      amountJPY: payment.amountJPY,
      from: fromName,
      to: toName,
      category: "-",
      note: "Installment payment",
      memberIds: [payment.fromMemberId, payment.toMemberId]
    };
  });

  const transactions = [...expenseTx, ...paymentTx]
    .filter((tx) => !appState.viewerMemberId || tx.memberIds.includes(appState.viewerMemberId))
    .sort((a, b) => {
    return new Date(b.dateValue).getTime() - new Date(a.dateValue).getTime();
  });

  if (!transactions.length) {
    el.transactionHistoryBody.innerHTML = "<tr><td colspan='7'>No transactions yet</td></tr>";
    return;
  }

  el.transactionHistoryBody.innerHTML = transactions
    .map((tx) => {
      const typeLabel = tx.type === "expense" ? "Expense" : "Payment";
      const typeClass = tx.type === "expense" ? "txn-type-expense" : "txn-type-payment";
      return `
      <tr>
        <td>${escapeHtml(formatDateTime(tx.dateValue))}</td>
        <td><span class="txn-type ${typeClass}">${typeLabel}</span></td>
        <td>${escapeHtml(tx.from)}</td>
        <td>${escapeHtml(tx.to)}</td>
        <td>${escapeHtml(tx.category)}</td>
        <td><span class="txn-note">${escapeHtml(tx.note)}</span></td>
        <td>${formatJPY(tx.amountJPY)}</td>
      </tr>`;
    })
    .join("");
}

function renderHeaderSummary(eventItem, members) {
  const total = sumEventExpense(eventItem.id);
  el.eventTitle.textContent = eventItem.name;
  el.heroEventName.textContent = eventItem.name;
  el.heroMemberCount.textContent = `${members.length} members`;
  el.heroTotal.textContent = formatJPY(total);
  el.dashboardTotal.textContent = `Total Expense: ${formatJPY(total)}`;
  el.heroMembers.textContent = members.length ? members.map((member) => member.name).join(", ") : "No members yet";
}

function render() {
  pickFirstEvent();

  const eventItem = getSelectedEvent();
  if (!eventItem) {
    el.eventView.classList.add("hidden");
    if (el.noEventMessage) {
      el.noEventMessage.classList.remove("hidden");
    }
    return;
  }

  if (el.noEventMessage) {
    el.noEventMessage.classList.add("hidden");
  }
  el.eventView.classList.remove("hidden");

  const members = getEventMembers(eventItem.id);
  const categories = getEventCategories(eventItem.id);

  renderHeaderSummary(eventItem, members);
  renderEventSettings(eventItem, members, categories);
  renderExpenseForm(eventItem.id, members, categories);
  renderExpenseSnapshot(eventItem.id, categories, members);
  renderBalanceTables(eventItem.id, members);
  renderTransactionHistory(eventItem.id, members, categories);
}

el.memberForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!appState.selectedEventId) {
    return;
  }

  const name = el.memberName.value.trim();
  if (!name) {
    return;
  }

  appState.data.members.push(newMember(appState.selectedEventId, name));
  clearExpenseEditMode();
  el.memberName.value = "";
  persist();
  render();
});

el.categoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!appState.selectedEventId) {
    return;
  }

  const name = el.categoryName.value.trim();
  if (!name) {
    return;
  }

  const exists = getEventCategories(appState.selectedEventId)
    .some((category) => category.name.trim().toLowerCase() === name.toLowerCase());
  if (exists) {
    el.expenseHint.textContent = "That category already exists for this event.";
    return;
  }

  appState.data.categories.push(newCategory(appState.selectedEventId, name));
  clearExpenseEditMode();
  el.categoryName.value = "";
  persist();
  render();
});

el.useDefaultCategories.addEventListener("click", () => {
  if (!appState.selectedEventId) {
    return;
  }

  const created = ensureDefaultCategories(appState.selectedEventId);
  if (created > 0) {
    el.expenseHint.textContent = `Added ${created} default categories.`;
    persist();
    render();
  } else {
    el.expenseHint.textContent = "All default categories are already in this event.";
  }
});

el.assignmentList.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }

  if (target.dataset.role === "share-toggle") {
    const row = target.closest(".assign-row");
    if (!row) {
      return;
    }
    const input = row.querySelector("[data-role='share-value']");
    row.classList.toggle("member-off", !target.checked);
    input.disabled = !target.checked;
    if (!target.checked) {
      input.value = "0";
    }
    updateExpenseStats();
  }
});

el.assignmentList.addEventListener("input", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }
  if (target.dataset.role === "share-value") {
    updateExpenseStats();
  }
});

el.expenseAmount.addEventListener("input", updateExpenseStats);
el.splitEqualBtn.addEventListener("click", splitEqualAcrossSelected);

el.expenseCancelEdit.addEventListener("click", () => {
  clearExpenseEditMode();
  el.expenseForm.reset();
  updateExpenseStats();
  el.expenseHint.textContent = "Edit cancelled.";
});

el.expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!appState.selectedEventId) {
    return;
  }

  const amount = Number(el.expenseAmount.value);
  if (!Number.isInteger(amount) || amount <= 0) {
    el.expenseHint.textContent = "Amount must be a positive whole number.";
    return;
  }

  const payerId = el.expensePaidBy.value;
  if (!payerId) {
    el.expenseHint.textContent = "Pick who paid this expense.";
    return;
  }

  const selectedRows = [...el.assignmentList.querySelectorAll(".assign-row")]
    .filter((row) => row.querySelector("[data-role='share-toggle']")?.checked);

  if (!selectedRows.length) {
    el.expenseHint.textContent = "Select at least one member to assign amount.";
    return;
  }

  const shares = selectedRows.map((row) => {
    const memberId = row.dataset.memberId;
    const shareValue = Number(row.querySelector("[data-role='share-value']").value);
    return { memberId, shareJPY: shareValue };
  });

  const invalid = shares.some((share) => !Number.isInteger(share.shareJPY) || share.shareJPY < 0);
  if (invalid) {
    el.expenseHint.textContent = "Assigned amounts must be whole numbers (JPY).";
    return;
  }

  const assignedTotal = shares.reduce((sum, share) => sum + share.shareJPY, 0);
  if (assignedTotal !== amount) {
    el.expenseHint.textContent = `Assigned total ${formatJPY(assignedTotal)} must match expense amount ${formatJPY(amount)}.`;
    return;
  }

  if (appState.editingExpenseId) {
    const expense = appState.data.expenses.find((item) => item.id === appState.editingExpenseId);
    if (!expense) {
      clearExpenseEditMode();
      el.expenseHint.textContent = "Could not find the expense to update.";
      return;
    }

    expense.amountJPY = amount;
    expense.categoryId = el.expenseCategory.value || null;
    expense.paidByMemberId = payerId;
    expense.note = el.expenseNote.value || "";
    expense.updatedAt = nowIso();

    appState.data.expenseShares = appState.data.expenseShares.filter(
      (share) => share.expenseId !== expense.id
    );
    shares.forEach((share) => {
      appState.data.expenseShares.push(newExpenseShare(expense.id, share.memberId, share.shareJPY));
    });

    clearExpenseEditMode();
    el.expenseForm.reset();
    el.expenseHint.textContent = "Expense updated.";
  } else {
    const expense = newExpense({
      eventId: appState.selectedEventId,
      amountJPY: amount,
      categoryId: el.expenseCategory.value || null,
      paidByMemberId: payerId,
      note: el.expenseNote.value || ""
    });

    appState.data.expenses.push(expense);
    shares.forEach((share) => {
      appState.data.expenseShares.push(newExpenseShare(expense.id, share.memberId, share.shareJPY));
    });

    el.expenseForm.reset();
    el.expenseHint.textContent = "Expense saved.";
  }

  persist();
  render();
});

el.owesTableBody.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.classList.contains("inline-pay")) {
    return;
  }
  if (!appState.selectedEventId) {
    return;
  }

  const fromMemberId = form.dataset.from;
  const toMemberId = form.dataset.to;
  const remaining = Number(form.dataset.remaining || 0);
  const input = form.querySelector("input");
  if (!(input instanceof HTMLInputElement) || !fromMemberId || !toMemberId) {
    return;
  }

  const amount = Number(input.value);
  if (!Number.isInteger(amount) || amount <= 0) {
    el.expenseHint.textContent = "Installment must be a positive whole number.";
    return;
  }

  if (amount > remaining) {
    el.expenseHint.textContent = `Installment cannot exceed remaining ${formatJPY(remaining)}.`;
    return;
  }

  appState.data.payments.push(newPayment({
    eventId: appState.selectedEventId,
    fromMemberId,
    toMemberId,
    amountJPY: amount
  }));

  el.expenseHint.textContent = `Payment recorded: ${formatJPY(amount)}.`;
  persist();
  render();
});

el.viewerMemberSelect.addEventListener("change", () => {
  appState.viewerMemberId = el.viewerMemberSelect.value || "";
  render();
});

const seededEventCount = appState.data.events.reduce((count, eventItem) => {
  return count + ensureDefaultCategories(eventItem.id);
}, 0);
if (seededEventCount > 0) {
  persist();
}

initializeSelectedEvent();
render();
