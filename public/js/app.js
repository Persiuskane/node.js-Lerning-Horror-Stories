/**
 * app.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Page controllers.
 * Reads the current page from <body data-page="..."> and runs the matching
 * initialiser.  All data comes from HauntedAPI (backend.js) and all DOM
 * work goes through HauntedDOM (dom.js).
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

// Shortcuts to the two other modules
const API = window.HauntedAPI;
const DOM = window.HauntedDOM;

// ─── SHARED INIT (runs on every page) ────────────────────────────────────────

function sharedInit() {
  DOM.activateNav();
  DOM.initMobileNav();
  DOM.initScrollReveal();
  DOM.initAmbientParticles();
  DOM.initCursorGlow();
}

// ─── HOME PAGE ───────────────────────────────────────────────────────────────

async function initHome() {
  const grid = DOM.qs("#featured-grid");
  if (!grid) return;

  DOM.showLoader(grid);

  try {
    const featured = await API.fetchFeaturedEncounters();
    DOM.renderEncounterCards(grid, featured, true);
  } catch (err) {
    DOM.showError(grid, "The spirits are silent tonight. Try again later.");
    console.error(err);
  }

  // Animated headline character-by-character reveal
  const headline = DOM.qs(".hero-headline");
  if (headline) {
    const text = headline.textContent;
    headline.innerHTML = text
      .split("")
      .map((ch) =>
        ch === " "
          ? " "
          : `<span class="char" style="animation-delay:${Math.random() * 1.2}s">${ch}</span>`,
      )
      .join("");
  }
}

// ─── ENCOUNTERS PAGE ─────────────────────────────────────────────────────────

async function initEncounters() {
  const grid = DOM.qs("#encounters-grid");
  const filterForm = DOM.qs("#filter-form");
  const categorySelect = DOM.qs("#filter-category");
  const locationInput = DOM.qs("#filter-location");
  const searchInput = DOM.qs("#filter-search");
  const detailPane = DOM.qs("#detail-pane");
  const listPane = DOM.qs("#list-pane");
  const countEl = DOM.qs("#result-count");

  if (!grid) return;

  // Check if URL contains ?id= for a detail view
  const params = new URLSearchParams(window.location.search);
  const encounterId = params.get("id");

  if (encounterId && detailPane && listPane) {
    listPane.hidden = true;
    detailPane.hidden = false;
    DOM.showLoader(detailPane);
    try {
      const enc = await API.fetchEncounterById(encounterId);
      if (enc) {
        DOM.renderEncounterDetail(detailPane, enc);
        document.title = enc.title + " — Haunted Whispers";
      } else {
        DOM.showError(
          detailPane,
          "This encounter could not be found. Perhaps it never existed.",
        );
      }
    } catch (err) {
      DOM.showError(detailPane, "The record is beyond reach.");
      console.error(err);
    }
    return;
  }

  // ── Populate category filter ───────────────────────────────────────────────
  try {
    const cats = await API.fetchCategories();
    DOM.populateCategoryFilter(categorySelect, cats);
  } catch (_) {
    /* non-critical */
  }

  // ── Load encounters ────────────────────────────────────────────────────────
  async function loadEncounters() {
    DOM.showLoader(grid);

    const filters = {
      category: categorySelect ? categorySelect.value : "all",
      location: locationInput ? locationInput.value : "",
      search: searchInput ? searchInput.value : "",
    };

    try {
      const data = await API.fetchEncounters(filters);
      DOM.renderEncounterCards(grid, data);
      if (countEl) {
        countEl.textContent =
          data.length === 0
            ? "No whispers found"
            : `${data.length} whisper${data.length !== 1 ? "s" : ""} found`;
      }
    } catch (err) {
      DOM.showError(grid, "The archive is sealed. Return at midnight.");
      console.error(err);
    }
  }

  // Initial load
  await loadEncounters();

  // ── Filter events ──────────────────────────────────────────────────────────
  if (filterForm) {
    filterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      loadEncounters();
    });
  }

  // Live search on each keyup (debounced)
  let debounceTimer;
  function debounceLoad() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(loadEncounters, 350);
  }

  if (searchInput) searchInput.addEventListener("input", debounceLoad);
  if (categorySelect) categorySelect.addEventListener("change", loadEncounters);

  // Reset button
  const resetBtn = DOM.qs("#filter-reset");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (categorySelect) categorySelect.value = "all";
      if (locationInput) locationInput.value = "";
      if (searchInput) searchInput.value = "";
      loadEncounters();
    });
  }
}

