if (localStorage.getItem("token")) window.location.href = "dashboard.html";
const API_URL = ["127.0.0.1", "localhost"].includes(window.location.hostname)
  ? "http://127.0.0.1:8000"
  : "https://kobolog-api.onrender.com";

const form = document.getElementById("auth-form");
const message = document.getElementById("message");
const subtitle = document.getElementById("subtitle");
const submitBtn = document.getElementById("submit-btn");
const toggleBtn = document.getElementById("toggle-btn");
const toggleText = document.getElementById("toggle-text");

let mode = "login";

function showMessage(text, isError = true) {
  message.textContent = text;
  message.className = "text-center text-sm mt-4 " + (isError ? "text-red-400" : "text-emerald-400");
}

toggleBtn.addEventListener("click", () => {
  mode = mode === "login" ? "register" : "login";
  const isLogin = mode === "login";
  subtitle.textContent = isLogin ? "Log in to continue" : "Create your account";
  submitBtn.textContent = isLogin ? "Log in" : "Register";
  toggleText.textContent = isLogin ? "No account yet?" : "Already have an account?";
  toggleBtn.textContent = isLogin ? "Register" : "Log in";
  showMessage("");
});

async function login(email, password) {
  const body = new URLSearchParams({ username: email, password });
  const res = await fetch(`${API_URL}/auth/login`, { method: "POST", body });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || "Login failed");
  localStorage.setItem("token", data.access_token);
  showMessage("Logged in! Token saved.", false);
  window.location.href = "dashboard.html";
}

async function register(email, password) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) {
    const detail = Array.isArray(data.detail) ? data.detail[0].msg : data.detail;
    throw new Error(detail || "Registration failed");
  }
  await login(email, password);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  try {
    if (mode === "login") await login(email, password);
    else await register(email, password);
  } catch (err) {
    showMessage(err.message);
  }
});