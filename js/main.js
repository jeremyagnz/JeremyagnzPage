/* Theme toggle (light chalk / dark navy) */
const root = document.documentElement;
const toggle = document.getElementById("theme-toggle");

function currentTheme() {
  if (root.dataset.theme) return root.dataset.theme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

root.dataset.theme = currentTheme();

toggle.addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch (e) {}
});

/* Top bar border once the page scrolls */
const topbar = document.querySelector(".topbar");
const onScroll = () => topbar.classList.toggle("is-scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* Highlight the nav link for the section in view */
const navLinks = [...document.querySelectorAll(".topbar__nav a")];
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) =>
        link.setAttribute("aria-current", link.hash === "#" + entry.target.id ? "true" : "false")
      );
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
navLinks.forEach((link) => {
  const section = document.querySelector(link.hash);
  if (section) observer.observe(section);
});

/* Years of experience, counted from 2020 */
const years = document.getElementById("years");
if (years) years.textContent = new Date().getFullYear() - 2020 + 1;

/* Footer year */
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
