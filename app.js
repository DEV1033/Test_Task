const tasks = [
  {
    task: "Login Page Design",
    due: "03/02/2025",
    status: "Ongoing",
    department: "Design",
    priority: "High",
    subtask: "Create responsive states for mobile onboarding and update assets."
  },
  {
    task: "Create low-fidelity wireframes for the upcoming feature.",
    due: "03/02/2025",
    status: "In Review",
    department: "Development",
    priority: "Medium"
  },
  {
    task: "Set up GraphQL/REST API for product data.",
    due: "03/02/2025",
    status: "Due",
    department: "Testing",
    priority: "Low"
  },
  {
    task: "Conduct API testing using Postman/Newman.",
    due: "03/02/2025",
    status: "Completed",
    department: "Design",
    priority: "High"
  },
  {
    task: "Implement CI/CD pipeline for automated deployment.",
    due: "03/02/2025",
    status: "Ongoing",
    department: "Development",
    priority: "Low"
  },
  {
    task: "Automate test cases using Selenium or Cypress.",
    due: "03/02/2025",
    status: "In Review",
    department: "Testing",
    priority: "Medium"
  },
  {
    task: "Payment Integration",
    due: "03/02/2025",
    status: "In Review",
    department: "Design",
    priority: "Low"
  }
];

const statusClass = {
  Ongoing: "badge-ongoing",
  Completed: "badge-completed",
  Due: "badge-due",
  "In Review": "badge-review",
  "On Hold": "badge-hold"
};

const priorityMap = {
  High: { count: 3, color: "var(--prio-high)" },
  Medium: { count: 2, color: "var(--prio-medium)" },
  Low: { count: 1, color: "var(--prio-low)" }
};

const taskList = document.querySelector("#task-list");
const searchInput = document.querySelector("#search");
const appShell = document.querySelector("#app-shell");
const sidebarToggle = document.querySelector("#sidebar-toggle");
const sidebarItems = Array.from(document.querySelectorAll(".sidebar-item"));
const sidebarVariantImages = Array.from(document.querySelectorAll("[data-compact-src][data-expanded-src]"));

const popup = document.querySelector("#task-popup");
const openTaskPopupBtn = document.querySelector("#open-task-popup");
const popupForm = document.querySelector("#task-popup-form");
const popupTitleInput = document.querySelector("#task-popup-title");
const popupDescriptionInput = document.querySelector("#task-popup-description");
const popupDateInput = document.querySelector("#task-popup-date");
const popupCommentInput = document.querySelector("#popup-comment-input");
const popupSubtaskTitleInput = document.querySelector("#popup-subtask-title");
const popupSubtaskDescInput = document.querySelector("#popup-subtask-desc");
const popupSubtaskAddButton = document.querySelector("#popup-subtask-add");
const popupSubtaskCancelButton = document.querySelector("#popup-subtask-cancel");
const popupSubtaskFocusButton = document.querySelector("#popup-subtask-focus");
const popupSubtaskList = document.querySelector("#popup-subtask-list");
const popupSelects = Array.from(document.querySelectorAll(".popup-select"));
const popupSections = Array.from(document.querySelectorAll(".popup-section"));

const popupState = {
  subtasks: []
};

let lastFocusedElement = null;
const SIDEBAR_STATE_KEY = "task_dashboard_sidebar_expanded";

function syncSidebarIconVariant(isExpanded) {
  sidebarVariantImages.forEach((img) => {
    const nextSource = isExpanded ? img.dataset.expandedSrc : img.dataset.compactSrc;
    if (nextSource && img.getAttribute("src") !== nextSource) {
      img.setAttribute("src", nextSource);
    }
  });
}

function setSidebarExpanded(isExpanded) {
  if (!appShell || !sidebarToggle) {
    return;
  }

  syncSidebarIconVariant(isExpanded);
  appShell.classList.toggle("is-sidebar-expanded", isExpanded);
  sidebarToggle.setAttribute("aria-expanded", isExpanded ? "true" : "false");
  sidebarToggle.setAttribute("aria-label", isExpanded ? "Collapse sidebar" : "Expand sidebar");
}

