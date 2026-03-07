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
  "In Review": "badge-review"
};

const priorityMap = {
  High: { count: 3, color: "var(--prio-high)" },
  Medium: { count: 2, color: "var(--prio-medium)" },
  Low: { count: 1, color: "var(--prio-low)" }
};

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
  const statusDot = status.toLowerCase().replace(" ", "-");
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

function renderRows(filteredTasks) {
  const list = document.querySelector("#task-list");

  if (!filteredTasks.length) {
    list.innerHTML = `<article class="task-item"><div class="task-cell" style="padding:16px;text-align:left">No tasks found.</div></article>`;
    return;
  }

  list.innerHTML = filteredTasks.map(rowTemplate).join("");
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

const searchInput = document.querySelector("#search");
if (searchInput) {
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();
    const filtered = tasks.filter((task) => {
      const haystack = `${task.task} ${task.department} ${task.status} ${task.priority}`.toLowerCase();
      return haystack.includes(query);
    });
    renderRows(filtered);
  });
}

renderRows(tasks);
