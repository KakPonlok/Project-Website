const form = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const togglePass = document.getElementById("togglePass");
const submitBtn = document.getElementById("submitBtn");
const rememberBox = document.getElementById("remember");
const toast = document.getElementById("toast");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Restore remembered email
try {
  const saved = localStorage.getItem("pstore24_email");
  if (saved) {
    emailInput.value = saved;
    rememberBox.checked = true;
  }
} catch (_) {}

// Show / hide password
togglePass.addEventListener("click", () => {
  const showing = passwordInput.type === "text";
  passwordInput.type = showing ? "password" : "text";
  togglePass.classList.toggle("showing", !showing);
  togglePass.dataset.i18nAria = showing ? "showPassword" : "hidePassword";
  togglePass.setAttribute("aria-label", i18n.t(togglePass.dataset.i18nAria));
  passwordInput.focus();
});

// Errors are stored as translation keys so they re-translate when the language changes
function setError(input, key) {
  const field = input.closest(".field");
  const error = field.querySelector(".error");
  field.classList.toggle("invalid", Boolean(key));
  if (key) error.dataset.i18n = key;
  else delete error.dataset.i18n;
  error.textContent = key ? i18n.t(key) : "";
}

function validateEmail() {
  const value = emailInput.value.trim();
  if (!value) return setError(emailInput, "errEmailEmpty"), false;
  if (!EMAIL_PATTERN.test(value)) return setError(emailInput, "errEmailInvalid"), false;
  setError(emailInput, "");
  return true;
}

function validatePassword() {
  const value = passwordInput.value;
  if (!value) return setError(passwordInput, "errPasswordEmpty"), false;
  if (value.length < 6) return setError(passwordInput, "errPasswordShort"), false;
  setError(passwordInput, "");
  return true;
}

// Clear errors as the user fixes them
emailInput.addEventListener("input", () => {
  if (emailInput.closest(".field").classList.contains("invalid")) validateEmail();
});
passwordInput.addEventListener("input", () => {
  if (passwordInput.closest(".field").classList.contains("invalid")) validatePassword();
});
emailInput.addEventListener("blur", () => emailInput.value && validateEmail());

let toastTimer;
function showToast(message, type = "") {
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const emailOk = validateEmail();
  const passwordOk = validatePassword();
  if (!emailOk || !passwordOk) {
    form.classList.remove("shake");
    void form.offsetWidth; // restart animation
    form.classList.add("shake");
    (emailOk ? passwordInput : emailInput).focus();
    return;
  }

  submitBtn.disabled = true;
  submitBtn.classList.add("loading");

  // TODO: replace with a real API call, e.g. fetch("/api/login", { method: "POST", ... })
  await new Promise((resolve) => setTimeout(resolve, 1500));

  try {
    if (rememberBox.checked) localStorage.setItem("pstore24_email", emailInput.value.trim());
    else localStorage.removeItem("pstore24_email");
  } catch (_) {}

  submitBtn.disabled = false;
  submitBtn.classList.remove("loading");
  showToast(i18n.t("toastSuccess"), "success");
});

document.querySelectorAll(".btn-social").forEach((btn) => {
  btn.addEventListener("click", () => showToast(i18n.t("toastSocial", { provider: btn.dataset.provider })));
});

document.getElementById("forgotLink").addEventListener("click", (e) => {
  e.preventDefault();
  if (validateEmail()) {
    showToast(i18n.t("toastResetSent", { email: emailInput.value.trim() }), "success");
  } else {
    emailInput.focus();
    showToast(i18n.t("toastResetNeedEmail"), "error");
  }
});
