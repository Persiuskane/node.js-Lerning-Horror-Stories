/**
 * dom.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Pure DOM-manipulation helpers.
 * No data-fetching logic lives here — only functions that receive data and
 * build / update the DOM.  Import order in HTML: backend.js → dom.js → app.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

// ─── UTILITY ─────────────────────────────────────────────────────────────────

/** Safely query a selector; returns null without throwing if not found. */
function qs(selector, scope = document) {
  return scope.querySelector(selector);
}

/** Query all matching elements as a real Array. */
function qsAll(selector, scope = document) {
  return Array.from(scope.querySelectorAll(selector));
}

/** Create an element, assign classes and innerHTML in one call. */
function createElement(tag, classes = [], html = "") {
  const el = document.createElement(tag);
  if (classes.length) el.classList.add(...classes);
  if (html) el.innerHTML = html;
  return el;
}

/** Format an ISO date string to a readable form. */
function formatDate(iso) {
  if (!iso) return "Unknown date";
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** Truncate text to a word boundary. */
function truncate(text, maxChars = 180) {
  if (!text || text.length <= maxChars) return text;
  return text.slice(0, maxChars).replace(/\s\S*$/, "") + "…";
}

/** Category → human-readable label + colour class. */
const CATEGORY_META = {
  apparition: { label: "Apparition",  cls: "cat-apparition" },
  paranormal: { label: "Paranormal",  cls: "cat-paranormal" },
  creature:   { label: "Creature",    cls: "cat-creature"   },
  sound:      { label: "Sounds",      cls: "cat-sound"      },
  lost:       { label: "Lost",        cls: "cat-lost"       },
};

function getCategoryMeta(cat) {
  return CATEGORY_META[cat] || { label: cat, cls: "cat-default" };
}

// ─── NAV ─────────────────────────────────────────────────────────────────────

/** Highlight the nav link matching the current page. */
function activateNav() {
  const path = window.location.pathname.split("/").pop() || "index.html";
  qsAll(".nav-link").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === path || (path === "" && href === "index.html")) {
      link.classList.add("active");
    }
  });
}

/** Toggle mobile nav drawer. */
function initMobileNav() {
  const toggle = qs(".nav-toggle");
  const nav = qs(".nav-links");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", nav.classList.contains("open"));
  });
}

// ─── LOADING / ERROR STATES ──────────────────────────────────────────────────

function showLoader(container) {
  if (!container) return;
  container.innerHTML = `
    <div class="loader-wrap">
      <div class="loader-symbol">
        <span class="loader-stroke"></span>
        <span class="loader-stroke"></span>
        <span class="loader-stroke"></span>
      </div>
      <p class="loader-text">Consulting the spirit records…</p>
    </div>`;
}

function showError(container, message = "Something went wrong.") {
  if (!container) return;
  container.innerHTML = `
    <div class="state-message error-state">
      <span class="state-icon">⊘</span>
      <p>${message}</p>
    </div>`;
}

function showEmpty(container, message = "No encounters found.") {
  if (!container) return;
  container.innerHTML = `
    <div class="state-message empty-state">
      <span class="state-icon">靈</span>
      <p>${message}</p>
    </div>`;
}

// ─── ENCOUNTER CARDS ─────────────────────────────────────────────────────────

/**
 * Build a single encounter card element.
 * @param {Object} encounter
 * @param {boolean} compact – true for homepage featured strip
 * @returns {HTMLElement}
 */