// ─── SUBMIT PAGE ─────────────────────────────────────────────────────────────

function initSubmit() {
  const form = DOM.qs("#submit-form");
  const statusBox = DOM.qs("#submit-status");
  const submitBtn = DOM.qs("#submit-btn");

  if (!form) return;

  // Populate today's date as default
  const dateInput = DOM.qs('[name="date"]', form);
  if (dateInput) {
    dateInput.max = new Date().toISOString().split("T")[0];
  }

  // Character counter for details textarea
  const detailsTextarea = DOM.qs('[name="details"]', form);
  const charCount = DOM.qs("#details-count");
  if (detailsTextarea && charCount) {
    detailsTextarea.addEventListener("input", () => {
      const len = detailsTextarea.value.length;
      charCount.textContent = `${len} / 2000`;
      charCount.classList.toggle("count-warn", len > 1800);
    });
  }

  // Remove individual field error on user input
  DOM.qsAll("[name]", form).forEach((field) => {
    field.addEventListener("input", () => {
      field.classList.remove("field-error");
      const msg = field.parentElement.querySelector(".field-error-msg");
      if (msg) msg.remove();
    });
  });

  // Validate fields client-side before sending
  function validate(values) {
    const errors = {};
    if (!values.title) errors.title = "A title is required.";
    if (!values.date) errors.date = "Please provide a date.";
    if (!values.location) errors.location = "Location cannot be empty.";
    if (!values.category || values.category === "")
      errors.category = "Select a category.";
    if (!values.details || values.details.length < 30)
      errors.details =
        "Please describe your encounter (at least 30 characters).";
    if (!values.submitter) errors.submitter = "Your name is required.";
    return errors;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Clear previous errors
    DOM.qsAll(".field-error", form).forEach((el) =>
      el.classList.remove("field-error"),
    );
    DOM.qsAll(".field-error-msg", form).forEach((el) => el.remove());
    if (statusBox) statusBox.setAttribute("hidden", "");

    const values = DOM.getFormValues(form);
    const errors = validate(values);

    if (Object.keys(errors).length > 0) {
      DOM.showFormErrors(form, errors);
      // Scroll to first error
      const firstError = DOM.qs(".field-error", form);
      if (firstError)
        firstError.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    // Disable button while submitting
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Inscribing…";
    }

    try {
      const result = await API.submitEncounter(values);

      if (result.success) {
        DOM.showFormStatus(statusBox, "success", "✦ " + result.message);
        DOM.resetForm(form);
        // Scroll to the status message
        if (statusBox)
          statusBox.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        DOM.showFormStatus(statusBox, "error", result.message);
      }
    } catch (err) {
      DOM.showFormStatus(
        statusBox,
        "error",
        "The submission ritual failed. Please try again.",
      );
      console.error(err);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Inscribe Your Encounter";
      }
    }
  });
}

// ─── ABOUT PAGE ──────────────────────────────────────────────────────────────

function initAbout() {
  // Stagger-reveal the stat numbers
  const stats = DOM.qsAll(".about-stat-num");
  stats.forEach((el, i) => {
    const target = parseInt(el.dataset.target || "0", 10);
    let current = 0;
    const step = Math.ceil(target / 40);
    const delay = i * 200;
    setTimeout(() => {
      const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = current.toLocaleString();
        if (current >= target) clearInterval(timer);
      }, 40);
    }, delay);
  });
}

// ─── 404 PAGE ────────────────────────────────────────────────────────────────

function init404() {
  // Display the path that was not found
  const pathEl = DOM.qs("#not-found-path");
  if (pathEl) {
    pathEl.textContent = window.location.pathname;
  }
}

// ─── ROUTER ──────────────────────────────────────────────────────────────────

const PAGE_INITS = {
  home: initHome,
  encounters: initEncounters,
  submit: initSubmit,
  about: initAbout,
  404: init404,
};

document.addEventListener("DOMContentLoaded", () => {
  sharedInit();

  const page = document.body.dataset.page;
  const init = PAGE_INITS[page];
  if (init) {
    init().catch(console.error);
  }
});
