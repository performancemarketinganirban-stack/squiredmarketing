// Paste the Google Apps Script web app URL here (see README, "Connect the lead form").
const LEAD_ENDPOINT = "";

const $ = s => document.querySelector(s);
const INR = n => "₹" + Math.round(n).toLocaleString("en-IN");
const C = { cost:"#100558", fees:"#534e79", ship:"#9c95d4", ads:"#d8d4fc", left:"#E56315" };

/* A field is a set of squares that move between layouts. cell = [x, y, colour] or null (hidden) */
function makeField(el, n, pitch) {
  const sq = Array.from({ length: n }, (_, i) => {
    const b = document.createElement("b");
    b.style.setProperty("--i", i);
    return el.appendChild(b);
  });
  return cells => sq.forEach((b, i) => {
    const c = cells[i];
    b.style.opacity = c ? 1 : 0;
    if (!c) return;
    b.style.transform = `translate(${c[0] * pitch}%,${c[1] * pitch}%)`;
    b.style.backgroundColor = c[2];
  });
}
const grid = (i, col) => [i % 10, Math.floor(i / 10), col];

/* Service pictures, drawn in the same squares. # navy, + lilac */
const ICONS = {
  store: ".#######.|#########|#+#+#+#+#|#########|.#.....#.|.#.##..#.|.#.##..#.|.#.##..#.|.#######.",
  bag: "...###...|..#...#..|.#######.|.#+++++#.|.#+++++#.|.#+++++#.|.#+++++#.|.#+++++#.|.#######.",
  bars: ".......##|.......##|....++.##|....++.##|....++.##|.++.++.##|.++.++.##|.++.++.##|#########",
  boxes: "...###...|...#+#...|...###...|.........|###.###..|#+#.#+#..|###.###..|.........|#########",
  page: ".######..|.#....#..|.#.++.##.|.#.....#.|.#.+++.#.|.#.....#.|.#.+++.#.|.#.....#.|.#######.",
  chat: ".#######.|#.......#|#.+.+.+.#|#.......#|#########|..##.....|..#......|.........|.........",
  star: "....#....|....#....|...#+#...|####+####|.#+++++#.|..#+++#..|..#+++#..|.##...##.|.#.....#.",
  eye: ".........|..#####..|.#.....#.|#..+++..#|#..+#+..#|#..+++..#|.#.....#.|..#####..|.........",
  stairs: "......###|......#..|......#..|...####..|...#+++..|...#+++..|####+++..|#++++++..|#########"
};
document.querySelectorAll(".ico").forEach(el => {
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = [...ICONS[el.dataset.icon].replaceAll("|", "")].map(c => `<b${c === "#" ? ' class="n1"' : c === "+" ? ' class="n2"' : ""}></b>`).join("");
});

/* Order calculator */
const orderDraw = makeField($("#orderField"), 100, 118);
let segments = [], started = false, step = -1;
function readOrder() {
  const price = +$("#price").value, cost = +$("#cost").value, adsPct = +$("#ads").value;
  const parts = [
    ["Product cost", cost, C.cost], ["Marketplace fees", Math.round(price * .15), C.fees],
    ["Delivery and returns", 120, C.ship], ["Advertising", Math.round(price * adsPct / 100), C.ads]
  ];
  const left = price - parts.reduce((s, p) => s + p[1], 0);
  $("#oPrice").textContent = INR(price); $("#oCost").textContent = INR(cost); $("#oAds").textContent = adsPct + "%";
  let sum = 0, from = 0;
  segments = [...parts, [left < 0 ? "Shortfall" : "Left before overheads", Math.abs(left), C.left]].map(([name, v, col]) => {
    if (name !== "Shortfall") sum += v;
    const to = Math.min(100, Math.round(sum / Math.max(price, price - left) * 100)), s = { name, v, col, from, to };
    from = to; return s;
  });
  $("#legend").innerHTML = segments.map(s => `<div><i style="background:${s.col}"></i><dt>${s.name}</dt><dd>${INR(s.v)}</dd></div>`).join("");
  $("#result").textContent = left >= 0 ? `${INR(left)} left from a ${INR(price)} order, before overheads` : `Each order loses ${INR(-left)}`;
  $("#orderField").setAttribute("aria-label", "100 squares showing how the order splits. " + segments.map(s => `${s.name}: ${s.to - s.from}`).join(", "));
  if (started) orderDraw(orderCells());
  if (step === 0) drawStep(0);
}
const orderCells = () => Array.from({ length: 100 }, (_, i) => grid(i, segments.find(s => i >= s.from && i < s.to)?.col || C.ads));
["price", "cost", "ads"].forEach(id => $("#" + id).addEventListener("input", readOrder));
orderDraw(Array.from({ length: 100 }, (_, i) => grid(i, "#f0f2fa")));
readOrder();
setTimeout(() => { started = true; orderDraw(orderCells()); }, 450);

