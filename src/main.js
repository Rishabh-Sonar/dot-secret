const $ = (id) => document.getElementById(id);
const { decodeDots, encodeText } = window.DotSecretCodec;
const plainInput = $("plainInput");
const encodedOutput = $("encodedOutput");
const dotInput = $("dotInput");
const decodedOutput = $("decodedOutput");

const wordCount = (text) => text.trim() ? text.trim().split(/\s+/).length : 0;
const stats = (text) => `${[...text].length} characters · ${wordCount(text)} words`;

function updateEncode() {
  const code = encodeText(plainInput.value);
  encodedOutput.value = code;
  $("plainStats").textContent = stats(plainInput.value);
  $("encodedStats").textContent = `${code.length} characters`;
}

function updateDecode() {
  $("dotStats").textContent = `${dotInput.value.length} characters`;
  try {
    decodedOutput.value = decodeDots(dotInput.value);
    $("decodedStats").textContent = stats(decodedOutput.value);
    $("decodeError").textContent = "";
    dotInput.classList.remove("invalid");
  } catch (error) {
    decodedOutput.value = "";
    $("decodedStats").textContent = "0 characters · 0 words";
    $("decodeError").textContent = error.message;
    dotInput.classList.add("invalid");
  }
}

let toastTimer;
function toast(message) {
  const element = $("toast");
  element.textContent = message;
  element.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("visible"), 2200);
}

async function copy(value, message) {
  if (!value) {
    toast("There’s nothing to copy yet.");
    return;
  }
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const temporary = document.createElement("textarea");
    temporary.value = value;
    temporary.setAttribute("readonly", "");
    temporary.style.position = "fixed";
    temporary.style.opacity = "0";
    document.body.append(temporary);
    temporary.select();
    document.execCommand("copy");
    temporary.remove();
  }
  toast(message);
}

plainInput.addEventListener("input", updateEncode);
dotInput.addEventListener("input", updateDecode);
$("encodeButton").addEventListener("click", updateEncode);
$("decodeButton").addEventListener("click", updateDecode);
$("clearPlain").addEventListener("click", () => {
  plainInput.value = "";
  updateEncode();
  plainInput.focus();
});
$("clearDots").addEventListener("click", () => {
  dotInput.value = "";
  updateDecode();
  dotInput.focus();
});
$("copyEncoded").addEventListener("click", () => copy(encodedOutput.value, "Dot code copied to clipboard."));
$("copyDecoded").addEventListener("click", () => copy(decodedOutput.value, "Message copied to clipboard."));
$("shareWhatsApp").addEventListener("click", () => {
  if (!encodedOutput.value) {
    toast("Write a message to create a code first.");
    return;
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(encodedOutput.value)}`, "_blank", "noopener,noreferrer");
});

function setMode(mode) {
  const encode = mode === "encode";
  $("encodeTab").classList.toggle("active", encode);
  $("decodeTab").classList.toggle("active", !encode);
  $("encodeTab").setAttribute("aria-selected", String(encode));
  $("decodeTab").setAttribute("aria-selected", String(!encode));
  $("encodePanel").classList.toggle("hidden", !encode);
  $("decodePanel").classList.toggle("hidden", encode);
}

$("encodeTab").addEventListener("click", () => setMode("encode"));
$("decodeTab").addEventListener("click", () => setMode("decode"));
document.querySelectorAll('a[href="#converter"]').forEach((link) => {
  link.addEventListener("click", () => setMode("encode"));
});

const root = document.documentElement;
function applyTheme(theme, persist = true) {
  root.dataset.theme = theme;
  $("themeIcon").textContent = theme === "dark" ? "☼" : "☾";
  $("themeToggle").setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
  if (persist) {
    try { localStorage.setItem("dot-secret-theme", theme); } catch { /* Theme still works for this visit. */ }
  }
}

let savedTheme = "dark";
try { savedTheme = localStorage.getItem("dot-secret-theme") || "dark"; } catch { /* Use the default theme. */ }
applyTheme(savedTheme, false);
$("themeToggle").addEventListener("click", () => applyTheme(root.dataset.theme === "dark" ? "light" : "dark"));

updateEncode();