function saveSidebarState(isExpanded) {
  try {
    window.localStorage.setItem(SIDEBAR_STATE_KEY, isExpanded ? "1" : "0");
  } catch (_error) {
    // Ignore storage failures (private mode, blocked storage, etc).
  }
}

function restoreSidebarState() {
  if (!appShell || !sidebarToggle) {
    return;
  }

  let shouldExpand = false;

  try {
    shouldExpand = window.localStorage.getItem(SIDEBAR_STATE_KEY) === "1";
  } catch (_error) {
    shouldExpand = false;
  }

  setSidebarExpanded(shouldExpand);
}

function setActiveSidebarItem(nextItem) {
  if (!nextItem) {
    return;
  }

  sidebarItems.forEach((item) => {
    const isActive = item === nextItem;
    item.classList.toggle("is-active", isActive);
    if (isActive) {
      item.setAttribute("aria-current", "page");
    } else {
      item.removeAttribute("aria-current");
    }
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function buildPriority(priority) {
  const meta = priorityMap[priority] || priorityMap.Low;
  const bars = Array.from({ length: meta.count }, () => `<i style="background:${meta.color}"></i>`).join("");

  return `
    <span class="priority">
      <span class="priority-bars" aria-hidden="true">${bars}</span>
      <span>${escapeHtml(priority)}</span>
    </span>
  `;
}

function rowTemplate(item, index) {
  const status = escapeHtml(item.status);
  const statusDot = status.toLowerCase().replace(/\s+/g, "-");
  const actionId = `task-${index}`;
  const hasSubtask = Boolean(item.subtask);

  return `
    <article class="task-item" id="${actionId}">
      <div class="task-row" role="row">
        <div class="task-cell task-title" data-label="Task">${escapeHtml(item.task)}</div>
        <div class="task-cell" data-label="Finished by">${escapeHtml(item.due)}</div>
        <div class="task-cell" data-label="Status">
          <span class="status-badge ${statusClass[item.status] || "badge-review"}"><span class="dot dot-${statusDot}"></span>${status}</span>
        </div>
        <div class="task-cell" data-label="Department"><span class="dept-tag">${escapeHtml(item.department)}</span></div>
        <div class="task-cell" data-label="Priority">${buildPriority(item.priority)}</div>
        <div class="task-cell task-action" data-label="Action"><a class="details-link" href="#">View Details</a></div>
      </div>
      ${
        hasSubtask
          ? `<button class="subtask-toggle" data-target="${actionId}" type="button">Show Subtask</button>
             <div class="subtask-content">${escapeHtml(item.subtask)}</div>`
          : ""
      }
    </article>
  `;
}

function getSearchQuery() {
  return searchInput ? searchInput.value.trim().toLowerCase() : "";
}

function getFilteredTasks() {
  const query = getSearchQuery();

  if (!query) {
    return tasks;
  }

  return tasks.filter((task) => {
    const haystack = `${task.task} ${task.department} ${task.status} ${task.priority}`.toLowerCase();
    return haystack.includes(query);
  });
}

function renderRows(filteredTasks) {
  if (!taskList) {
    return;
  }

  if (!filteredTasks.length) {
    taskList.innerHTML = `<article class="task-item"><div class="task-cell" style="padding:16px;text-align:left">No tasks found.</div></article>`;
    return;
  }

  taskList.innerHTML = filteredTasks.map(rowTemplate).join("");
}

function refreshTaskList() {
  renderRows(getFilteredTasks());
}

function getTodayDate() {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const yyyy = now.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
}

function closeSelect(select) {
  const trigger = select.querySelector(".popup-select__trigger");
  select.classList.remove("is-open");
  if (trigger) {
    trigger.setAttribute("aria-expanded", "false");
  }
}

function closeAllSelects(exceptSelect = null) {
  popupSelects.forEach((select) => {
    if (exceptSelect && select === exceptSelect) {
      return;
    }
    closeSelect(select);
  });
}

function getSelectValue(name) {
  const select = popup ? popup.querySelector(`.popup-select[data-select="${name}"]`) : null;
  return select ? (select.dataset.value || "").trim() : "";
}

function renderDraftSubtasks() {
  if (!popupSubtaskList) {
    return;
  }

  popupSubtaskList.innerHTML = popupState.subtasks
    .map((subtask, index) => {
      const text = subtask.description ? `${subtask.title} - ${subtask.description}` : subtask.title;
      return `
        <li>
          <p>${escapeHtml(text)}</p>
          <button class="popup-subtask-remove" type="button" data-index="${index}">Remove</button>
        </li>
      `;
    })
    .join("");
}

function clearSubtaskEditor() {
  if (popupSubtaskTitleInput) {
    popupSubtaskTitleInput.value = "";
  }
  if (popupSubtaskDescInput) {
    popupSubtaskDescInput.value = "";
  }
}

function syncSubtaskAddState() {
  if (!popupSubtaskAddButton || !popupSubtaskTitleInput) {
    return;
  }

  const enabled = popupSubtaskTitleInput.value.trim().length > 0;
  popupSubtaskAddButton.disabled = !enabled;
  popupSubtaskAddButton.classList.toggle("is-muted", !enabled);
}

function expandPopupSections() {
  popupSections.forEach((section) => {
    const toggle = section.querySelector("[data-section-toggle]");
    section.classList.remove("is-collapsed");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "true");
    }
  });
}

function resetPopupSelects() {
  popupSelects.forEach((select) => {
    const trigger = select.querySelector(".popup-select__trigger");
    const menuButtons = select.querySelectorAll(".popup-select__menu button");

    select.dataset.value = "";
    menuButtons.forEach((button) => button.classList.remove("is-selected"));
    closeSelect(select);

    if (trigger) {
      trigger.textContent = trigger.dataset.placeholder || trigger.textContent;
    }
  });
}

function resetPopup() {
  if (popupForm) {
    popupForm.reset();
  }

  popupState.subtasks = [];
  clearSubtaskEditor();
  renderDraftSubtasks();
  syncSubtaskAddState();
  resetPopupSelects();
  expandPopupSections();
}

function openPopup() {
  if (!popup) {
    return;
  }

  lastFocusedElement = document.activeElement;
  popup.classList.add("is-open");
  popup.setAttribute("aria-hidden", "false");
  document.body.classList.add("popup-open");

  if (popupTitleInput) {
    setTimeout(() => popupTitleInput.focus(), 0);
  }
}

function closePopup() {
  if (!popup) {
    return;
  }

  popup.classList.remove("is-open");
  popup.setAttribute("aria-hidden", "true");
  document.body.classList.remove("popup-open");
  closeAllSelects();
  resetPopup();

  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

if (searchInput) {
  searchInput.addEventListener("input", refreshTaskList);
}

if (openTaskPopupBtn) {
  openTaskPopupBtn.addEventListener("click", openPopup);
}

if (sidebarToggle) {
  sidebarToggle.addEventListener("click", () => {
    const isExpanded = appShell ? appShell.classList.contains("is-sidebar-expanded") : false;
    const willExpand = !isExpanded;
    setSidebarExpanded(willExpand);
    saveSidebarState(willExpand);
  });
}

if (sidebarItems.length) {
  sidebarItems.forEach((item) => {
    item.addEventListener("click", () => {
      setActiveSidebarItem(item);

      if (item.dataset.sidebarItem === "create") {
        openPopup();
      }
    });
  });
}

if (popup) {
  popupSelects.forEach((select) => {
    const trigger = select.querySelector(".popup-select__trigger");
    if (trigger && !trigger.dataset.placeholder) {
      trigger.dataset.placeholder = trigger.textContent.trim();
    }
  });

  popup.addEventListener("click", (event) => {
    const closeControl = event.target.closest("[data-popup-close]");
    if (closeControl) {
      closePopup();
      return;
    }

    const sectionToggle = event.target.closest("[data-section-toggle]");
    if (sectionToggle) {
      const sectionId = sectionToggle.getAttribute("data-section-toggle");
      const section = sectionId ? document.getElementById(sectionId) : null;
      if (section) {
        section.classList.toggle("is-collapsed");
        sectionToggle.setAttribute("aria-expanded", section.classList.contains("is-collapsed") ? "false" : "true");
      }
      return;
    }

    const removeSubtaskButton = event.target.closest(".popup-subtask-remove");
    if (removeSubtaskButton) {
      const index = Number(removeSubtaskButton.dataset.index);
      if (!Number.isNaN(index)) {
        popupState.subtasks.splice(index, 1);
        renderDraftSubtasks();
      }
      return;
    }

    const selectOption = event.target.closest(".popup-select__menu button");
    if (selectOption) {
      const select = selectOption.closest(".popup-select");
      const trigger = select ? select.querySelector(".popup-select__trigger") : null;
      const value = selectOption.dataset.value || selectOption.textContent.trim();

      if (select && trigger) {
        select.dataset.value = value;
        trigger.textContent = value;
        select.querySelectorAll(".popup-select__menu button").forEach((button) => {
          button.classList.toggle("is-selected", button === selectOption);
        });
        closeSelect(select);
      }
      return;
    }

    const selectTrigger = event.target.closest(".popup-select__trigger");
    if (selectTrigger) {
      const select = selectTrigger.closest(".popup-select");
      if (select) {
        const shouldOpen = !select.classList.contains("is-open");
        closeAllSelects(select);
        if (shouldOpen) {
          select.classList.add("is-open");
          selectTrigger.setAttribute("aria-expanded", "true");
        } else {
          selectTrigger.setAttribute("aria-expanded", "false");
        }
      }
      return;
    }

    if (!event.target.closest(".popup-select")) {
      closeAllSelects();
    }
  });
}

if (popupSubtaskTitleInput) {
  popupSubtaskTitleInput.addEventListener("input", syncSubtaskAddState);
}

if (popupSubtaskDescInput) {
  popupSubtaskDescInput.addEventListener("input", syncSubtaskAddState);
}

if (popupSubtaskCancelButton) {
  popupSubtaskCancelButton.addEventListener("click", () => {
    clearSubtaskEditor();
    syncSubtaskAddState();
  });
}

if (popupSubtaskFocusButton) {
  popupSubtaskFocusButton.addEventListener("click", () => {
    if (popupSubtaskTitleInput) {
      popupSubtaskTitleInput.focus();
    }
  });
}

if (popupSubtaskAddButton) {
  popupSubtaskAddButton.addEventListener("click", () => {
    if (!popupSubtaskTitleInput) {
      return;
    }

    const title = popupSubtaskTitleInput.value.trim();
    const description = popupSubtaskDescInput ? popupSubtaskDescInput.value.trim() : "";
    if (!title) {
      return;
    }

    popupState.subtasks.push({ title, description });
    renderDraftSubtasks();
    clearSubtaskEditor();
    syncSubtaskAddState();
  });
}

if (popupForm) {
  popupForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!popupTitleInput) {
      return;
    }

    const title = popupTitleInput.value.trim();
    const description = popupDescriptionInput ? popupDescriptionInput.value.trim() : "";
    const due = popupDateInput ? popupDateInput.value.trim() : "";
    const department = getSelectValue("department") || "Design";
    const priority = getSelectValue("priority") || "Medium";
    const status = getSelectValue("status") || "Ongoing";
    const assignee = getSelectValue("assignee");
    const comment = popupCommentInput ? popupCommentInput.value.trim() : "";

    if (!title) {
      popupTitleInput.focus();
      return;
    }

    const taskName = description ? `${title}: ${description}` : title;
    const taskDetails = [];

    if (assignee) {
      taskDetails.push(`Assign to ${assignee}`);
    }
    if (comment) {
      taskDetails.push(`Comment: ${comment}`);
    }
    popupState.subtasks.forEach((subtask) => {
      taskDetails.push(subtask.description ? `${subtask.title} - ${subtask.description}` : subtask.title);
    });

    tasks.unshift({
      task: taskName,
      due: due || getTodayDate(),
      status,
      department,
      priority,
      subtask: taskDetails.length ? taskDetails.join(" | ") : undefined
    });

    refreshTaskList();
    closePopup();
  });
}

document.addEventListener("click", (event) => {
  const button = event.target.closest(".subtask-toggle");
  if (!button) {
    return;
  }

  const item = document.getElementById(button.dataset.target);
  if (!item) {
    return;
  }

  item.classList.toggle("expanded");
  button.textContent = item.classList.contains("expanded") ? "Hide Subtask" : "Show Subtask";
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && popup && popup.classList.contains("is-open")) {
    closePopup();
  }
});

window.addEventListener("resize", restoreSidebarState);

restoreSidebarState();
resetPopup();
refreshTaskList();