/* Plan steps */
const stepDraw = makeField($("#stepField"), 100, 118);
function bands(list) { // list of [label, startCol, length, colour, orangeFromCol]
  const cells = [];
  list.forEach(([, x, len, col, hot = 99], r) => { for (let k = 0; k < 2; k++) for (let i = 0; i < len; i++) cells.push([x + i, r * 2 + k, i >= hot ? C.left : col]); });
  while (cells.length < 100) cells.push(null);
  return { cells, labels: list.map((b, r) => [b[0], r * 20 + 10]) };
}
function drawStep(n) {
  step = n;
  let out, cap;
  if (n === 0) {
    let last = -9;
    out = { cells: orderCells(), labels: segments.filter(s => s.to > s.from).map(s => [({ "Delivery and returns": "Delivery, returns", "Left before overheads": "What is left" })[s.name] || s.name, last = Math.max(last + 10, (s.from + s.to) / 2)]) };
    cap = "One order, using your figures above.";
  } else if (n === 1) {
    out = bands([["Brand message", 0, 10, C.cost], ["Listings", 1, 9, C.fees], ["Opening stock", 2, 8, C.ship], ["Social content", 3, 7, C.fees], ["Advertising", 5, 5, C.left]]);
    cap = "Time runs left to right.";
  } else {
    out = bands([["Product A", 0, 10, C.cost, 5], ["Product B", 0, 7, C.cost, 5], ["Product C", 0, 5, C.cost], ["Product D", 0, 2, C.cost], ["Product E", 0, 1, C.cost]]);
    cap = "Illustration. Orange is budget moved to A and B.";
  }
  stepDraw(out.cells);
  $("#stepLabels").innerHTML = out.labels.map(([t, y]) => `<span style="top:${y}%">${t}</span>`).join("");
  $("#stepCap").textContent = cap;
  $("#stepField").setAttribute("aria-label", cap + " " + out.labels.map(l => l[0]).join(", "));
  document.querySelectorAll("#stepList li").forEach((li, i) => { li.classList.toggle("on", i === n); i === n ? li.querySelector("button").setAttribute("aria-current", "step") : li.querySelector("button").removeAttribute("aria-current"); });
}
drawStep(0);

/* The plan section stays pinned, heading included, while the reader scrolls through three steps.
   If the screen is too short for it, or the reader prefers less motion, it does not pin and the steps work as tabs. */
const bar = $(".bar"), track = $("#planTrack"), pin = $("#planPin"), inner = $("#planInner");
const stepItems = [...document.querySelectorAll("#stepList li")], calm = matchMedia("(prefers-reduced-motion: reduce)");
let pinned = false, queued = false;
function setStep(n, progress) {
  if (n !== step) drawStep(n);
  stepItems.forEach((li, i) => li.style.setProperty("--p", progress ? Math.min(1, Math.max(0, progress - i)) : i === n ? 1 : 0));
}
function measurePlan() {
  document.documentElement.style.setProperty("--head", bar.offsetHeight + "px");
  const room = parseFloat(getComputedStyle(pin).minHeight);
  pinned = !calm.matches && inner.offsetHeight + 24 <= room;
  track.classList.toggle("pinned", pinned);
  track.style.height = pinned ? pin.offsetHeight + 3 * Math.min(900, Math.max(600, innerHeight * .9)) + "px" : "";
  pinned ? followScroll() : setStep(Math.max(step, 0));
}
const travel = () => track.offsetHeight - pin.offsetHeight;
function followScroll() {
  queued = false;
  if (!pinned) return;
  const t = Math.min(1, Math.max(0, (bar.offsetHeight - track.getBoundingClientRect().top) / travel())) * 3;
  setStep(Math.min(2, Math.floor(t)), t || .001);
}
addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(followScroll); } }, { passive: true });
stepItems.forEach((li, i) => li.querySelector("button").addEventListener("click", () => {
  if (!pinned) return setStep(i);
  scrollTo({ top: scrollY + track.getBoundingClientRect().top - bar.offsetHeight + travel() * (i + .3) / 3, behavior: "smooth" });
}));
let lastW = 0, lastH = 0;
new ResizeObserver(() => { // ignore the small height changes a phone makes when its address bar hides
  if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 130) return;
  lastW = innerWidth; lastH = innerHeight; measurePlan();
}).observe(document.documentElement);
addEventListener("resize", () => { if (innerWidth !== lastW || Math.abs(innerHeight - lastH) >= 130) { lastW = innerWidth; lastH = innerHeight; measurePlan(); } });
calm.addEventListener("change", measurePlan);
document.fonts?.ready.then(measurePlan);

