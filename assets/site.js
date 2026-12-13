// Shared navigation, contact destinations and project resources.
const profiles = {
  github: "https://github.com/Dodaflop1",
  linkedin: "https://www.linkedin.com/in/lucabonnici/",
  fives: "https://github.com/Dodaflop1/fives-showcase",
  research: "https://github.com/Dodaflop1/quant-research"
};
const projectLinks = {
  source: ["View on GitHub", "https://github.com/Dodaflop1/weir"],
  pypi: ["PyPI", "https://pypi.org/project/weir-signals/"],
  rust: ["crates.io", "https://crates.io/crates/weir-signals"],
  roadmap: ["Roadmap", "https://github.com/users/Dodaflop1/projects/1"],
  changes: ["Changelog", "https://github.com/Dodaflop1/weir/blob/main/CHANGELOG.md"],
  issues: ["Issues", "https://github.com/Dodaflop1/weir/issues"],
  example: ["Case study", "https://github.com/Dodaflop1/weir/tree/main/case-studies/bull-flag"]
};
const sections = {
  index: ["Home", "index.html"], work: ["Work", "index.html#work"],
  about: ["About", "about.html"], contact: ["Contact", "contact.html"]
};
const root = document.documentElement;
root.classList.add("js");
try {
  if (localStorage.getItem("luca-theme") === "light") root.dataset.theme = "light";
} catch { /* A private browser may disable storage. */ }

const shapes = {
  right: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  down: '<path d="M12 4v16m-7-7 7 7 7-7"/>',
  external: '<path d="M5 19 19 5M6 5h13v13"/>',
  user: '<circle cx="12" cy="7.5" r="4"/><path d="M4.5 21a7.5 6.5 0 0 1 15 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5M4.2 19.8l1.5-1.5M18.3 5.7l1.5-1.5"/>',
  moon: '<path d="M21 13A9 9 0 0 1 11 3 9 9 0 1 0 21 13Z"/>',
  pause: '<path stroke-width="3.2" d="M9 6v12m6-12v12"/>',
  play: '<path fill="currentColor" d="m7 5 11 7-11 7z"/>',
  menu: '<path d="M3 7h18M3 17h18"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16a2 2 0 0 1-1-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 1"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  github: '<path stroke="none" fill="currentColor" d="M12 .6a11.7 11.7 0 0 0-3.7 22.8c.59.11.8-.25.8-.56l-.01-2.18c-3.26.71-3.95-1.38-3.95-1.38-.53-1.36-1.3-1.72-1.3-1.72-1.06-.73.08-.72.08-.72 1.18.09 1.8 1.21 1.8 1.21 1.04 1.8 2.74 1.28 3.41.98.11-.76.41-1.28.74-1.58-2.6-.29-5.34-1.3-5.34-5.79 0-1.28.46-2.33 1.21-3.15-.12-.3-.52-1.49.12-3.11 0 0 .99-.32 3.23 1.21a11.35 11.35 0 0 1 5.87 0C17.2 5.08 18.18 5.4 18.18 5.4c.65 1.62.24 2.81.12 3.11.76.82 1.21 1.87 1.21 3.15 0 4.5-2.74 5.49-5.35 5.78.42.36.8 1.08.8 2.17l-.01 3.23c0 .31.21.68.81.56A11.7 11.7 0 0 0 12 .6Z"/>',
  linkedin: '<path stroke="none" fill="currentColor" d="M21 1H3C2 1 1 2 1 3v18c0 1 1 2 2 2h18c1 0 2-1 2-2V3c0-1-1-2-2-2ZM7.6 20H4.2V9.4h3.4ZM5.9 8a1.95 1.95 0 1 1 0-3.9 1.95 1.95 0 0 1 0 3.9ZM20 20h-3.3v-5.15c0-1.23-.03-2.8-1.73-2.8-1.74 0-2.01 1.33-2.01 2.71V20H9.63V9.4h3.19v1.46h.04a3.49 3.49 0 0 1 3.14-1.72c3.35 0 4 2.2 4 5.06Z"/>'
};
function icon(key) {
  return '<svg class="icon i-' + key + '" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none">' + shapes[key] + '</svg>';
}

