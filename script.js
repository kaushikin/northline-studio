const nav = document.getElementById("nav");
const menuBtn = document.getElementById("menuBtn");
const mobileNav = document.getElementById("mobileNav");

window.addEventListener("scroll", () => {
  nav?.classList.toggle("scrolled", window.scrollY > 12);
});

function setMenu(open, returnFocus = false) {
  if (!mobileNav || !menuBtn) return;
  mobileNav.classList.toggle("open", open);
  menuBtn.innerHTML = open ? '<span aria-hidden="true">×</span>' : '<span aria-hidden="true">☰</span>';
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menuBtn.setAttribute("aria-expanded", String(open));
  if (open) mobileNav.querySelector("a")?.focus();
  if (returnFocus) menuBtn.focus();
}
menuBtn?.addEventListener("click", () => setMenu(!mobileNav.classList.contains("open")));
mobileNav?.querySelectorAll("a").forEach(el => el.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", event => {
  if (!mobileNav?.classList.contains("open")) return;
  if (event.key === "Escape") { event.preventDefault(); setMenu(false, true); }
  if (event.key === "Tab") {
    const controls = [menuBtn, ...mobileNav.querySelectorAll("a[href]")];
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});
window.addEventListener("resize", () => {
  if (menuBtn && getComputedStyle(menuBtn).display === "none") setMenu(false);
});

const form = document.getElementById("quoteForm");
form?.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const need = document.getElementById("need").value;
  const location = document.getElementById("location")?.value || "";
  const language = document.getElementById("language")?.value || "";
  const msg = document.getElementById("msg").value.trim();
  const text = [
    "Hi Northline, I want a quote.",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Need: ${need}`,
    location ? `Location: ${location}` : "",
    language ? `Language: ${language}` : "",
    msg ? `Brief: ${msg}` : "",
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me/919483874076?text=${encodeURIComponent(text)}`, "_blank", "noopener");
});

const coverForm = document.getElementById("coverQuote");
coverForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const type = document.getElementById("coverType")?.value || "";
  const city = document.getElementById("coverCity")?.value.trim() || "";
  const age = document.getElementById("coverAge")?.value.trim() || "";
  const phone = document.getElementById("coverPhone")?.value.trim() || "";
  const text = [
    "Hi Northline Cover, I want an insurance quote.",
    `Type: ${type}`,
    city ? `City: ${city}` : "",
    age ? `Age: ${age}` : "",
    `WhatsApp: ${phone}`,
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me/919483874076?text=${encodeURIComponent(text)}`, "_blank", "noopener");
});