function buildEncounterCard(encounter, compact = false) {
  const meta = getCategoryMeta(encounter.category);
  const card = createElement("article", compact ? ["card", "card-compact"] : ["card"]);
  card.dataset.id = encounter.id;

  card.innerHTML = `
    <div class="card-inner">
      <header class="card-header">
        <span class="card-category ${meta.cls}">${meta.label}</span>
        ${encounter.featured ? '<span class="card-featured">✦ Featured</span>' : ""}
      </header>
      <h2 class="card-title">${encounter.title}</h2>
      <div class="card-meta">
        <span class="card-date">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 1v1H2a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1h-2V1h-1v1H5V1H4zm0 3h8v1H4V4zM3 7h10v6H3V7z"/></svg>
          ${formatDate(encounter.date)}
        </span>
        <span class="card-location">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1a5 5 0 0 0-5 5c0 3.5 5 9 5 9s5-5.5 5-9a5 5 0 0 0-5-5zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></svg>
          ${encounter.location}
        </span>
      </div>
      <p class="card-excerpt">${truncate(encounter.details, compact ? 120 : 200)}</p>
      <footer class="card-footer">
        <span class="card-submitter">— ${encounter.submitter}</span>
        <a href="encounters.html?id=${encounter.id}" class="card-read-more" aria-label="Read full account of ${encounter.title}">
          Read Account <span aria-hidden="true">→</span>
        </a>
      </footer>
    </div>
    <div class="card-glow" aria-hidden="true"></div>`;

  // Stagger reveal animation
  card.style.setProperty("--card-delay", Math.random() * 0.3 + "s");

  return card;
}

/**
 * Render an array of encounters into a container.
 * @param {HTMLElement} container
 * @param {Array} encounters
 * @param {boolean} compact
 */
function renderEncounterCards(container, encounters, compact = false) {
  if (!container) return;
  container.innerHTML = "";

  if (!encounters || encounters.length === 0) {
    showEmpty(container, "No whispers match your query… perhaps they do not wish to be found.");
    return;
  }

  const fragment = document.createDocumentFragment();
  encounters.forEach((enc, i) => {
    const card = buildEncounterCard(enc, compact);
    card.style.animationDelay = i * 0.08 + "s";
    fragment.appendChild(card);
  });
  container.appendChild(fragment);
}

// ─── FULL ENCOUNTER VIEW ─────────────────────────────────────────────────────

/**
 * Render the full detail view for a single encounter.
 * @param {HTMLElement} container
 * @param {Object} encounter
 */
function renderEncounterDetail(container, encounter) {
  if (!container) return;
  const meta = getCategoryMeta(encounter.category);

  container.innerHTML = `
    <article class="detail-article">
      <nav class="detail-breadcrumb">
        <a href="encounters.html">← All Encounters</a>
      </nav>
      <header class="detail-header">
        <span class="card-category ${meta.cls}">${meta.label}</span>
        <h1 class="detail-title">${encounter.title}</h1>
        <div class="detail-meta-row">
          <span>${formatDate(encounter.date)}</span>
          <span class="meta-sep">·</span>
          <span>${encounter.location}</span>
          <span class="meta-sep">·</span>
          <span>Witnessed by ${encounter.submitter}</span>
        </div>
      </header>
      <div class="detail-divider">
        <span class="divider-char">鬼</span>
      </div>
      <section class="detail-body">
        ${encounter.details
          .split("\n")
          .filter(Boolean)
          .map((p) => `<p>${p}</p>`)
          .join("")}
      </section>
      <footer class="detail-footer">
        <a href="encounters.html" class="btn btn-ghost">← Back to Archives</a>
        <a href="submit.html" class="btn btn-primary">Share Your Encounter</a>
      </footer>
    </article>`;
}

// ─── FILTER BAR ──────────────────────────────────────────────────────────────

/**
 * Populate the category <select> with options fetched from the API.
 * @param {HTMLSelectElement} select
 * @param {Array<string>} categories
 */
function populateCategoryFilter(select, categories) {
  if (!select) return;
  // Keep the "All" option then add each category
  const allOpt = qs('option[value="all"]', select);
  select.innerHTML = "";
  if (allOpt) select.appendChild(allOpt);
  else {
    const opt = document.createElement("option");
    opt.value = "all";
    opt.textContent = "All Categories";
    select.appendChild(opt);
  }
  categories.forEach((cat) => {
    const meta = getCategoryMeta(cat);
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = meta.label;
    select.appendChild(opt);
  });
}

