// Standalone version: the NumPy ranking from backend/app.py, ported to plain JS (no server needed).
const TABS = ["sm", "ecom", "brand", "cases"];
const W = {
  social: [1, 0, .4, 0], instagram: [1, 0, .3, 0], meta: [.9, .1, .3, 0], reel: [.9, 0, .3, 0],
  amazon: [0, 1, 0, .2], flipkart: [0, 1, 0, .2], ecom: [0, 1, 0, .1], marketplace: [0, 1, 0, .2], roas: [0, .9, 0, .3],
  brand: [.3, 0, 1, 0], affiliate: [0, .1, 1, 0], orm: [.1, 0, 1, 0], review: [.1, .2, .8, .1],
  case: [0, 0, 0, 1], result: [0, .1, 0, .9], proof: [0, .1, 0, .9],
};
const PRIOR = [.20, .45, .15, .20];
const WHATSAPP = "919830000000"; // TODO: real number before launch
const KEY = "squired_clicks";
const clicks = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const bump = t => { try { const c = clicks(); c[t] = (c[t] || 0) + 1; localStorage.setItem(KEY, JSON.stringify(c)); } catch {} };

function rank() {
  const q = new URLSearchParams(location.search);
  let text = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "q"].map(k => q.get(k) || "").join(" ");
  try { if (document.referrer) text += " " + new URL(document.referrer).hostname; } catch {}
  const tokens = text.toLowerCase().match(/[a-z]+/g) || [];
  const c = clicks();
  const logits = TABS.map((t, i) => {
    let intent = 0;
    for (const [k, row] of Object.entries(W)) if (tokens.some(tok => tok.startsWith(k))) intent += row[i];
    return 2.5 * intent + 0.8 * Math.log1p(Math.min(c[t] || 0, 50)) + Math.log(PRIOR[i]);
  });
  const m = Math.max(...logits), e = logits.map(l => Math.exp(l - m)), s = e.reduce((a, b) => a + b, 0);
  return { order: TABS.map((t, i) => [t, e[i] / s]).sort((a, b) => b[1] - a[1]), debug: q.has("debug") };
}

(function init() {
  const { order, debug } = rank();
  const tabs = order.map(o => o[0]);
  const panels = document.getElementById("panels");
  const nav = document.querySelector(".tabs");
  const links = Object.fromEntries([...nav.children].map(a => [a.dataset.tab, a]));
  [...tabs, "contact"].forEach(t => panels.appendChild(document.getElementById(t)));
  ["home", ...tabs, "contact"].forEach(t => nav.appendChild(links[t]));

  if (debug) {
    const el = document.getElementById("picked");
    el.hidden = false;
    el.textContent = "Rank: " + order.map(([t, p]) => `${t} ${(p * 100).toFixed(0)}%`).join(" · ");
  }

  nav.addEventListener("click", e => { const t = e.target.closest("a")?.dataset.tab; if (TABS.includes(t)) bump(t); });
  const seen = new Set();
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const t = en.target.dataset.tab;
    nav.querySelectorAll("a").forEach(a => a.dataset.tab === t ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    if (TABS.includes(t) && !seen.has(t)) { seen.add(t); bump(t); }
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll(".panel, .hero").forEach(s => io.observe(s));

  const form = document.querySelector(".lead-form");
  form?.addEventListener("submit", e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    if (!d.name || !d.phone) { form.querySelector(".form-note").textContent = "Add your name and phone."; return; }
    const msg = `Hi Squired, I'd like a Margin Teardown.\nName: ${d.name}\nBrand: ${d.brand}\nPhone: ${d.phone}\nMonthly GMV: ${d.gmv}\n${d.message || ""}`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    form.querySelector(".form-note").textContent = "Opening WhatsApp. We reply within one working day.";
  });
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
})();
