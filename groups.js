function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderGroups({
  groupListEl,
  eventListEl,
  groups,
  events,
  selectedGroupId,
  selectedEventId,
  onSelectGroup,
  onSelectEvent,
  onDeleteGroup,
  onDeleteEvent
}) {
  if (groups.length === 0) {
    groupListEl.innerHTML = "<li class=\"list-item\">No groups yet</li>";
    eventListEl.innerHTML = "<li class=\"list-item\">Select a group first</li>";
    return;
  }

  groupListEl.innerHTML = groups
    .map((group) => {
      const eventCount = events.filter((event) => event.groupId === group.id).length;
      const activeClass = group.id === selectedGroupId ? "active" : "";
      return `
      <li class="list-item">
        <button class="list-main ${activeClass}" data-role="pick-group" data-id="${group.id}">
          ${escapeHtml(group.name)}
          <small>${eventCount} event${eventCount === 1 ? "" : "s"}</small>
        </button>
        <button class="danger" data-role="delete-group" data-id="${group.id}">Delete</button>
      </li>`;
    })
    .join("");

  const filteredEvents = events.filter((event) => event.groupId === selectedGroupId);

  if (filteredEvents.length === 0) {
    eventListEl.innerHTML = "<li class=\"list-item\">No events yet</li>";
  } else {
    eventListEl.innerHTML = filteredEvents
      .map((event) => {
        const activeClass = event.id === selectedEventId ? "active" : "";
        return `
        <li class="list-item">
          <button class="list-main ${activeClass}" data-role="pick-event" data-id="${event.id}">
            ${escapeHtml(event.name)}
          </button>
          <button class="danger" data-role="delete-event" data-id="${event.id}">Delete</button>
        </li>`;
      })
      .join("");
  }

  groupListEl.querySelectorAll("[data-role='pick-group']").forEach((button) => {
    button.addEventListener("click", () => onSelectGroup(button.dataset.id));
  });

  groupListEl.querySelectorAll("[data-role='delete-group']").forEach((button) => {
    button.addEventListener("click", () => onDeleteGroup(button.dataset.id));
  });

  eventListEl.querySelectorAll("[data-role='pick-event']").forEach((button) => {
    button.addEventListener("click", () => onSelectEvent(button.dataset.id));
  });

  eventListEl.querySelectorAll("[data-role='delete-event']").forEach((button) => {
    button.addEventListener("click", () => onDeleteEvent(button.dataset.id));
  });
}
