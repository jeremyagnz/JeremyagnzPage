document.documentElement.classList.add("js");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

/* ---------- Particle network ---------- */
(function particles() {
  const canvas = document.getElementById("field");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const mouse = { x: -9999, y: -9999 };
  let w, h, dpr, points;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = window.innerWidth * dpr;
    h = canvas.height = window.innerHeight * dpr;
    const count = Math.round(Math.min(90, (window.innerWidth * window.innerHeight) / 16000));
    points = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * (reduceMotion ? 0.2 : 0.4) * dpr,
      vy: (Math.random() - 0.5) * (reduceMotion ? 0.2 : 0.4) * dpr,
      r: (Math.random() * 1.4 + 0.6) * dpr,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const linkDist = 140 * dpr;
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      {
        // gentle pull toward the cursor (skipped when reduced motion is on)
        if (!reduceMotion) {
        const dxm = mouse.x - p.x, dym = mouse.y - p.y;
        const dm = Math.hypot(dxm, dym);
        if (dm < 180 * dpr) {
          p.vx += (dxm / dm) * 0.012 * dpr;
          p.vy += (dym / dm) * 0.012 * dpr;
        }
        }
        // keep a minimum drift so the field never freezes
        const speed = Math.hypot(p.vx, p.vy);
        const min = (reduceMotion ? 0.08 : 0.15) * dpr;
        if (speed < min) { p.vx *= 1.05; p.vy *= 1.05; }
        p.vx *= 0.99;
        p.vy *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(170, 220, 255, .7)";
      ctx.fill();

      for (let j = i + 1; j < points.length; j++) {
        const q = points[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < linkDist) {
          ctx.strokeStyle = `rgba(120, 160, 255, ${0.22 * (1 - d / linkDist)})`;
          ctx.lineWidth = dpr * 0.8;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX * dpr;
    mouse.y = e.clientY * dpr;
  });
  resize();
  draw();
})();

/* ---------- Cursor glow ---------- */
const glow = document.getElementById("glow");
if (glow && finePointer && !reduceMotion) {
  window.addEventListener("pointermove", (e) => {
    glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  });
}

/* ---------- Typed roles ---------- */
(function typed() {
  const el = document.getElementById("typed");
  if (!el) return;
  const roles = ["Software Developer", "Mobile apps with React Native", "Web apps with React and Angular", "AI-powered products"];
  let r = 0, i = roles[0].length, deleting = true;
  function tick() {
    const word = roles[r];
    i += deleting ? -1 : 1;
    el.textContent = word.slice(0, i);
    let delay = deleting ? 35 : 70;
    if (!deleting && i === word.length) { deleting = true; delay = 1800; }
    else if (deleting && i === 0) { deleting = false; r = (r + 1) % roles.length; delay = 300; }
    setTimeout(tick, delay);
  }
  setTimeout(tick, 2200);
})();

/* ---------- Card tilt and border light ---------- */
document.querySelectorAll(".card--tilt").forEach((card) => {
  if (!finePointer || reduceMotion) return;
  card.addEventListener("pointermove", (e) => {
    const b = card.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width;
    const y = (e.clientY - b.top) / b.height;
    card.style.setProperty("--mx", `${x * 100}%`);
    card.style.setProperty("--my", `${y * 100}%`);
    card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 6}deg)`;
  });
  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

/* ---------- Scroll reveal ---------- */
const revealer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        revealer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => revealer.observe(el));

/* ---------- Count up ---------- */
const years = document.getElementById("years");
if (years) years.dataset.count = new Date().getFullYear() - 2020 + 1;

const counter = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const end = Number(el.dataset.count);
    counter.unobserve(el);
    if (reduceMotion) { el.textContent = end; return; }
    const start = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - start) / 1200);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
});
document.querySelectorAll("[data-count]").forEach((el) => counter.observe(el));

/* ---------- Top bar and active link ---------- */
const topbar = document.querySelector(".topbar");
const onScroll = () => topbar.classList.toggle("is-scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const navLinks = [...document.querySelectorAll(".topbar__nav a")];
const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((l) => l.setAttribute("aria-current", l.hash === "#" + entry.target.id ? "true" : "false"));
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
navLinks.forEach((l) => {
  const s = document.querySelector(l.hash);
  if (s) spy.observe(s);
});

/* ---------- Footer year ---------- */
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