document.addEventListener("DOMContentLoaded", () => {
  const $ = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  const page = document.body.dataset.page;
  const mast = $(".masthead");
  const brand = '<a class="brand" href="index.html">Luca Bonnici<span>.</span></a>';
  const nav = Object.entries(sections).map(([key, [name, path]]) =>
    '<a data-nav="'+ key +'" href="' + (key === "work" && page === "index" ? "#work" : path) + '"' +
    (page === key ? ' aria-current="page"' : '') + '>' + name + '</a>').join("");
  const projectPages = [["weir","Weir"], ["how-it-works","How it works"], ["technical","Technical overview"]]
    .map(([key,name])=>'<a href="'+key+'.html"'+(page===key?' aria-current="page"':'')+'>'+name+'</a>').join("");
  const sourceLinks = Object.entries(projectLinks).map(([id, [label]]) =>
    '<a data-link="' + id + '">' + label + ' ' + icon("external") + '</a>').join("");
  mast.innerHTML = `<div class="wrap bar">
    ${brand}
    <nav id="navigation" aria-label="Main">${nav}</nav>
    <div class="utilities">
      <a class="github-link" data-link="github" aria-label="GitHub profile (opens in a new tab)">${icon("github")}<span>GitHub</span>${icon("external")}</a>
      <button type="button" class="theme icon-button"></button>
      <button class="menu-toggle icon-button" type="button" aria-controls="navigation" aria-expanded="false" aria-label="Open menu">${icon("menu")}</button>
    </div></div>`;

  $(".footer").innerHTML = `<div class="wrap footer-inner">
    <div>${brand}<div class="profiles">
      <a data-link="github">${icon("github")} GitHub</a>
      <a data-link="linkedin">${icon("linkedin")} LinkedIn</a>
    </div></div>
    <nav aria-label="Footer">${nav}</nav>
    <nav aria-label="Project pages">${projectPages}</nav>
    <details class="foot-resources"><summary>Weir resources</summary><nav aria-label="Weir resources">${sourceLinks}</nav></details></div>`;
  all("[data-resources]").forEach(box => { box.innerHTML = sourceLinks; });
  all("[data-icon]").forEach(el => { el.outerHTML = icon(el.dataset.icon); });
  all("[data-link]").forEach(link => {
    const key = link.dataset.link;
    link.href = profiles[key] || projectLinks[key][1];
  });
  all('a[href^="https://"]').forEach(link => {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.insertAdjacentHTML("beforeend", '<span class="sr-only"> (opens in a new tab)</span>');
  });

  const theme = $(".theme");
  function showTheme() {
    const light = root.dataset.theme === "light";
    theme.innerHTML = icon(light ? "moon" : "sun");
    theme.title = "Switch to " + (light ? "dark" : "light") + " theme";
    theme.setAttribute("aria-label", theme.title);
  }
  showTheme();
  theme.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    showTheme();
    try { localStorage.setItem("luca-theme", root.dataset.theme); } catch {}
    window.dispatchEvent(new Event("themechange"));
  });

  const menu = $(".menu-toggle");
  function setMenu(open) {
    mast.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.innerHTML = icon(open ? "close" : "menu");
    if (open) $("#navigation a").focus({preventScroll: true});
  }
  $("#navigation").addEventListener("click", e => {
    if (e.target.closest("a")) setMenu(false);
  });
  menu.addEventListener("click", () => setMenu(!mast.classList.contains("open")));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && mast.classList.contains("open")) {
      setMenu(false);
      menu.focus({preventScroll: true});
    }
  });
  const dismiss = e => {
    // Opening swaps the menu SVG. Use the original event path even if that icon has left the DOM.
    if (mast.classList.contains("open") && !e.composedPath().includes(mast)) setMenu(false);
  };
  document.addEventListener("click", dismiss, true);
  document.addEventListener("focusin", dismiss);
  matchMedia("(max-width: 860px)").addEventListener("change", () => setMenu(false));
  const work = $("#work");
  let location;
  function shrink() {
    mast.classList.toggle("compact", scrollY > 35);
    const inWork = work ? work.getBoundingClientRect().top < innerHeight * .45 :
      ["weir","how-it-works","technical"].includes(page);
    const next = inWork ? "work" : page;
    if (next === location) return;
    location = next;
    all("[data-nav]").forEach(link => {
      if (link.dataset.nav === next) link.setAttribute("aria-current", inWork ? "location" : "page");
      else link.removeAttribute("aria-current");
    });
  }
  shrink();
  addEventListener("scroll", shrink, {passive: true});

  const live = document.createElement("span");
  live.className = "sr-only";
  live.setAttribute("role", "status");
  document.body.append(live);
  all("[data-copy]").forEach(button => {
    const code = button.closest(".editor, .command").querySelector("code");
    const initial = button.innerHTML;
    let timer;
    button.addEventListener("click", async () => {
      clearTimeout(timer);
      let ok = false;
      try {
        await navigator.clipboard.writeText(code.textContent.trim());
        ok = true;
      } catch {
        const selection = getSelection();
        selection.selectAllChildren(code);
        try { ok = document.execCommand("copy"); } catch {}
        if (ok) selection.removeAllRanges();
      }
      const message = ok ? "Copied" : "Selected. Copy manually";
      button.innerHTML = ok ? icon("check") : initial;
      button.dataset.feedback = message;
      live.textContent = message;
      timer = setTimeout(() => {
        button.innerHTML = initial;
        delete button.dataset.feedback;
        live.textContent = "";
      }, 2000);
    });
  });

  // Keep content visible by default, including when JavaScript is disabled.
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const appear = new IntersectionObserver(entries => {
      entries.forEach(({target, isIntersecting}) => {
        if (!isIntersecting) return;
        target.classList.remove("waiting");
        appear.unobserve(target);
      });
    }, {rootMargin: "0px 0px -4%"});
    all(".reveal").forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight * .95) {
        el.classList.add("waiting");
        appear.observe(el);
      }
    });
  }
});
