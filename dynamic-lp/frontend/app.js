// Squired dynamic LP — loads section fragments in the order the backend ranks them.
const TABS = ["sm", "ecom", "brand", "cases"];
const DEFAULT_ORDER = ["ecom", "sm", "cases", "brand"];
const WHATSAPP = "919830000000"; // TODO: real number before launch
const STORE = "squired_clicks";

const store = {
  get() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } },
  bump(tab) { try { const c = this.get(); c[tab] = (c[tab] || 0) + 1; localStorage.setItem(STORE, JSON.stringify(c)); } catch {} },
};

async function getOrder() {
  const params = new URLSearchParams(location.search);
  const c = store.get();
  params.set("clicks", TABS.map(t => c[t] || 0).join(","));
  if (document.referrer) params.set("ref", new URL(document.referrer).hostname);
  try {
    const r = await fetch(`/api/rank?${params}`);
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } catch {
    return { lead: DEFAULT_ORDER[0], order: DEFAULT_ORDER, scores: null }; // static fallback
  }
}

async function loadFragment(tab) {
  const r = await fetch(`sections/${tab}.html`);
  if (!r.ok) return `<section class="panel" data-tab="${tab}"><p class="lede">Section coming soon.</p></section>`;
  return r.text();
}

function track(tab) {
  store.bump(tab);
  fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tab }) }).catch(() => {});
}

function setActive(tab) {
  document.querySelectorAll(".tabs a").forEach(a => {
    if (a.dataset.tab === tab) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

function wireNav(order) {
  const nav = document.querySelector(".tabs");
  const links = Object.fromEntries([...nav.children].map(a => [a.dataset.tab, a]));
  ["home", ...order, "contact"].forEach(t => links[t] && nav.appendChild(links[t])); // nav mirrors page order
  nav.addEventListener("click", e => { const t = e.target.closest("a")?.dataset.tab; if (TABS.includes(t)) track(t); });

  const seen = new Set();
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const t = en.target.dataset.tab;
      setActive(t);
      if (TABS.includes(t) && !seen.has(t)) { seen.add(t); store.bump(t); }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("[data-tab].panel, .hero").forEach(s => io.observe(s));
}

function wireForm() {
  const form = document.querySelector(".lead-form");
  if (!form) return;
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const note = form.querySelector(".form-note");
    fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) }).catch(() => {});
    const msg = `Hi Squired, I'd like a Margin Teardown.\nName: ${d.name}\nBrand: ${d.brand}\nPhone: ${d.phone}\nMonthly GMV: ${d.gmv}\n${d.message || ""}`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    if (note) note.textContent = "Opening WhatsApp. We reply within one working day.";
  });
}

(async function init() {
  const rank = await getOrder();
  const order = [...rank.order, "contact"];
  const html = await Promise.all(order.map(loadFragment));
  const panels = document.getElementById("panels");
  panels.innerHTML = html.join("\n");
  order.forEach(t => { const s = panels.querySelector(`.panel[data-tab="${t}"]`); if (s) s.id = t; });

  if (new URLSearchParams(location.search).has("debug") && rank.scores) {
    const p = document.getElementById("picked");
    p.hidden = false;
    p.textContent = "NumPy rank: " + Object.entries(rank.scores).map(([k, v]) => `${k} ${(v * 100).toFixed(0)}%`).join(" · ");
  }
  wireNav(rank.order);
  wireForm();
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
})();