/* Brand Building and E-com joining */
const mergeDraw = makeField($("#mergeField"), 50, 118);
const mergeCells = gap => Array.from({ length: 50 }, (_, i) => {
  const right = i >= 25, k = i % 25;
  return [k % 5 + (right ? 5 + gap : 0) + (gap ? 0 : 1), Math.floor(k / 5), right ? C.ship : C.cost];
});
mergeDraw(mergeCells(2.1));
const once = (el, fn, t = .6) => new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { threshold: t }).observe(el);
once($("#mergeField"), () => setTimeout(() => mergeDraw(mergeCells(0)), 500));
once($("#path"), () => $("#path").classList.add("go"));

/* Dynamic order: the service that matches the ad or link comes first */
const q = new URLSearchParams(location.search);
const words = ["utm_source", "utm_campaign", "utm_content", "utm_term"].map(k => q.get(k) || "").join(" ").toLowerCase()
  .replace(/e[^a-z0-9]?com(merce)?(?![a-z])/g, "ecom").split(/[^a-z0-9]+/);
const hits = l => words.filter(w => l.includes(w)).length;
const ecomHits = hits(["amazon", "flipkart", "ecom", "marketplace", "seller", "inventory"]);
const brandHits = hits(["brand", "branding", "social", "reputation", "orm", "reviews"]);
if (brandHits > ecomHits || (!ecomHits && hits(["instagram", "facebook", "meta"])))
  $("#services").prepend($("#brand"));

/* Current section in the menu */
const navIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  document.querySelectorAll("nav a").forEach(a => a.hash === "#" + e.target.dataset.nav ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
}), { rootMargin: "-40% 0px -59% 0px" });
document.querySelectorAll("[data-nav]").forEach(s => navIO.observe(s));

/* Lead form */
const form = $("#lead"), status = form.querySelector(".status");
form.addEventListener("submit", async ev => {
  ev.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  const badName = !d.name.trim(), badPhone = d.phone.replace(/\D/g, "").length < 10;
  form.elements.name.setAttribute("aria-invalid", badName); form.elements.phone.setAttribute("aria-invalid", badPhone);
  if (badName || badPhone) {
    status.textContent = badName ? "Add your name so we know who to reply to." : "Add a phone number with at least 10 digits.";
    form.elements[badName ? "name" : "phone"].focus(); return;
  }
  if (!LEAD_ENDPOINT) { status.textContent = "Preview only: this form is not connected yet, so nothing was sent."; return; }
  const btn = form.querySelector("button"); btn.disabled = true; status.textContent = "Sending your details.";
  try {
    const r = await fetch(LEAD_ENDPOINT, { method: "POST", signal: AbortSignal.timeout(20000), body: JSON.stringify({ ...d, utm_source: q.get("utm_source") || "", utm_medium: q.get("utm_medium") || "", utm_campaign: q.get("utm_campaign") || "" }) });
    if (!(await r.json()).ok) throw 0;
    form.reset(); status.textContent = "Thank you. We have your details and will contact you to discuss the brand.";
  } catch { status.textContent = "We could not confirm your details were saved. Please wait a minute and press Plan my brand again."; }
  btn.disabled = false;
});
