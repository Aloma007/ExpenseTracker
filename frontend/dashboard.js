const API_URL = ["127.0.0.1", "localhost"].includes(window.location.hostname)
  ? "http://127.0.0.1:8000"
  : "https://kobolog-api.onrender.com";
const token = localStorage.getItem("token");

if (!token) window.location.href = "index.html";

const $ = (id) => document.getElementById(id);
const money = (n) => "₦" + Number(n).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
let editingId = null;

function logout() {
  localStorage.removeItem("token");
  window.location.href = "index.html";
}

async function api(path, options = {}) {
  const res = await fetch(API_URL + path, {
    ...options,
    headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) {
    logout();
    throw new Error("Session expired");
  }
  return res;
}

let chart = null;
const CHART_COLORS = ["#10b981", "#38bdf8", "#f59e0b", "#a78bfa", "#f43f5e", "#14b8a6", "#fb923c", "#e879f9"];

function renderChart(byCategory) {
  const names = Object.keys(byCategory);
  $("chart-box").classList.toggle("hidden", names.length === 0);
  $("chart-empty").classList.toggle("hidden", names.length > 0);

  if (typeof Chart === "undefined") return;
  if (chart) {
    chart.destroy();
    chart = null;
  }
  if (names.length === 0) return;

  chart = new Chart($("category-chart"), {
    type: "doughnut",
    data: {
      labels: names,
      datasets: [
        {
          data: names.map((name) => byCategory[name]),
          backgroundColor: names.map((_, i) => CHART_COLORS[i % CHART_COLORS.length]),
          borderColor: "#1e293b",
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "bottom", labels: { color: "#cbd5e1" } },
        tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${money(ctx.parsed)}` } },
      },
    },
  });
}

async function loadSummary() {
  const res = await api("/expenses/summary");
  const data = await res.json();

  $("total").textContent = money(data.total);
  renderChart(data.by_category);
  
  const box = $("categories");
  box.replaceChildren();
  const names = Object.keys(data.by_category);
  if (names.length === 0) {
    box.textContent = "Nothing yet";
    box.className = "text-slate-500 text-sm";
  } else {
    box.className = "flex flex-wrap gap-2";
    names.forEach((name) => {
      const chip = document.createElement("span");
      chip.className = "px-3 py-1 rounded-full bg-slate-700 text-sm";
      chip.textContent = `${name}: ${money(data.by_category[name])}`;
      box.appendChild(chip);
    });
  }

  // fill the filter dropdown and the category suggestions
  const selected = $("filter").value;
  $("filter").replaceChildren(new Option("All categories", ""));
  $("category-options").replaceChildren();
  names.forEach((name) => {
    $("filter").appendChild(new Option(name, name));
    $("category-options").appendChild(new Option(name));
  });
  $("filter").value = names.includes(selected) ? selected : "";
}

async function loadExpenses() {
  const category = $("filter").value;
  const query = category ? `?category=${encodeURIComponent(category)}` : "";
  const res = await api("/expenses/" + query);
  const expenses = await res.json();

  const list = $("expense-list");
  list.replaceChildren();
  $("empty").classList.toggle("hidden", expenses.length > 0);

  expenses.forEach((e) => {
    const li = document.createElement("li");
    li.className = "flex items-center justify-between py-3 gap-3";

    const left = document.createElement("div");
    const title = document.createElement("p");
    title.className = "font-medium";
    title.textContent = e.description;
    const meta = document.createElement("p");
    meta.className = "text-xs text-slate-400";
    meta.textContent = `${e.category} • ${e.date}`;
    left.append(title, meta);

    const right = document.createElement("div");
    right.className = "flex items-center gap-3";
    const amount = document.createElement("span");
    amount.className = "font-semibold text-emerald-400";
    amount.textContent = money(e.amount);
    const del = document.createElement("button");
    del.className = "text-red-400 hover:text-red-300 text-sm";
    del.textContent = "Delete";
    del.addEventListener("click", () => deleteExpense(e.id));
    const edit = document.createElement("button");
    edit.className = "text-sky-400 hover:text-sky-300 text-sm";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => startEdit(e));
    right.append(amount, edit, del);

    li.append(left, right);
    list.appendChild(li);
  });
}

async function refresh() {
  await Promise.all([loadSummary(), loadExpenses()]);
}

async function deleteExpense(id) {
  if (!confirm("Delete this expense?")) return;
  await api(`/expenses/${id}`, { method: "DELETE" });
  if (editingId === id) stopEdit();
  refresh();
}

$("expense-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const msg = $("form-message");
  const isEdit = editingId !== null;
  const body = {
    amount: parseFloat($("amount").value),
    description: $("description").value.trim(),
    category: $("category").value.trim(),
    date: $("date").value,
  };
  const res = await api(isEdit ? `/expenses/${editingId}` : "/expenses/", {
    method: isEdit ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.ok) {
    stopEdit();
    msg.textContent = isEdit ? "Changes saved ✓" : "Expense added ✓";
    msg.className = "text-sm mt-3 text-emerald-400";
    refresh();
  } else {
    const data = await res.json();
    msg.textContent = Array.isArray(data.detail) ? data.detail[0].msg : data.detail;
    msg.className = "text-sm mt-3 text-red-400";
  }
});

$("cancel-btn").addEventListener("click", () => {
  stopEdit();
  $("form-message").textContent = "";
});

$("filter").addEventListener("change", loadExpenses);
$("logout-btn").addEventListener("click", logout);

$("date").value = new Date().toLocaleDateString("en-CA");
refresh();

function startEdit(expense) {
  editingId = expense.id;
  $("amount").value = expense.amount;
  $("description").value = expense.description;
  $("category").value = expense.category;
  $("date").value = expense.date;

  $("form-title").textContent = "Edit expense";
  $("submit-btn").textContent = "Save changes";
  $("cancel-btn").classList.remove("hidden");
  $("form-message").textContent = "";
  $("expense-form").scrollIntoView({ behavior: "smooth" });
}

function stopEdit() {
  editingId = null;
  $("expense-form").reset();
  $("date").value = new Date().toLocaleDateString("en-CA");

  $("form-title").textContent = "Add expense";
  $("submit-btn").textContent = "Add";
  $("cancel-btn").classList.add("hidden");
}