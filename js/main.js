/* =========================================================================
   Academic Homepage — shared logic
   - Injects the shared header/footer on every page
   - Light/dark theme toggle (persisted in localStorage)
   - Loads JSON content from /data and renders each page
   - Blog posts are pre-rendered by Quarto (blogs/<slug>/index.html); see blogs/_blog_template/README.md
   Every page sets <body data-page="..."> to pick its renderer.
   ========================================================================= */
(() => {
  "use strict";

  /** Site root, worked out from this script's own URL (js/main.js), so pages in
      sub-folders such as blogs/<slug>/ load data and link back correctly. */
  const ROOT = new URL("../", document.currentScript?.src || location.href).href;
  const at = (p) => (!p || /^([a-z][a-z0-9+.-]*:|\/|#)/i.test(p) ? p : ROOT + p);

  /* ------------------------------------------------------------------
     Site navigation (edit here to add/remove pages)
     ------------------------------------------------------------------ */
  const NAV = [
    { href: "index.html", label: "Home", page: "home" },
    { href: "projects.html", label: "Projects", page: "projects" },
    { href: "publications.html", label: "Publications", page: "publications" },
    { href: "courses.html", label: "Teaching", page: "courses" },
    { href: "blogs.html", label: "Blog", page: "blogs" },
    { href: "cv.html", label: "CV", page: "cv" },
    { href: "playground.html", label: "Playground", page: "playground" },
  ];

  /* ------------------------------------------------------------------
     Icons (inline SVG, stroke-based, 24×24)
     ------------------------------------------------------------------ */
  const ICON_PATHS = {
    scholar: '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/><path d="M22 10v6"/>',
    github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
    osf: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="8" r="1.6"/><circle cx="8.5" cy="14" r="1.6"/><circle cx="15.5" cy="14" r="1.6"/>',
    x: '<path d="M4 4l11.7 16H20L8.3 4H4Z"/><path d="M4 20l6.8-6.8"/><path d="M13.2 10.8 20 4"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    email: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    orcid: '<circle cx="12" cy="12" r="9"/><path d="M9 10v7"/><path d="M9 7v.01"/><path d="M13 17v-7h2a3.5 3.5 0 0 1 0 7h-2Z"/>',
    website: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18Z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M9 15h6"/><path d="M9 18h4"/>',
    code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    demo: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4V8Z"/>',
    play: '<path d="M7 4.5v15l12-7.5Z" fill="currentColor"/>',
    slides: '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
    lab: '<path d="M9 3h6"/><path d="M10 3v6.5L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9.5V3"/><path d="M7 15h10"/>',
    data: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
    bibtex: '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5a2 2 0 0 1 2-2 2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>',
    abstract: '<path d="M4 6h16"/><path d="M4 10h16"/><path d="M4 14h10"/><path d="M4 18h12"/>',
    syllabus: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M9 7h7"/><path d="M9 11h5"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    expand: '<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
    arrowUp: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    cap: '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    atom: '<circle cx="12" cy="12" r="1"/><path d="M20.2 20.2c2-2-.6-7.9-5.7-13S3.8 1.8 1.8 3.8s.6 7.9 5.7 13 11.4 5.4 12.7 3.4Z"/><path d="M15.7 15.7c-5.1 5.1-11.4 7.5-13.4 5.5s.4-8.3 5.5-13.4 11.4-7.5 13.4-5.5-.4 8.3-5.5 13.4Z"/>',
    brain: '<path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M12 5v13"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  };
  const icon = (name, cls = "") =>
    `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ICON_PATHS.link}</svg>`;

  const SOCIAL_LABELS = {
    scholar: "Google Scholar", github: "GitHub", osf: "OSF", orcid: "ORCID",
    x: "X / Twitter", linkedin: "LinkedIn", email: "Email", website: "Website",
  };

  /* ------------------------------------------------------------------
     Utilities
     ------------------------------------------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /** Tiny inline Markdown: [text](url), **bold**, *italic*, `code`. Input is escaped first. */
  const inlineMd = (s) =>
    esc(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => {
        const ext = /^https?:/.test(u);
        return `<a href="${u}"${ext ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`;
      })
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, "$1<em>$2</em>");

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  /** Parse "YYYY", "YYYY-MM" or "YYYY-MM-DD" without timezone surprises. */
  const parseDate = (s) => {
    const [y, m, d] = String(s).split("-").map(Number);
    return { y, m: m || null, d: d || null, t: new Date(y, (m || 1) - 1, d || 1).getTime() };
  };
  const fmtDate = (s, long = false) => {
    const { y, m, d } = parseDate(s);
    if (!m) return String(y);
    const mon = long ? new Date(y, m - 1, 1).toLocaleString("en-US", { month: "long" }) : MONTHS[m - 1];
    return d ? `${mon} ${d}, ${y}` : `${mon} ${y}`;
  };

  const debounce = (fn, ms = 120) => {
    let t;
    return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  };

  const unique = (arr) => [...new Set(arr.filter((v) => v !== undefined && v !== null && v !== ""))];
  const norm = (s) => String(s ?? "").toLowerCase();

  /** Colour class for a free-text category, stable across pages. */
  const BADGE_COLORS = {
    publication: "terra", paper: "terra", talk: "violet", presentation: "violet", award: "award",
    position: "teal", career: "teal", project: "green", grant: "award", teaching: "teal",
    ongoing: "teal", completed: "green", "open source": "violet",
    "model testing": "teal", pedagogy: "green", commentary: "violet", tutorial: "terra", notes: "violet",
    journal: "teal", conference: "violet", preprint: "terra", thesis: "green", chapter: "green",
  };
  const badgeClass = (label) => {
    const key = norm(label);
    if (BADGE_COLORS[key]) return BADGE_COLORS[key];
    const palette = ["", "teal", "terra", "violet", "green"];
    let h = 0;
    for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return palette[h % palette.length];
  };
  const badge = (label, extra = "") => (label ? `<span class="badge ${badgeClass(label)} ${extra}">${esc(label)}</span>` : "");

  const jsonCache = new Map();
  /** Fetches a JSON file. Array entries marked draft are dropped unless keepDrafts is set. */
  async function loadJSON(path, { keepDrafts = false } = {}) {
    if (!jsonCache.has(path)) {
      jsonCache.set(path, fetch(at(path)).then((r) => {
        if (!r.ok) throw new Error(`${path} → HTTP ${r.status}`);
        return r.json();
      }));
    }
    const d = await jsonCache.get(path);
    return Array.isArray(d) && !keepDrafts ? d.filter((x) => !(x && x.draft)) : d;
  }

  function showError(el, err) {
    if (!el) return;
    const local = location.protocol === "file:";
    el.innerHTML = `<div class="error-box"><strong>Couldn’t load content.</strong><br>${esc(err.message || err)}${
      local
        ? '<br><br>You opened this page straight from disk. Browsers block <code>fetch()</code> on <code>file://</code> pages, so start a local server in the site folder instead: <code>python3 -m http.server 8000</code>, then visit <code>http://localhost:8000</code>.'
        : ""
    }</div>`;
    console.error(err);
  }

  /** Renders a row of link pills from a {key: url} object in a fixed order. */
  const LINK_META = {
    pdf: ["PDF", "pdf"], paper: ["Paper", "pdf"], preprint: ["Preprint", "external"], doi: ["DOI", "external"],
    code: ["Code", "code"], data: ["Data", "data"], demo: ["Live Demo", "demo"], osf: ["OSF", "osf"],
    slides: ["Slides", "slides"], labs: ["Labs", "lab"], demos: ["Demos", "demo"], syllabus: ["Syllabus", "syllabus"],
    video: ["Video", "demo"], poster: ["Poster", "pdf"], website: ["Website", "website"],
  };
  function linkPills(links = {}, order) {
    const keys = order || Object.keys(links);
    return keys
      .filter((k) => links[k])
      .map((k) => {
        let url = links[k];
        if (k === "doi" && !/^https?:/.test(url)) url = `https://doi.org/${url}`;
        const [label, ic] = LINK_META[k] || [k.charAt(0).toUpperCase() + k.slice(1), "link"];
        return `<a class="pill-link" href="${esc(url)}" target="_blank" rel="noopener">${icon(ic)}${esc(label)}</a>`;
      })
      .join("");
  }

  function socialLinks(links = {}) {
    return Object.entries(links)
      .filter(([, v]) => v)
      .map(([k, v]) => {
        const href = k === "email" && !v.startsWith("mailto:") ? `mailto:${v}` : v;
        const label = SOCIAL_LABELS[k] || k;
        const ext = k === "email" ? "" : ' target="_blank" rel="noopener"';
        return `<a href="${esc(href)}" aria-label="${esc(label)}" title="${esc(label)}"${ext}>${icon(k in ICON_PATHS ? k : "link")}</a>`;
      })
      .join("");
  }

  /* ------------------------------------------------------------------
     Theme
     ------------------------------------------------------------------ */
  function currentTheme() {
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  }
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    syncCommentsTheme(t);
    try { localStorage.setItem("theme", t); } catch (_) { /* private mode */ }
    const btn = $(".theme-toggle");
    if (btn) btn.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
  }

  /* ------------------------------------------------------------------
     Comments (giscus, backed by GitHub Discussions)
     ------------------------------------------------------------------ */
  const GISCUS = {
    repo: "LixiangXu/LixiangXu.github.io",
    repoId: "MDEwOlJlcG9zaXRvcnkyMTc2MTYyMDU=",
    category: "Announcements",
    categoryId: "DIC_kwDODPiPTc4DM5ju",
  };
  function giscusTheme(t) { return t === "dark" ? "dark" : "light"; }
  function loadComments(slug) {
    const section = $("#comments");
    if (!section) return;
    const host = $(".giscus", section);
    host.innerHTML = "";
    const s = document.createElement("script");
    s.src = "https://giscus.app/client.js";
    Object.assign(s.dataset, {
      ...GISCUS,
      mapping: "specific",
      term: slug,
      strict: "1",
      reactionsEnabled: "1",
      emitMetadata: "0",
      inputPosition: "top",
      theme: giscusTheme(currentTheme()),
      lang: "en",
      loading: "lazy",
    });
    s.crossOrigin = "anonymous";
    s.async = true;
    host.appendChild(s);
    section.hidden = false;
  }
  function syncCommentsTheme(t) {
    const frame = document.querySelector("iframe.giscus-frame");
    if (frame && frame.contentWindow) {
      frame.contentWindow.postMessage({ giscus: { setConfig: { theme: giscusTheme(t) } } }, "https://giscus.app");
    }
  }

  /* ------------------------------------------------------------------
     Shared chrome: header, footer, back-to-top, reveal on scroll
     ------------------------------------------------------------------ */
  function renderHeader(profile) {
    const page = document.body.dataset.page;
    const header = document.createElement("header");
    header.className = "site-header";
    header.innerHTML = `
      <nav class="container nav" aria-label="Main">
        <a class="brand" href="${at("index.html")}">
          ${profile.logo
            ? `<span class="brand-logo" aria-hidden="true"><img class="logo-light" src="${esc(at(profile.logo.light))}" alt="" width="62" height="42"><img class="logo-dark" src="${esc(at(profile.logo.dark || profile.logo.light))}" alt="" width="62" height="42"></span>`
            : `<span class="brand-mark" aria-hidden="true">${esc(profile.initials || profile.name.split(" ").map((w) => w[0]).join(""))}</span>`}
          <span class="brand-name">${esc(profile.name)}</span>
        </a>
        <ul class="nav-links" id="nav-links">
          ${NAV.map((n) => `<li><a href="${at(n.href)}"${n.page === (page === "post" ? "blogs" : page) ? ' aria-current="page"' : ""}>${n.label}</a></li>`).join("")}
        </ul>
        <div class="nav-actions">
          <button class="icon-btn theme-toggle" type="button" aria-label="Toggle dark mode">${icon("moon", "icon-moon")}${icon("sun", "icon-sun")}</button>
          <button class="icon-btn menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links">${icon("menu")}</button>
        </div>
      </nav>`;
    const skip = document.createElement("a");
    skip.className = "skip-link";
    skip.href = "#main";
    skip.textContent = "Skip to content";
    document.body.prepend(header);
    document.body.prepend(skip);

    $(".theme-toggle", header).addEventListener("click", () => setTheme(currentTheme() === "dark" ? "light" : "dark"));
    setTheme(currentTheme());

    const links = $("#nav-links", header);
    const menuBtn = $(".menu-toggle", header);
    const setMenu = (open) => {
      links.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menuBtn.innerHTML = icon(open ? "close" : "menu");
    };
    menuBtn.addEventListener("click", () => setMenu(!links.classList.contains("open")));
    links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
    document.addEventListener("click", (e) => { if (!header.contains(e.target)) setMenu(false); });

    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function renderFooter(profile) {
    const footer = document.createElement("footer");
    footer.className = "site-footer";
    const year = new Date().getFullYear();
    footer.innerHTML = `
      <div class="container footer-inner">
        <div>© ${year} ${esc(profile.name)} · ${esc(profile.affiliation || "")}</div>
        <nav class="footer-links" aria-label="Footer">${NAV.map((n) => `<a href="${at(n.href)}">${n.label}</a>`).join("")}</nav>
        <div class="social">${socialLinks(profile.links)}</div>
      </div>`;
    document.body.appendChild(footer);

    const top = document.createElement("button");
    top.className = "icon-btn to-top";
    top.type = "button";
    top.setAttribute("aria-label", "Back to top");
    top.innerHTML = icon("arrowUp");
    top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    document.body.appendChild(top);
    window.addEventListener("scroll", () => top.classList.toggle("show", window.scrollY > 600), { passive: true });
  }

  let revealObserver;
  function observeReveals(root = document) {
    const els = $$(".reveal:not(.in)", root);
    if (!("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("in")); return; }
    revealObserver ||= new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); revealObserver.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    els.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------
     Generic filter controls
     ------------------------------------------------------------------ */
  function chipGroup(container, options, onChange, { counts = {}, allLabel = "All" } = {}) {
    const values = ["", ...options];
    container.innerHTML = values
      .map((v, i) => `<button type="button" class="chip${i === 0 ? " active" : ""}" data-value="${esc(v)}" aria-pressed="${i === 0}">${esc(v || allLabel)}${
        counts[v || "__all"] !== undefined ? `<span class="count">${counts[v || "__all"]}</span>` : ""
      }</button>`)
      .join("");
    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      $$(".chip", container).forEach((c) => { c.classList.toggle("active", c === btn); c.setAttribute("aria-pressed", String(c === btn)); });
      onChange(btn.dataset.value);
    });
  }
  function fillSelect(select, options, allLabel) {
    select.innerHTML = `<option value="">${esc(allLabel)}</option>` + options.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
  }
  const emptyState = (what) => `<div class="empty"><strong>No ${what} found</strong>Try a different search term or clear the filters.</div>`;
  const countLabel = (n, total, noun) => `Showing ${n} of ${total} ${noun}${total === 1 ? "" : "s"}`;

  /* ------------------------------------------------------------------
     Research-interest Venn diagram (three sets, seven regions)
     Each region is drawn as its own shape: the intersection of its sets
     (nested clip-paths) minus the other sets (mask), so it can light up.
     ------------------------------------------------------------------ */
  function renderVenn(host, venn) {
    if (!host || !venn || !(venn.sets || []).length) return;
    const sets = venn.sets.slice(0, 3);
    const ids = sets.map((s) => s.id);
    const items = (venn.items || []).map((it, i) => ({ ...it, i, sets: ids.filter((id) => (it.sets || []).includes(id)) }));
    const uid = `venn${Math.random().toString(36).slice(2, 8)}`;

    // Geometry (viewBox 600 × 600)
    const VB = { w: 600, h: 600 };
    const R = 175;
    const C = [{ x: 215, y: 210 }, { x: 385, y: 210 }, { x: 300, y: 360 }];
    const LABEL = [{ x: 108, y: 34 }, { x: 492, y: 34 }, { x: 300, y: 584 }];
    const ANCHOR = {
      "0": { x: 135, y: 192 }, "1": { x: 465, y: 192 }, "2": { x: 300, y: 470 },
      "01": { x: 300, y: 160 }, "02": { x: 198, y: 345 }, "12": { x: 402, y: 345 }, "012": { x: 300, y: 252 },
    };
    const ORDER = ["0", "1", "2", "01", "02", "12", "012"];
    const key = (it) => it.sets.map((id) => ids.indexOf(id)).sort().join("");
    const regions = ORDER.map((k, n) => ({ k, n: n + 1, items: items.filter((it) => key(it) === k) })).filter((r) => r.items.length);
    const regionName = (k) => k.split("").map((d) => sets[+d].label).join(" ∩ ");
    const colorVar = (c) => `var(--${c || "accent"})`;
    const setBadge = (s, dot = true) =>
      `<span class="badge${dot ? "" : " plain"}" style="color:${colorVar(s.color)};background:color-mix(in srgb, ${colorVar(s.color)} 14%, transparent)">${esc(s.label)}</span>`;

    const defs = `
      <defs>
        ${sets.map((s, i) => `
          <clipPath id="${uid}-c${i}"><circle cx="${C[i].x}" cy="${C[i].y}" r="${R}"/></clipPath>
          <radialGradient id="${uid}-g${i}" gradientUnits="userSpaceOnUse" cx="300" cy="262" r="330">
            <stop offset="0" style="stop-color:${colorVar(s.color)};stop-opacity:.34"/>
            <stop offset=".55" style="stop-color:${colorVar(s.color)};stop-opacity:.16"/>
            <stop offset="1" style="stop-color:${colorVar(s.color)};stop-opacity:.05"/>
          </radialGradient>`).join("")}
        ${ORDER.map((k) => `
          <mask id="${uid}-m${k}" maskUnits="userSpaceOnUse" x="0" y="0" width="${VB.w}" height="${VB.h}">
            <rect width="${VB.w}" height="${VB.h}" fill="#fff"/>
            ${[0, 1, 2].filter((i) => !k.includes(String(i))).map((i) => `<circle cx="${C[i].x}" cy="${C[i].y}" r="${R}" fill="#000"/>`).join("")}
          </mask>`).join("")}
        <radialGradient id="${uid}-hl" gradientUnits="userSpaceOnUse" cx="300" cy="262" r="300">
          <stop offset="0" style="stop-color:var(--accent);stop-opacity:.55"/>
          <stop offset="1" style="stop-color:var(--accent);stop-opacity:.28"/>
        </radialGradient>
        <pattern id="${uid}-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" style="fill:var(--ink)"/></pattern>
        <radialGradient id="${uid}-fade" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
        <mask id="${uid}-fm"><rect width="${VB.w}" height="${VB.h}" fill="url(#${uid}-fade)"/></mask>
        <filter id="${uid}-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>
      </defs>`;

    const regionShape = (k) => {
      let inner = `<rect width="${VB.w}" height="${VB.h}"/>`;
      k.split("").forEach((d) => { inner = `<g clip-path="url(#${uid}-c${d})">${inner}</g>`; });
      const has = regions.some((r) => r.k === k);
      return `<g class="venn-region${has ? "" : " empty"}" data-region="${k}" mask="url(#${uid}-m${k})" style="fill:url(#${uid}-hl)">${inner}</g>`;
    };

    const LINE = 20;
    const svgItems = regions.map((r) => {
      const a = ANCHOR[r.k];
      const y0 = a.y - ((r.items.length - 1) * LINE) / 2;
      return r.items.map((it, j) => `
        <g class="venn-item${r.k === "012" ? " core" : ""}" data-idx="${it.i}" tabindex="0" role="button" aria-label="${esc(it.label)}: ${esc(regionName(r.k))}" style="--d:${0.9 + j * 0.08 + r.n * 0.06}s">
          <text x="${a.x}" y="${y0 + j * LINE}" text-anchor="middle" dominant-baseline="middle">${esc(it.label)}</text>
        </g>`).join("") +
        `<g class="venn-num" data-region="${r.k}" aria-hidden="true"><circle cx="${a.x}" cy="${a.y}" r="18"/><text x="${a.x}" y="${a.y}" text-anchor="middle" dominant-baseline="central">${r.n}</text></g>`;
    }).join("");

    host.innerHTML = `
      <div class="venn-figure reveal">
        <svg class="venn-svg" viewBox="0 0 ${VB.w} ${VB.h}" role="img" aria-label="Venn diagram of research interests across ${esc(sets.map((s) => s.label).join(", "))}">
          ${defs}
          <rect class="venn-dots" width="${VB.w}" height="${VB.h}" fill="url(#${uid}-dots)" mask="url(#${uid}-fm)"/>
          <g class="venn-glow" filter="url(#${uid}-glow)">
            ${sets.map((s, i) => `<circle cx="${C[i].x}" cy="${C[i].y}" r="${R}" style="stroke:${colorVar(s.color)}"/>`).join("")}
          </g>
          ${sets.map((s, i) => `<circle class="venn-circle" data-set="${esc(s.id)}" cx="${C[i].x}" cy="${C[i].y}" r="${R}" fill="url(#${uid}-g${i})" style="--d:${i * 0.15}s"/>`).join("")}
          ${ORDER.map(regionShape).join("")}
          ${sets.map((s, i) => `<circle class="venn-outline" data-set="${esc(s.id)}" cx="${C[i].x}" cy="${C[i].y}" r="${R}" pathLength="100" transform="rotate(${-90 + i * 120} ${C[i].x} ${C[i].y})" style="--c:${colorVar(s.color)};--d:${i * 0.18}s"/>`).join("")}
          ${sets.map((s, i) => `<text class="venn-set-label" data-set="${esc(s.id)}" x="${LABEL[i].x}" y="${LABEL[i].y}" text-anchor="middle" style="fill:${colorVar(s.color)};--d:${0.4 + i * 0.15}s">${esc(s.label)}</text>`).join("")}
          ${svgItems}
        </svg>
      </div>
      <div class="venn-side reveal">
        <div class="venn-detail card" aria-live="polite"></div>
        <div class="venn-groups">
          ${regions.map((r) => `
            <div class="venn-group" data-region="${r.k}">
              <div class="venn-group-head"><span class="venn-group-num">${r.n}</span>${r.k.split("").map((d) => `<span class="venn-dot" style="background:${colorVar(sets[+d].color)}"></span>`).join("")}<span>${esc(regionName(r.k))}</span></div>
              <div class="venn-chips">${r.items.map((it) => `<button type="button" class="venn-chip" data-idx="${it.i}">${esc(it.label)}</button>`).join("")}</div>
            </div>`).join("")}
        </div>
      </div>`;

    const detail = $(".venn-detail", host);
    const showDetail = (state) => {
      if (!state) {
        const ov = venn.overview || {};
        detail.innerHTML = `<div class="venn-detail-sets">${sets.map((s) => setBadge(s, false)).join("")}</div>
          ${ov.title ? `<h3>${esc(ov.title)}</h3>` : ""}
          ${ov.text ? `<p>${inlineMd(ov.text)}</p>` : ""}`;
        return;
      }
      if (state.type === "region") {
        const r = regions.find((x) => x.k === state.k);
        detail.innerHTML = `
          <div class="venn-detail-sets">${state.k.split("").map((d) => setBadge(sets[+d])).join("")}</div>
          <h3>${esc(state.k.length === 3 ? "Where all three meet" : regionName(state.k))}</h3>
          <p>${r.items.map((it) => esc(it.label)).join(" · ")}</p>`;
        return;
      }
      const it = items[state.idx];
      detail.innerHTML = `
        <div class="venn-detail-sets">${it.sets.map((id) => setBadge(sets[ids.indexOf(id)])).join("")}</div>
        <h3>${esc(it.label)}</h3>
        <p>${inlineMd(it.description || "")}</p>`;
    };

    showDetail(null);

    // Keep the card one fixed height (that of its longest content) so the list below never jumps.
    const lockDetailHeight = () => {
      detail.style.height = "";
      const states = [null, ...regions.map((r) => ({ type: "region", k: r.k })), ...items.map((it) => ({ type: "item", idx: it.i }))];
      const current = detail.innerHTML;
      let max = 0;
      states.forEach((st) => { showDetail(st); max = Math.max(max, detail.offsetHeight); });
      detail.innerHTML = current;
      detail.style.height = `${max}px`;
    };
    lockDetailHeight();
    window.addEventListener("resize", debounce(lockDetailHeight, 150));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(lockDetailHeight);

    let pinned = null;
    const same = (a, b) => !!a && !!b && a.type === b.type && a.idx === b.idx && a.k === b.k;
    const highlight = (state) => {
      const rk = !state ? null : state.type === "item" ? key(items[state.idx]) : state.k;
      const on = rk ? rk.split("").map((d) => ids[+d]) : [];
      host.classList.toggle("venn-focus", !!state);
      $$(".venn-circle, .venn-outline, .venn-set-label", host).forEach((el) => el.classList.toggle("on", on.includes(el.dataset.set)));
      $$(".venn-region, .venn-num, .venn-group", host).forEach((el) => el.classList.toggle("on", el.dataset.region === rk));
      $$("[data-idx]", host).forEach((el) => {
        const it = items[+el.dataset.idx];
        el.classList.toggle("on", !!state && (state.type === "item" ? it.i === state.idx : key(it) === rk));
      });
      showDetail(state);
    };
    const stateFrom = (target) => {
      const t = target.closest("[data-idx]");
      if (t && host.contains(t)) return { type: "item", idx: +t.dataset.idx };
      const r = target.closest(".venn-region:not(.empty)");
      if (r) return { type: "region", k: r.dataset.region };
      return null;
    };
    host.addEventListener("mouseover", (e) => highlight(stateFrom(e.target) || pinned));
    host.addEventListener("mouseleave", () => highlight(pinned));
    host.addEventListener("focusin", (e) => highlight(stateFrom(e.target) || pinned));
    host.addEventListener("focusout", () => highlight(pinned));
    host.addEventListener("click", (e) => {
      const st = stateFrom(e.target);
      if (!st) return;
      pinned = same(pinned, st) ? null : st;
      highlight(pinned);
    });
    host.addEventListener("keydown", (e) => {
      const t = e.target.closest(".venn-item");
      if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); t.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
    });
  }

  /* ==================================================================
     PAGE: Home
     ================================================================== */
  const STAGE_ICONS = { undergraduate: "atom", "bachelor's": "atom", "master's": "cap", phd: "cap", "ph.d.": "cap", postdoc: "brain", current: "star" };

  async function renderHome(profile) {
    // Hero
    const hero = $("#hero");
    hero.innerHTML = `
      <div class="portrait-wrap reveal"><img class="portrait" src="${esc(profile.portrait)}" alt="Portrait of ${esc(profile.name)}" width="360" height="360"></div>
      <div class="hero-text reveal">
        <div class="eyebrow">${esc(profile.affiliation)}</div>
        <h1>${esc(profile.name)}</h1>
        <div class="hero-title">${esc(profile.title)}</div>
        <div class="hero-bio">${(profile.bio || []).map((p) => `<p>${inlineMd(p)}</p>`).join("")}</div>
        <div class="hero-actions">
          <a class="btn btn-primary" href="publications.html">${icon("abstract")}Publications</a>
          <a class="btn btn-ghost" href="cv.html">${icon("pdf")}Curriculum Vitae</a>
        </div>
        <div class="social">${socialLinks(profile.links)}</div>
      </div>`;

    // Research interests: three-set Venn diagram
    renderVenn($("#interests-venn"), profile.venn);

    // Academic journey timeline (newest first)
    const tl = $("#timeline");
    tl.innerHTML = (profile.journey || [])
      .map((j, i) => {
        const ic = j.icon || STAGE_ICONS[norm(j.stage)] || "briefcase";
        const open = "true";
        return `
        <li class="tl-item reveal${j.current ? " current" : ""}">
          <button type="button" class="card hoverable tl-card" aria-expanded="${open}" aria-controls="tl-more-${i}">
            <div class="tl-head">
              <span class="tl-stage">${esc(j.stage)}</span>
              <span style="display:flex;gap:12px;align-items:center"><span class="tl-date">${esc(j.dates)}</span>${icon("chevron", "tl-chevron")}</span>
            </div>
            <div class="tl-title">${esc(j.title)}</div>
            <div class="tl-meta"><strong>${esc(j.institution)}</strong>${j.lab ? ` · ${esc(j.lab)}` : ""}${j.advisor ? ` · Advisor: ${esc(j.advisor)}` : ""}</div>
            <div class="tl-more" id="tl-more-${i}"><div><ul>${(j.highlights || []).map((h) => `<li>${inlineMd(h)}</li>`).join("")}</ul></div></div>
          </button>
          <span class="tl-dot">${icon(ic)}</span>
        </li>`;
      })
      .join("");
    tl.addEventListener("click", (e) => {
      const card = e.target.closest(".tl-card");
      if (!card || e.target.closest("a")) return;
      card.setAttribute("aria-expanded", card.getAttribute("aria-expanded") === "true" ? "false" : "true");
    });

    // News
    const newsEl = $("#news-list");
    try {
      const news = (await loadJSON("data/news.json")).slice().sort((a, b) => parseDate(b.date).t - parseDate(a.date).t);
      const PAGE = 5;
      let shown = PAGE;
      let cat = "";
      const cats = unique(news.map((n) => n.category));
      chipGroup($("#news-filter"), cats, (v) => { cat = v; shown = PAGE; draw(); });
      const more = $("#news-more");
      const draw = () => {
        const list = news.filter((n) => !cat || n.category === cat);
        newsEl.innerHTML = list.length
          ? list.slice(0, shown).map((n) => {
              const { y, m, d } = parseDate(n.date);
              const top = m ? (d ? `${MONTHS[m - 1]} ${d}` : MONTHS[m - 1]) : y;
              return `
              <article class="card news-item filter-item">
                <div class="news-date"><strong>${top}</strong>${m ? y : ""}</div>
                <div>${badge(n.category)}<p>${inlineMd(n.text)}${n.link ? ` <a href="${esc(n.link)}" target="_blank" rel="noopener">Read more →</a>` : ""}</p></div>
              </article>`;
            }).join("")
          : emptyState("news");
        more.hidden = shown >= list.length;
      };
      more.querySelector("button").addEventListener("click", () => { shown += PAGE; draw(); });
      draw();
    } catch (err) { showError(newsEl, err); }

    observeReveals();
  }

  /* ==================================================================
     PAGE: Projects
     ================================================================== */
  async function renderProjects() {
    const grid = $("#projects-grid");
    try {
      const projects = await loadJSON("data/projects.json");
      const state = { q: "", status: "", tag: "" };
      const statuses = unique(projects.map((p) => p.status));
      const counts = { __all: projects.length };
      statuses.forEach((s) => (counts[s] = projects.filter((p) => p.status === s).length));
      chipGroup($("#status-filter"), statuses, (v) => { state.status = v; draw(); }, { counts });
      const tagSel = $("#tag-filter");
      fillSelect(tagSel, unique(projects.flatMap((p) => p.tags || [])).sort(), "All topics");
      tagSel.addEventListener("change", () => { state.tag = tagSel.value; draw(); });
      $("#search").addEventListener("input", debounce((e) => { state.q = norm(e.target.value.trim()); draw(); }));

      const card = (p, i) => `
        <article class="card hoverable project-card filter-item" style="animation-delay:${Math.min(i, 8) * 45}ms">
          <div class="project-thumb">
            ${p.thumbnail ? `<img src="${esc(p.thumbnail)}" alt="" loading="lazy">` : ""}
            ${badge(p.status)}
          </div>
          <div class="card-body">
            <h3>${esc(p.title)}</h3>
            <p>${inlineMd(p.summary)}</p>
            <div class="tags">${(p.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
            ${Object.values(p.links || {}).some(Boolean) ? `<div class="card-footer pill-links">${linkPills(p.links, ["code", "paper", "preprint", "demo", "osf", "data", "website"])}</div>` : ""}
          </div>
        </article>`;

      const draw = () => {
        const list = projects.filter((p) =>
          (!state.status || p.status === state.status) &&
          (!state.tag || (p.tags || []).includes(state.tag)) &&
          (!state.q || norm([p.title, p.summary, p.status, ...(p.tags || [])].join(" ")).includes(state.q)));
        $("#result-count").textContent = countLabel(list.length, projects.length, "project");
        grid.innerHTML = list.length ? list.map(card).join("") : emptyState("projects");
      };
      draw();
    } catch (err) { showError(grid, err); }
  }

  /* ==================================================================
     PAGE: Courses / Teaching
     ================================================================== */
  /* Teaching is a hub: each course card links out to the course's GitHub repository (a spoke).
     Several courses can share one repository, each in its own subfolder ("path").
     For "repo": "owner/name", optional "path": "psy210", optional "branch" (default "main").
     The folder can also go straight into "repo": "owner/name/psy210".
       links.slides: true  -> https://owner.github.io/name/psy210/slides/       (Quarto + Revealjs on GitHub Pages)
       links.labs: true    -> https://github.com/owner/name/tree/main/psy210/labs
       Course Repo         -> https://github.com/owner/name/tree/main/psy210    (shown whenever "repo" is set;
                                                                                  the whole repo when there is no path)
       links.page: true    -> https://owner.github.io/name/psy210/              (course home page; the card title links to it)
       links.syllabus: "syllabus.pdf" -> https://owner.github.io/name/psy210/syllabus.pdf
       Card logo           -> https://owner.github.io/name/psy210/logo.png      ("logo" overrides; "logo": false hides it)
     Relative values resolve inside the course folder; any link may instead be a full URL. */
  const TERM_ORDER = { winter: 0, spring: 1, summer: 2, fall: 3, autumn: 3 };
  const termKey = (t) => {
    const y = Number((String(t).match(/\d{4}/) || [0])[0]);
    const season = (String(t).match(/winter|spring|summer|fall|autumn/i) || [""])[0].toLowerCase();
    return y * 10 + (TERM_ORDER[season] ?? 0);
  };
  const termYears = (terms) => unique((terms || []).flatMap((t) => String(t).match(/\d{4}/g) || []));

  function courseLinks(c) {
    // "repo" may also carry the folder: "owner/name/sub/folder" is the same as repo "owner/name" + path "sub/folder"
    const [owner, name, ...rest] = String(c.repo || "").replace(/^https?:\/\/github\.com\//, "").split("/").filter(Boolean);
    const has = !!(owner && name);
    const branch = c.branch || "main";
    const path = [...rest, ...String(c.path || "").split("/")].filter(Boolean).join("/");
    const sub = path ? `${path}/` : "";
    const site = has ? `https://${owner.toLowerCase()}.github.io/${name}/${sub}` : "";
    const repoRoot = has ? `https://github.com/${owner}/${name}` : "";
    const tree = has ? `${repoRoot}/tree/${branch}/${sub}` : "";
    const L = c.links || {};
    const resolve = (v, conventional) => {
      if (!v) return "";
      if (v === true) return conventional;
      if (/^(https?:)?\/\//.test(v) || v.startsWith("/") || v.startsWith("assets/")) return v;
      return site ? site + v.replace(/^\.?\//, "") : v;
    };
    return {
      slides: resolve(L.slides, site && `${site}slides/`),
      labs: resolve(L.labs, tree && `${tree}labs`),
      repo: L.repo ? resolve(L.repo, path ? tree.replace(/\/$/, "") : repoRoot) : (path ? tree.replace(/\/$/, "") : repoRoot),
      syllabus: resolve(L.syllabus, site && `${site}syllabus.html`),
      logo: c.logo === false ? "" : resolve(c.logo || true, site && `${site}logo.png`),
      page: resolve(L.page, site),
    };
  }

  async function renderCourses() {
    const grid = $("#courses-list");
    renderApproach();
    try {
      const all = (await loadJSON("data/courses.json")).map((c) => ({
        ...c,
        terms: (c.terms || []).slice().sort((a, b) => termKey(a) - termKey(b)),
      }));
      all.sort((a, b) => Math.max(0, ...b.terms.map(termKey)) - Math.max(0, ...a.terms.map(termKey)));
      // Mentorships are listed as plain bullets below the course cards, not as cards.
      const isMentor = (c) => /mentor/i.test(c.role || "");
      const courses = all.filter((c) => !isMentor(c));
      renderMentoring(all.filter(isMentor));
      const state = { q: "", year: "", level: "", tag: "" };

      const yearSel = $("#year-filter");
      const levelSel = $("#level-filter");
      fillSelect(yearSel, unique(courses.flatMap((c) => termYears(c.terms))).sort((a, b) => b - a), "All years");
      fillSelect(levelSel, unique(courses.map((c) => c.level)), "All levels");
      yearSel.addEventListener("change", () => { state.year = yearSel.value; draw(); });
      levelSel.addEventListener("change", () => { state.level = levelSel.value; draw(); });
      chipGroup($("#tag-chips"), unique(courses.flatMap((c) => c.tags || [])).sort(), (v) => { state.tag = v; draw(); }, { allLabel: "All topics" });
      $("#search").addEventListener("input", debounce((e) => { state.q = norm(e.target.value.trim()); draw(); }));

      const ACTIONS = [
        ["slides", "Live Slides", "slides", "primary"],
        ["labs", "Labs & Analysis", "lab", ""],
        ["repo", "Course Repo", "github", ""],
        ["syllabus", "Syllabus", "syllabus", ""],
      ];
      const card = (c, i) => {
        const links = courseLinks(c);
        const actions = ACTIONS.filter(([k]) => links[k]);
        return `
        <article class="card hoverable course-card filter-item${links.page ? " linked" : ""}" style="animation-delay:${Math.min(i, 8) * 45}ms">
          ${links.page ? `<span class="card-glow" aria-hidden="true"></span>` : ""}
          <div class="card-body">
            <div class="course-head">
              <div class="course-logo${links.logo ? "" : " fallback"}" aria-hidden="true">
                ${links.logo ? `<img src="${esc(links.logo)}" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.add('fallback');this.remove()">` : ""}${icon(c.repo ? "cap" : "brain")}
              </div>
              <div class="course-head-text">
                <div class="course-top">
                  <span class="course-code">${esc(c.code)}</span>
                  <span class="course-badges">${c.level ? `<span class="badge plain level">${esc(c.level)}</span>` : ""}${badge(c.role)}</span>
                </div>
                <h3>${links.page ? `<a class="course-title-link" href="${esc(links.page)}" aria-label="${esc(`${c.code} ${c.title}: course page`)}">${esc(c.title)}${icon("arrowRight", "go")}</a>` : esc(c.title)}</h3>
                ${c.institution ? `<div class="institution">${esc(c.institution)}</div>` : ""}
              </div>
            </div>
            <div class="term-badges" aria-label="Terms taught">${c.terms.map((t) => `<span class="term-badge">${esc(t)}</span>`).join('<span class="term-sep" aria-hidden="true">•</span>')}</div>
            <p>${inlineMd(c.summary)}</p>
            <div class="tags">${(c.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
            ${actions.length ? `<div class="course-actions">${actions.map(([k, label, ic, kind]) =>
              `<a class="course-btn ${kind}" href="${esc(links[k])}" target="_blank" rel="noopener">${icon(ic)}<span>${label}</span>${icon("external", "ext")}</a>`).join("")}</div>` : ""}
          </div>
        </article>`;
      };

      const draw = () => {
        const list = courses.filter((c) =>
          (!state.year || termYears(c.terms).includes(state.year)) &&
          (!state.level || c.level === state.level) &&
          (!state.tag || (c.tags || []).includes(state.tag)) &&
          (!state.q || norm([c.code, c.title, c.summary, c.role, c.level, c.institution, ...c.terms, ...(c.tags || [])].join(" ")).includes(state.q)));
        $("#result-count").textContent = countLabel(list.length, courses.length, "course");
        grid.innerHTML = list.length ? list.map(card).join("") : emptyState("courses");
      };
      draw();

      // Cards with a course page: the whole card opens it (the title link is stretched over the card).
      // A soft spotlight follows the pointer, and a click plays a short ripple before the page changes.
      grid.addEventListener("pointermove", (e) => {
        const el = e.target.closest(".course-card.linked");
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
      grid.addEventListener("click", (e) => {
        const a = e.target.closest(".course-title-link");
        if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const el = a.closest(".course-card");
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        e.preventDefault();
        const r = el.getBoundingClientRect();
        const ripple = document.createElement("span");
        ripple.className = "card-ripple";
        const x = e.clientX ? e.clientX - r.left : r.width / 2, y = e.clientY ? e.clientY - r.top : r.height / 2;
        ripple.style.left = `${x}px`; ripple.style.top = `${y}px`;
        el.prepend(ripple);   // behind the card content
        el.classList.add("opening");
        setTimeout(() => { location.href = a.href; }, 320);
      });
      // Coming back with the browser's Back button can restore the page mid-animation: reset it.
      addEventListener("pageshow", () => $$(".course-card.opening").forEach((el) => { el.classList.remove("opening"); el.querySelector(".card-ripple")?.remove(); }));
    } catch (err) { showError(grid, err); }
  }

  /** Teaching philosophy and course policies as collapsible panels (data/teaching.json). */
  async function renderApproach() {
    const wrap = $("#approach");
    if (!wrap) return;
    try {
      const t = await loadJSON("data/teaching.json");
      const panel = (title, sub, intro, points) => `
        <details class="card approach-item">
          <summary><span><span class="approach-title">${esc(title)}</span>${sub ? `<span class="approach-sub">${esc(sub)}</span>` : ""}</span>${icon("chevron")}</summary>
          <div class="approach-body">
            ${intro ? `<p>${inlineMd(intro)}</p>` : ""}
            <ul>${(points || []).map((p) => `<li>${inlineMd(p)}</li>`).join("")}</ul>
          </div>
        </details>`;
      // Two parallel columns, each with a title, a short intro and its collapsible panels.
      const column = (key, sec, list) => {
        if (!sec) return;
        if (sec.title) $(`#${key}-title`).textContent = sec.title;
        $(`#${key}-intro`).innerHTML = sec.intro ? inlineMd(sec.intro) : "";
        $(`#${key}`).innerHTML = (list || []).map((p) => panel(p.title, "", p.intro, p.points)).join("");
      };
      column("philosophy", t.philosophy, t.philosophy?.principles);
      column("policies", t.policies, t.policies?.items);
      wrap.hidden = false;
    } catch (err) { /* the section simply stays hidden */ }
  }

  function renderMentoring(items) {
    const wrap = $("#mentoring");
    if (!wrap || !items.length) return;
    const span = (t) => (t.length > 1 ? `${t[0]} – ${t[t.length - 1]}` : t[0] || "");
    $("#mentor-list").innerHTML = items.map((m) => `
      <li><strong>${esc(m.title)}</strong>
        <span class="mentor-meta">${[m.institution, span(m.terms)].filter(Boolean).map(esc).join(" · ")}</span>
        <span class="mentor-what">${inlineMd(m.summary || "")}</span></li>`).join("");
    wrap.hidden = false;
  }

  /* ==================================================================
     PAGE: Publications
     ================================================================== */
  function highlightAuthors(authors, names) {
    const mine = (names || []).map(norm);
    return (authors || [])
      .map((a) => {
        const clean = a.replace(/[*†‡#]+$/, "");
        const isMe = mine.includes(norm(clean));
        return isMe ? `<span class="me">${esc(a)}</span>` : esc(a);
      })
      .join(", ");
  }

  /** Numeric years sort normally; text years such as "In Preparation" sort first. */
  const yearKey = (p) => (typeof p.year === "number" ? p.year : 9999);

  async function renderPublications(profile) {
    const wrap = $("#pubs-list");
    try {
      const pubs = (await loadJSON("data/publications.json")).slice().sort((a, b) => yearKey(b) - yearKey(a) || (b.month || 0) - (a.month || 0));
      const state = { q: "", year: "", type: "" };
      const yearSel = $("#year-filter");
      const typeSel = $("#type-filter");
      fillSelect(yearSel, unique(pubs.map((p) => String(p.year))), "All years");
      fillSelect(typeSel, unique(pubs.map((p) => p.type)), "All types");
      yearSel.addEventListener("change", () => { state.year = yearSel.value; draw(); });
      typeSel.addEventListener("change", () => { state.type = typeSel.value; draw(); });
      $("#search").addEventListener("input", debounce((e) => { state.q = norm(e.target.value.trim()); draw(); }));

      const item = (p, i) => {
        const id = `pub-${pubs.indexOf(p)}`;
        return `
        <article class="card pub filter-item" style="animation-delay:${Math.min(i, 8) * 40}ms">
          <div class="pub-top">${badge(p.type)}${p.award ? `<span class="badge award">★ ${esc(p.award)}</span>` : ""}</div>
          <h3 class="pub-title">${p.links?.doi || p.links?.pdf ? `<a href="${esc(p.links.doi ? (/^https?:/.test(p.links.doi) ? p.links.doi : `https://doi.org/${p.links.doi}`) : p.links.pdf)}" target="_blank" rel="noopener" style="color:inherit">${esc(p.title)}</a>` : esc(p.title)}</h3>
          <p class="pub-authors">${highlightAuthors(p.authors, profile.authorNames)}</p>
          <p class="pub-venue">${esc(p.venue)}${p.volume ? `, ${esc(p.volume)}` : ""}${p.pages ? `, ${esc(p.pages)}` : ""}${typeof p.year === "number" ? ` (${p.year})` : ""}</p>
          <div class="pill-links">
            ${linkPills(p.links, ["pdf", "doi", "preprint", "code", "data", "osf", "poster", "slides", "video"])}
            ${p.abstract ? `<button type="button" class="pill-link" data-drawer="${id}-abs" aria-expanded="false">${icon("abstract")}Abstract</button>` : ""}
            ${p.bibtex ? `<button type="button" class="pill-link" data-drawer="${id}-bib" aria-expanded="false">${icon("bibtex")}BibTeX</button>` : ""}
          </div>
          ${p.abstract ? `<div class="drawer" id="${id}-abs"><div><div class="drawer-inner"><p>${inlineMd(p.abstract)}</p></div></div></div>` : ""}
          ${p.bibtex ? `<div class="drawer" id="${id}-bib"><div><div class="drawer-inner"><button type="button" class="copy-btn" data-copy="${id}-bibtext">Copy</button><pre id="${id}-bibtext">${esc(p.bibtex)}</pre></div></div></div>` : ""}
        </article>`;
      };

      const draw = () => {
        const list = pubs.filter((p) =>
          (!state.year || String(p.year) === state.year) &&
          (!state.type || p.type === state.type) &&
          (!state.q || norm([p.title, p.venue, p.abstract, p.type, p.award, ...(p.authors || []), ...(p.keywords || [])].join(" ")).includes(state.q)));
        $("#result-count").textContent = countLabel(list.length, pubs.length, "publication");
        if (!list.length) { wrap.innerHTML = emptyState("publications"); return; }
        let idx = 0;
        wrap.innerHTML = unique(list.map((p) => p.year)).map((y) => `
          <section class="pub-year">
            <div class="pub-year-label${typeof y === "number" ? "" : " text"}">${esc(y)}</div>
            <div class="pub-list">${list.filter((p) => p.year === y).map((p) => item(p, idx++)).join("")}</div>
          </section>`).join("");
      };

      wrap.addEventListener("click", async (e) => {
        const toggle = e.target.closest("[data-drawer]");
        if (toggle) {
          const drawer = document.getElementById(toggle.dataset.drawer);
          const open = !drawer.classList.contains("open");
          drawer.classList.toggle("open", open);
          toggle.setAttribute("aria-expanded", String(open));
          return;
        }
        const copy = e.target.closest("[data-copy]");
        if (copy) {
          const text = document.getElementById(copy.dataset.copy).textContent;
          try {
            await navigator.clipboard.writeText(text);
            copy.textContent = "Copied ✓";
          } catch (_) {
            const range = document.createRange();
            range.selectNodeContents(document.getElementById(copy.dataset.copy));
            const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
            copy.textContent = "Press ⌘/Ctrl+C";
          }
          setTimeout(() => (copy.textContent = "Copy"), 1800);
        }
      });
      draw();
    } catch (err) { showError(wrap, err); }
  }

  /* ==================================================================
     PAGE: Blog index (blogs.html)
     Posts are pre-rendered by Quarto into blogs/<slug>/index.html;
     data/blogs.json is generated on every render (see blogs/_blog_template/README.md).
     ================================================================== */
  const fmtReadTime = (rt) => (rt == null || rt === "" ? "" : /min/.test(String(rt)) ? String(rt) : `${rt} min read`);
  const postHref = (slug) => at(`blogs/${encodeURIComponent(slug)}/`);
  const byDateDesc = (a, b) => parseDate(b.date || "0").t - parseDate(a.date || "0").t;

  async function renderBlogs() {
    // Old links were blogs.html?post=<slug>; posts now have their own pages.
    const legacy = new URLSearchParams(location.search).get("post");
    if (legacy && /^[A-Za-z0-9._-]+$/.test(legacy)) { location.replace(postHref(legacy)); return; }

    const grid = $("#posts-grid");
    try {
      const posts = (await loadJSON("data/blogs.json", { keepDrafts: true })).slice().sort(byDateDesc);
      const state = { q: "", cat: "" };
      const cats = unique(posts.map((p) => p.category));
      const counts = { __all: posts.length };
      cats.forEach((c) => (counts[c] = posts.filter((p) => p.category === c).length));
      chipGroup($("#cat-filter"), cats, (v) => { state.cat = v; draw(); }, { counts });
      $("#search").addEventListener("input", debounce((e) => { state.q = norm(e.target.value.trim()); draw(); }));

      const card = (p, i, featured) => p.draft
        ? `
        <div class="card post-card draft-card filter-item" style="animation-delay:${Math.min(i, 8) * 45}ms">
          <div class="post-meta">${badge(p.category)}<span class="badge plain draft-badge">Coming soon</span></div>
          <h3>${esc(p.title)}</h3>
          <p>Still being written.</p>
        </div>`
        : `
        <a class="card hoverable post-card filter-item${featured ? " featured" : ""}" href="${postHref(p.slug)}" style="animation-delay:${Math.min(i, 8) * 45}ms">
          <div class="post-meta">${badge(p.category)}<span>${fmtDate(p.date, true)}</span>${p.readTime ? `<span class="dot"></span><span>${esc(fmtReadTime(p.readTime))}</span>` : ""}</div>
          <h3>${esc(p.title)}</h3>
          <p>${inlineMd(p.summary)}</p>
          <span class="read-link">Read article ${icon("arrowRight")}</span>
        </a>`;

      const draw = () => {
        const list = posts.filter((p) =>
          (!state.cat || p.category === state.cat) &&
          (!state.q || norm([p.title, p.summary, p.category, ...(p.tags || [])].join(" ")).includes(state.q)));
        $("#result-count").textContent = countLabel(list.length, posts.length, "post");
        const featuredSlug = !state.cat && !state.q ? list.find((p) => !p.draft)?.slug : null;
        // Published posts first, drafts (placeholders) after them.
        const ordered = [...list.filter((p) => !p.draft), ...list.filter((p) => p.draft)];
        grid.innerHTML = ordered.length ? ordered.map((p, i) => card(p, i, p.slug === featuredSlug)).join("") : emptyState("posts");
      };
      draw();
    } catch (err) { showError(grid, err); }
  }

  /* ==================================================================
     PAGE: Playground (games, tools, art and other side projects)
     One entry per card in data/playground.json, shown in the order of the file:
       title, category, date (for reference, not shown), cover (16:9 image), summary, tags,
       href: a page on this site ("playground/<name>/") or a full URL (opens in a new tab).
     The category chips come from the entries; "draft": true hides an entry.
     ================================================================== */
  const PLAY_ICONS = { games: "play", recordings: "play" }; // icon shown over the cover; others get an arrow

  async function renderPlayground() {
    const grid = $("#playground-grid");
    try {
      const items = await loadJSON("data/playground.json");
      const state = { q: "", cat: "" };
      const cats = unique(items.map((p) => p.category));
      const counts = { __all: items.length };
      cats.forEach((c) => (counts[c] = items.filter((p) => p.category === c).length));
      chipGroup($("#category-filter"), cats, (v) => { state.cat = v; draw(); }, { counts });
      $("#search").addEventListener("input", debounce((e) => { state.q = norm(e.target.value.trim()); draw(); }));

      const card = (p, i) => `
        <a class="card hoverable project-card play-card filter-item" href="${esc(at(p.href))}"${/^https?:/.test(p.href) ? ' target="_blank" rel="noopener"' : ""} style="animation-delay:${Math.min(i, 8) * 45}ms">
          <div class="project-thumb">
            ${p.cover ? `<img src="${esc(at(p.cover))}" alt="" loading="lazy">` : ""}
            ${badge(p.category)}
            <span class="play-open" aria-hidden="true">${icon(PLAY_ICONS[norm(p.category)] || "arrowRight")}</span>
          </div>
          <div class="card-body">
            <h3>${esc(p.title)}</h3>
            <p>${inlineMd(p.summary)}</p>
            <div class="tags">${(p.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
          </div>
        </a>`;

      const draw = () => {
        const list = items.filter((p) =>
          (!state.cat || p.category === state.cat) &&
          (!state.q || norm([p.title, p.summary, p.category, ...(p.tags || [])].join(" ")).includes(state.q)));
        $("#result-count").textContent = countLabel(list.length, items.length, "project");
        grid.innerHTML = list.length ? list.map(card).join("") : emptyState("projects");
      };
      draw();
    } catch (err) { showError(grid, err); }
  }

  /* ==================================================================
     PAGE: Blog post (blogs/<slug>/index.html, rendered by Quarto)
     The article itself is static HTML; this adds the meta line,
     previous/next links, comments and the reading-progress bar.
     ================================================================== */
  async function renderPost() {
    const reader = $("#reader");
    if (!reader) return;
    const slug = reader.dataset.slug;
    const isDraft = reader.dataset.draft === "true";

    const meta = $("#post-header .post-meta");
    if (meta) {
      const { category, date, readtime } = meta.dataset;
      const bits = [badge(category)];
      if (isDraft) bits.push('<span class="badge plain draft-badge">Draft</span>');
      if (date) bits.push(`<span>${fmtDate(date, true)}</span>`);
      if (readtime && !isDraft) bits.push(`<span class="dot"></span><span>${esc(fmtReadTime(readtime))}</span>`);
      meta.innerHTML = bits.join("");
    }

    try {
      const sorted = (await loadJSON("data/blogs.json")).slice().sort(byDateDesc);
      const pos = sorted.findIndex((p) => p.slug === slug);
      if (pos !== -1) {
        const newer = sorted[pos - 1];
        const older = sorted[pos + 1];
        $("#post-nav").innerHTML = `
          <div>${older ? `<a class="back-link" href="${postHref(older.slug)}">${icon("arrowLeft")}${esc(older.title)}</a>` : ""}</div>
          <div>${newer ? `<a class="back-link" href="${postHref(newer.slug)}">${esc(newer.title)}${icon("arrowRight")}</a>` : ""}</div>`;
      }
    } catch (err) { console.error(err); }

    if (!isDraft) loadComments(slug);

    const bar = $(".reader-progress");
    const onScroll = () => {
      const rect = reader.getBoundingClientRect();
      const total = reader.offsetHeight - window.innerHeight;
      bar.style.width = `${Math.min(100, Math.max(0, (-rect.top / Math.max(total, 1)) * 100))}%`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Contents: highlight the section being read (the last heading above the upper third of the screen)
    const tocLinks = $$(".post-toc a[href^='#']");
    if (tocLinks.length) {
      const targets = tocLinks
        .map((a) => ({ a, el: document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1))) }))
        .filter((t) => t.el);
      let ticking = false;
      const spy = () => {
        ticking = false;
        const line = window.innerHeight / 3;
        let current = null;
        for (const t of targets) if (t.el.getBoundingClientRect().top <= line) current = t;
        tocLinks.forEach((a) => a.classList.toggle("active", !!current && a === current.a));
      };
      window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
      spy();
    }

    // Prompt boxes (::: {.prompt}): a copy icon in the top-right corner, as on GitHub code blocks
    $$(".prose .prompt").forEach((box) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "prompt-copy";
      btn.setAttribute("aria-label", "Copy prompt");
      btn.title = "Copy";
      btn.innerHTML = icon("copy");
      btn.addEventListener("click", async () => {
        // Plain text as typed: paragraphs apart by a blank line, list items as "- " lines (indented when nested)
        const flat = (el) => el.textContent.replace(/\s+/g, " ").trim();
        const list = (ul, depth) => [...ul.children].map((li) => {
          const own = [...li.childNodes].filter((n) => !(n.nodeType === 1 && /^(UL|OL)$/.test(n.tagName)));
          const line = "  ".repeat(depth) + "- " + own.map((n) => n.textContent).join(" ").replace(/\s+/g, " ").trim();
          const sub = [...li.children].filter((c) => /^(UL|OL)$/.test(c.tagName)).map((c) => list(c, depth + 1));
          return [line, ...sub].join("\n");
        }).join("\n");
        const text = [...box.children]
          .filter((c) => !c.classList.contains("prompt-copy"))
          .map((c) => (/^(UL|OL)$/.test(c.tagName) ? list(c, 0) : flat(c)))
          .filter(Boolean).join("\n\n");
        let ok = true;
        try { await navigator.clipboard.writeText(text); }
        catch {
          const ta = Object.assign(document.createElement("textarea"), { value: text });
          document.body.appendChild(ta); ta.select();
          ok = document.execCommand("copy"); ta.remove();
        }
        if (!ok) return;
        btn.innerHTML = icon("check");
        btn.classList.add("copied");
        btn.setAttribute("aria-label", "Copied");
        clearTimeout(btn._t);
        btn._t = setTimeout(() => {
          btn.innerHTML = icon("copy");
          btn.classList.remove("copied");
          btn.setAttribute("aria-label", "Copy prompt");
        }, 1600);
      });
      box.appendChild(btn);
    });
  }

  /* ==================================================================
     PAGE: CV
     ================================================================== */
  async function renderCV(profile) {
    // Tabs
    const tabs = $$(".tab");
    const panels = { html: $("#cv-html"), pdf: $("#cv-pdf") };
    const select = (name) => {
      tabs.forEach((t) => t.setAttribute("aria-selected", String(t.dataset.tab === name)));
      Object.entries(panels).forEach(([k, el]) => (el.hidden = k !== name));
      if (name === "pdf") {
        const frame = $("#pdf-frame");
        if (!frame.getAttribute("src")) frame.setAttribute("src", frame.dataset.src);
      }
      history.replaceState(null, "", name === "pdf" ? "#pdf" : location.pathname + location.search);
    };
    tabs.forEach((t) => t.addEventListener("click", () => select(t.dataset.tab)));
    $(".tabs").addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      const i = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      next.focus(); select(next.dataset.tab);
    });
    select(location.hash === "#pdf" ? "pdf" : "html");

    const host = $("#cv-sections");
    try {
      const cv = await loadJSON("data/cv.json");
      const pdf = cv.pdf || "assets/CV.pdf";
      $$("[data-cv-pdf]").forEach((a) => (a.href = pdf));
      $("#pdf-frame").dataset.src = `${pdf}#view=FitH`;
      if (location.hash === "#pdf") $("#pdf-frame").setAttribute("src", `${pdf}#view=FitH`);

      const contact = [
        profile.location && `<span>${icon("pin")}${esc(profile.location)}</span>`,
        profile.links?.email && `<a href="mailto:${esc(profile.links.email.replace(/^mailto:/, ""))}">${icon("email")}${esc(profile.links.email.replace(/^mailto:/, ""))}</a>`,
        profile.links?.website && `<a href="${esc(profile.links.website)}">${icon("website")}${esc(profile.links.website.replace(/^https?:\/\//, ""))}</a>`,
        profile.links?.github && `<a href="${esc(profile.links.github)}" target="_blank" rel="noopener">${icon("github")}GitHub</a>`,
        profile.links?.scholar && `<a href="${esc(profile.links.scholar)}" target="_blank" rel="noopener">${icon("scholar")}Scholar</a>`,
      ].filter(Boolean).join("");
      $("#cv-header").innerHTML = `
        <img src="${esc(profile.portrait)}" alt="">
        <div>
          <h2>${esc(profile.name)}</h2>
          <p>${esc(profile.title)} · ${esc(profile.affiliation)}</p>
          <div class="cv-contact">${contact}</div>
        </div>`;
      if (cv.updated) $("#cv-updated").textContent = `Last updated ${fmtDate(cv.updated, true)}.`;

      let pubs = [];
      if ((cv.sections || []).some((s) => s.source === "publications")) {
        pubs = (await loadJSON("data/publications.json").catch(() => [])).slice().sort((a, b) => yearKey(b) - yearKey(a));
      }

      const entry = (e) => `
        <div class="cv-entry">
          <div class="cv-when">${esc(e.when || "")}</div>
          <div class="cv-what">
            <strong>${e.url ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.title)}</a>` : esc(e.title)}</strong>
            ${e.where ? `<div class="where">${inlineMd(e.where)}</div>` : ""}
            ${e.amount ? `<div class="amount">${esc(e.amount)}</div>` : ""}
            ${e.detail ? `<div class="detail">${inlineMd(e.detail)}</div>` : ""}
          </div>
        </div>`;

      host.innerHTML = (cv.sections || []).filter((s) => s.source || (s.entries || []).length).map((s) => {
        let entries = s.entries || [];
        let rendered;
        if (s.source === "publications") {
          rendered = pubs.map((p) => `
            <div class="cv-entry">
              <div class="cv-when">${esc(p.year)}</div>
              <div class="cv-what">
                <strong>${esc(p.title)}</strong>
                <div class="where">${highlightAuthors(p.authors, profile.authorNames).replace(/class="me"/g, 'class="me" style="text-decoration:none"')}</div>
                <div class="detail"><em>${esc(p.venue)}</em>${p.award ? ` · ★ ${esc(p.award)}` : ""}</div>
              </div>
            </div>`).join("");
          entries = pubs;
        } else {
          rendered = entries.map(entry).join("");
        }
        return `
          <details class="card cv-section reveal"${s.open === false ? "" : " open"}>
            <summary><span>${esc(s.title)}<span class="count">${entries.length}</span></span>${icon("chevron")}</summary>
            <div class="cv-entries">${rendered || '<p class="detail">Nothing listed yet.</p>'}</div>
          </details>`;
      }).join("");

      const toggleAll = $("#cv-toggle-all");
      const sync = () => {
        const all = $$(".cv-section", host);
        toggleAll.textContent = all.every((d) => d.open) ? "Collapse all" : "Expand all";
      };
      toggleAll.addEventListener("click", () => {
        const all = $$(".cv-section", host);
        const open = !all.every((d) => d.open);
        all.forEach((d) => (d.open = open));
        sync();
      });
      host.addEventListener("toggle", sync, true);
      sync();
      observeReveals();
    } catch (err) { showError(host, err); }
  }

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */
  const RENDERERS = {
    home: renderHome,
    projects: renderProjects,
    courses: renderCourses,
    publications: renderPublications,
    blogs: renderBlogs,
    post: renderPost,
    playground: renderPlayground,
    cv: renderCV,
  };

  async function boot() {
    let profile;
    try {
      profile = await loadJSON("data/profile.json");
    } catch (err) {
      profile = { name: "Academic Homepage", affiliation: "", links: {} };
      renderHeader(profile);
      renderFooter(profile);
      showError($("main"), err);
      return;
    }
    renderHeader(profile);
    renderFooter(profile);
    observeReveals();
    const page = document.body.dataset.page;
    if (RENDERERS[page]) await RENDERERS[page](profile);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