// ─── FORM HELPERS ────────────────────────────────────────────────────────────

/** Return all field values from the submit form as a plain object. */
function getFormValues(form) {
  const data = {};
  qsAll("[name]", form).forEach((el) => {
    data[el.name] = el.value.trim();
  });
  return data;
}

/** Clear all inputs / textareas / selects in a form. */
function resetForm(form) {
  if (!form) return;
  qsAll("input, textarea, select", form).forEach((el) => {
    if (el.type === "checkbox" || el.type === "radio") {
      el.checked = false;
    } else {
      el.value = "";
    }
    el.classList.remove("field-error");
  });
  qsAll(".field-error-msg", form).forEach((el) => el.remove());
}

/** Highlight invalid fields and show inline messages. */
function showFormErrors(form, errors) {
  // errors: { fieldName: "error message" }
  Object.entries(errors).forEach(([name, msg]) => {
    const field = qs(`[name="${name}"]`, form);
    if (!field) return;
    field.classList.add("field-error");
    const existing = field.parentElement.querySelector(".field-error-msg");
    if (!existing) {
      const span = createElement("span", ["field-error-msg"], msg);
      field.after(span);
    }
  });
}

/** Display a full-width form status banner (success or error). */
function showFormStatus(container, type, message) {
  if (!container) return;
  container.className = `form-status form-status-${type}`;
  container.textContent = message;
  container.setAttribute("role", "alert");
  container.removeAttribute("hidden");

  if (type === "success") {
    setTimeout(() => {
      container.setAttribute("hidden", "");
    }, 8000);
  }
}

// ─── SCROLL & AMBIENT FX ────────────────────────────────────────────────────

/** Initialise scroll-reveal for elements with [data-reveal]. */
function initScrollReveal() {
  const els = qsAll("[data-reveal]");
  if (!els.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  els.forEach((el) => observer.observe(el));
}

/** Render a fixed particle / ember layer behind the page. */
function initAmbientParticles() {
  const canvas = qs("#ambient-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let W, H, particles;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function mkParticle() {
    return {
      x: Math.random() * W,
      y: H + 10,
      size: Math.random() * 2 + 0.5,
      speedY: -(Math.random() * 0.4 + 0.2),
      speedX: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.5 + 0.1,
      colour: Math.random() > 0.6 ? "#c0392b" : "#f39c12",
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: 60 }, mkParticle).map((p) => {
      p.y = Math.random() * H; // scatter initial y
      return p;
    });
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach((p, i) => {
      p.x += p.speedX;
      p.y += p.speedY;
      p.alpha -= 0.0008;

      if (p.y < -10 || p.alpha <= 0) {
        particles[i] = mkParticle();
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.colour;
      ctx.globalAlpha = Math.max(p.alpha, 0);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", resize);
  init();
  tick();
}

/** Subtle cursor lantern glow that follows the mouse. */
function initCursorGlow() {
  const glow = qs(".cursor-glow");
  if (!glow) return;
  document.addEventListener("mousemove", (e) => {
    glow.style.transform = `translate(${e.clientX - 150}px, ${e.clientY - 150}px)`;
  });
}

// ─── EXPORT ──────────────────────────────────────────────────────────────────

window.HauntedDOM = {
  qs,
  qsAll,
  createElement,
  formatDate,
  truncate,
  getCategoryMeta,
  activateNav,
  initMobileNav,
  showLoader,
  showError,
  showEmpty,
  buildEncounterCard,
  renderEncounterCards,
  renderEncounterDetail,
  populateCategoryFilter,
  getFormValues,
  resetForm,
  showFormErrors,
  showFormStatus,
  initScrollReveal,
  initAmbientParticles,
  initCursorGlow,
};
