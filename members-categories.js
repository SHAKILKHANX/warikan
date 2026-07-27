function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderEventSettings({
  event,
  members,
  categories,
  memberListEl,
  categoryListEl,
  collectorSelectEl,
  onDeleteMember,
  onDeleteCategory,
  onChangeCollector
}) {
  if (!event) {
    memberListEl.innerHTML = "";
    categoryListEl.innerHTML = "";
    collectorSelectEl.innerHTML = "<option value=''>No event selected</option>";
    collectorSelectEl.disabled = true;
    return;
  }

  collectorSelectEl.disabled = false;

  collectorSelectEl.innerHTML = [
    "<option value=''>No collector set</option>",
    ...members.map((member) => {
      const selected = member.id === event.collectorMemberId ? "selected" : "";
      return `<option value=\"${member.id}\" ${selected}>${escapeHtml(member.name)}</option>`;
    })
  ].join("");

  collectorSelectEl.onchange = () => {
    onChangeCollector(collectorSelectEl.value || null);
  };

  if (members.length === 0) {
    memberListEl.innerHTML = "<li class='list-item'>No members yet</li>";
  } else {
    memberListEl.innerHTML = members
      .map((member) => {
        const collectorPill = member.id === event.collectorMemberId ? "<span class='pill'>collector</span>" : "";
        return `
        <li class="list-item">
          <div><strong>${escapeHtml(member.name)}</strong> ${collectorPill}</div>
          <button class="danger" data-role="delete-member" data-id="${member.id}">Delete</button>
        </li>`;
      })
      .join("");
  }

  if (categories.length === 0) {
    categoryListEl.innerHTML = "<li class='list-item'>No categories yet</li>";
  } else {
    categoryListEl.innerHTML = categories
      .map((category) => {
        return `
        <li class="list-item">
          <strong>${escapeHtml(category.name)}</strong>
          <button class="danger" data-role="delete-category" data-id="${category.id}">Delete</button>
        </li>`;
      })
      .join("");
  }

  memberListEl.querySelectorAll("[data-role='delete-member']").forEach((button) => {
    button.addEventListener("click", () => onDeleteMember(button.dataset.id));
  });

  categoryListEl.querySelectorAll("[data-role='delete-category']").forEach((button) => {
    button.addEventListener("click", () => onDeleteCategory(button.dataset.id));
  });
}
