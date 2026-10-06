/* =========================================================
   EDIT HER CONTACT DETAILS HERE
   Leave "" to keep the [ placeholder ] showing.
   whatsapp: international format, digits only, e.g. "2348012345678"
   ========================================================= */
const CONTACT = {
  whatsapp: "2347068170109",
  email: "rosifoh@gmail.com",
  instagram: "mcray228", // without @
  tiktok: "mcray22",     // without @
  facebook: "https://www.facebook.com/share/18KNpAo6T5/"
};

/* Words on the split-flap board (max 13 letters) */
const FLAP_WORDS = ["WEDDINGS", "BIRTHDAYS", "CORPORATE", "GALAS", "THANKSGIVINGS", "AWARD NIGHTS", "CONCERTS", "YOUR EVENT"];

document.documentElement.classList.add("js");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const ready = () => document.body.classList.add("is-ready");

/* ---------- curtain ---------- */
(() => {
  const c = $("#curtain");
  let seen = null;
  try { seen = sessionStorage.getItem("mcray-curtain"); } catch {}
  if (reduce || seen) { c.classList.add("is-gone"); requestAnimationFrame(ready); return; }

  document.body.classList.add("is-locked");
  const folds = innerWidth < 700 ? 8 : 14;
  $$(".curtain__panel", c).forEach((p) => {
    for (let i = 0; i < folds; i++) p.appendChild(Object.assign(document.createElement("span"), { className: "curtain__fold" }));
  });
  const lines = $$(".curtain__line", c), timers = [];
  lines.forEach((l, i) => timers.push(setTimeout(() => l.classList.add("is-in"), 300 + i * 900)));
  const open = () => {
    timers.forEach(clearTimeout);
    c.classList.add("is-open");
    document.body.classList.remove("is-locked");
    try { sessionStorage.setItem("mcray-curtain", "1"); } catch {}
    setTimeout(ready, 500);
    setTimeout(() => c.classList.add("is-gone"), 2300);
  };
  timers.push(setTimeout(open, 300 + lines.length * 900 + 700));
  $("#curtainSkip").addEventListener("click", open);
  c.addEventListener("click", open);
})();

/* ---------- nav goes solid after the hero ---------- */
const nav = $("#nav");
const onScrollNav = () => nav.classList.toggle("is-solid", scrollY > innerHeight * 0.6);
addEventListener("scroll", onScrollNav, { passive: true });
onScrollNav();

/* ---------- hero parallax: name drifts slower than she does ---------- */
(() => {
  const word = $("#heroWord");
  if (!word || reduce) return;
  let ticking = false;
  const update = () => {
    const y = Math.min(scrollY, innerHeight);
    word.style.transform = document.body.classList.contains("is-ready") ? `translateY(${y * 0.35}px)` : "";
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
})();

/* ---------- reveal on scroll ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach((el) => io.observe(el));

/* ---------- split-flap board ---------- */
(() => {
  const row = $("#flapRow");
  if (!row) return;
  const N = 13, CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const cells = Array.from({ length: N }, () => {
    const d = document.createElement("span");
    d.className = "flap"; d.textContent = " "; row.appendChild(d); return d;
  });
  const pad = (w) => (" ".repeat(Math.floor((N - w.length) / 2)) + w).padEnd(N, " ");
  const show = (word) => {
    const t = pad(word);
    cells.forEach((cell, i) => {
      if (reduce) { cell.textContent = t[i]; return; }
      let idx = Math.max(0, CHARS.indexOf(cell.textContent));
      const goal = CHARS.indexOf(t[i]);
      const step = () => {
        if (idx === goal) return;
        idx = (idx + 1) % CHARS.length;
        cell.textContent = CHARS[idx];
        cell.classList.remove("is-flipping"); void cell.offsetWidth; cell.classList.add("is-flipping");
        setTimeout(step, 36 + i * 2);
      };
      setTimeout(step, i * 40);
    });
  };
  let w = 0;
  const obs = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    show(FLAP_WORDS[0]);
    setInterval(() => { w = (w + 1) % FLAP_WORDS.length; show(FLAP_WORDS[w]); }, 3800);
  }, { threshold: 0.4 });
  obs.observe(row);
})();

/* ---------- testimonials, one at a time ---------- */
(() => {
  const quotes = $$(".quote"), dots = $("#dots");
  let i = 0, timer;
  const show = (n) => {
    i = n;
    quotes.forEach((q, k) => q.classList.toggle("is-on", k === n));
    [...dots.children].forEach((d, k) => d.setAttribute("aria-selected", k === n));
  };
  const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => show((i + 1) % quotes.length), 6500); };
  quotes.forEach((_, k) => {
    const b = document.createElement("button");
    b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-label", `Testimonial ${k + 1}`);
    b.addEventListener("click", () => { show(k); restart(); });
    dots.appendChild(b);
  });
  show(0); restart();
})();

/* ---------- contacts ---------- */
(() => {
  const map = {
    phone: CONTACT.whatsapp && ["https://wa.me/" + CONTACT.whatsapp, CONTACT.whatsapp.replace(/^(\d{3})(\d{3})(\d{3})(\d{4})$/, "+$1 $2 $3 $4")],
    email: CONTACT.email && ["mailto:" + CONTACT.email, CONTACT.email],
    instagram: CONTACT.instagram && ["https://www.instagram.com/" + CONTACT.instagram, "@" + CONTACT.instagram],
    tiktok: CONTACT.tiktok && ["https://www.tiktok.com/@" + CONTACT.tiktok, "@" + CONTACT.tiktok],
    facebook: CONTACT.facebook && [CONTACT.facebook, "MC Ray"]
  };
  $$("[data-contact]").forEach((a) => {
    const c = map[a.dataset.contact];
    if (!c) return;
    a.href = c[0]; a.textContent = c[1]; a.classList.remove("ph");
    if (c[0].startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
  });
  $("#year").textContent = new Date().getFullYear();
})();

/* ---------- booking invitation -> WhatsApp / email ---------- */
$("#inviteForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const msg = $("#inviteMsg"), stamp = $("#stamp");
  if (!f.name.trim() || !f.type || !f.date) { msg.textContent = "Please add your name, the occasion and the date."; return; }
  const text = `Hello MC Ray! I'd like to book you.\n\nName: ${f.name}\nOccasion: ${f.type}\nDate: ${f.date}\nVenue: ${f.venue || "-"}\nNotes: ${f.notes || "-"}`;
  let url = "";
  if (CONTACT.whatsapp) url = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
  else if (CONTACT.email) url = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Booking: " + f.type)}&body=${encodeURIComponent(text)}`;
  if (!url) { msg.textContent = "Bookings open soon. Contact details are being added."; return; }
  msg.textContent = "";
  stamp.classList.remove("is-down"); void stamp.offsetWidth; stamp.classList.add("is-down");
  setTimeout(() => {
    const win = window.open(url, "_blank", "noopener");
    if (!win) msg.innerHTML = `<a href="${url}" target="_blank" rel="noopener" class="btn-link">Tap here to send your request &rarr;</a>`;
  }, reduce ? 0 : 700);
});
