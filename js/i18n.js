// Khmer / English translations for the login page.
// Mark text in HTML with data-i18n="key" (text), data-i18n-html="key" (allows <br>),
// data-i18n-placeholder="key" or data-i18n-aria="key". Use i18n.t("key") in JS.
const TRANSLATIONS = {
  en: {
    pageTitle: "Sign In — PStore24",
    heroTitle: "Style that arrives<br />at your door.",
    heroText: "Thousands of curated products, free returns, and delivery in 2 days.",
    newArrival: "New arrival",
    productName: "Everyday Tote Bag",
    statShoppers: "Happy shoppers",
    statRating: "Average rating",
    statDays: "2 days",
    statDelivery: "Fast delivery",
    welcome: "Welcome back 👋",
    subtitle: "Sign in to continue shopping and track your orders.",
    divider: "or sign in with email",
    emailLabel: "Email address",
    passwordLabel: "Password",
    forgot: "Forgot password?",
    passwordPlaceholder: "Enter your password",
    remember: "Keep me signed in",
    signIn: "Sign in",
    noAccount: "New to PStore24?",
    createAccount: "Create an account",
    showPassword: "Show password",
    hidePassword: "Hide password",
    language: "Language",
    switchLanguage: "Switch to ខ្មែរ",
    errEmailEmpty: "Please enter your email address.",
    errEmailInvalid: "That email doesn't look right.",
    errPasswordEmpty: "Please enter your password.",
    errPasswordShort: "Password must be at least 6 characters.",
    toastSuccess: "Signed in successfully! Redirecting…",
    toastSocial: "{provider} sign-in coming soon",
    toastResetSent: "Reset link sent to {email}",
    toastResetNeedEmail: "Enter your email first to reset your password",
  },
  km: {
    pageTitle: "ចូលគណនី — PStore24",
    heroTitle: "ម៉ូដទាន់សម័យ<br />ដឹកដល់មាត់ទ្វារ។",
    heroText: "ផលិតផលរាប់ពាន់មុខដែលបានជ្រើសរើស ប្ដូរត្រឡប់វិញដោយឥតគិតថ្លៃ និងដឹកជញ្ជូនក្នុងរយៈពេល ២ ថ្ងៃ។",
    newArrival: "ទំនិញថ្មី",
    productName: "កាបូបយួរប្រចាំថ្ងៃ",
    statShoppers: "អតិថិជនពេញចិត្ត",
    statRating: "ការវាយតម្លៃជាមធ្យម",
    statDays: "២ ថ្ងៃ",
    statDelivery: "ដឹកជញ្ជូនរហ័ស",
    welcome: "សូមស្វាគមន៍ 👋",
    subtitle: "ចូលគណនីដើម្បីបន្តទិញទំនិញ និងតាមដានការបញ្ជាទិញរបស់អ្នក។",
    divider: "ឬចូលដោយប្រើអ៊ីមែល",
    emailLabel: "អាសយដ្ឋានអ៊ីមែល",
    passwordLabel: "ពាក្យសម្ងាត់",
    forgot: "ភ្លេចពាក្យសម្ងាត់?",
    passwordPlaceholder: "បញ្ចូលពាក្យសម្ងាត់របស់អ្នក",
    remember: "រក្សាការចូលគណនី",
    signIn: "ចូលគណនី",
    noAccount: "មិនទាន់មានគណនី?",
    createAccount: "បង្កើតគណនី",
    showPassword: "បង្ហាញពាក្យសម្ងាត់",
    hidePassword: "លាក់ពាក្យសម្ងាត់",
    language: "ភាសា",
    switchLanguage: "ប្ដូរទៅ English",
    errEmailEmpty: "សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលរបស់អ្នក។",
    errEmailInvalid: "អ៊ីមែលនេះហាក់ដូចជាមិនត្រឹមត្រូវទេ។",
    errPasswordEmpty: "សូមបញ្ចូលពាក្យសម្ងាត់របស់អ្នក។",
    errPasswordShort: "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងហោចណាស់ ៦ តួអក្សរ។",
    toastSuccess: "ចូលគណនីបានជោគជ័យ! កំពុងបញ្ជូនបន្ត…",
    toastSocial: "ការចូលតាម {provider} នឹងមកដល់ឆាប់ៗនេះ",
    toastResetSent: "តំណកំណត់ពាក្យសម្ងាត់ឡើងវិញត្រូវបានផ្ញើទៅ {email}",
    toastResetNeedEmail: "សូមបញ្ចូលអ៊ីមែលរបស់អ្នកជាមុនសិន ដើម្បីកំណត់ពាក្យសម្ងាត់ឡើងវិញ",
  },
};

const i18n = (() => {
  const STORAGE_KEY = "pstore24_lang";
  const listeners = [];
  let lang = "en";

  // A ?lang=km or ?lang=en link wins over the saved choice
  const fromUrl = new URLSearchParams(location.search).get("lang");
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && TRANSLATIONS[saved]) lang = saved;
  } catch (_) {}
  if (fromUrl && TRANSLATIONS[fromUrl]) lang = fromUrl;

  function t(key, vars = {}) {
    const text = TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key] ?? key;
    return text.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
  }

  function apply() {
    document.documentElement.lang = lang;
    document.title = t("pageTitle");
    document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    document.querySelectorAll("[data-i18n-html]").forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => (el.placeholder = t(el.dataset.i18nPlaceholder)));
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));

    document.getElementById("langFlip")?.setAttribute("data-active", lang);

    listeners.forEach((fn) => fn(lang));
  }

  function setLang(next) {
    if (!TRANSLATIONS[next] || next === lang) return;
    lang = next;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}
    apply();
  }

  // Flag coin: each click flips to the other language
  document.getElementById("langFlip")?.addEventListener("click", () => {
    setLang(lang === "en" ? "km" : "en");
  });

  apply();

  return {
    t,
    setLang,
    get lang() {
      return lang;
    },
    onChange: (fn) => listeners.push(fn),
  };
})();
