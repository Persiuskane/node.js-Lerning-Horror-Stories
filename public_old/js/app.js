// =========================================================
// SHADOW CONFESSIONS — app.js
// Router, Navigation, Event Wiring, Page Orchestration
// Depends on: data.js and ui.js loaded before this file
// =========================================================

// ========================
// ROUTER
// ========================
const VALID_PAGES = ['home', 'encounters', 'submit', 'about'];

const pages = {
  home:       document.getElementById('page-home'),
  encounters: document.getElementById('page-encounters'),
  submit:     document.getElementById('page-submit'),
  about:      document.getElementById('page-about'),
  notfound:   document.getElementById('page-404')
};

const navLinks = document.querySelectorAll('.nav-links a[data-page]');

function navigate(target, pushState = true) {
  // Hide all pages
  Object.values(pages).forEach(p => p?.classList.remove('active'));

  // Show target (fall back to 404)
  const page = pages[target] || pages.notfound;
  page?.classList.add('active');

  // Update nav active state
  navLinks.forEach(a => {
    a.classList.toggle('active', a.dataset.page === target);
  });

  // Scroll to top
  window.scrollTo(0, 0);

  // Update URL hash
  if (pushState) {
    const hash = target === 'home' ? '#' : `#${target}`;
    history.pushState({ page: target }, '', hash);
  }

  // Per-page side effects
  onPageEnter(target);
}

function onPageEnter(target) {
  if (target === 'home') {
    updateStats(getStats());
    renderHomeRecent(loadEncounters(), handleCardClick);
  }
  if (target === 'encounters') {
    populateLocationFilter(getUniqueRegions());
    applyFiltersAndRender();
  }
}

function handleRoute() {
  const hash  = location.hash.replace('#', '') || 'home';
  const valid = VALID_PAGES.includes(hash) ? hash : 'notfound';
  navigate(valid, false);
}

window.addEventListener('popstate', handleRoute);

// ========================
// NAV LINKS
// ========================
const mobileMenu = initMobileMenu();

navLinks.forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    navigate(a.dataset.page);
    mobileMenu.close();
  });
});

// CTA / data-navigate buttons (hero, features, etc.)
document.querySelectorAll('[data-navigate]').forEach(btn => {
  btn.addEventListener('click', () => navigate(btn.dataset.navigate));
});

// ========================
// CARD CLICK → MODAL
// ========================
function handleCardClick(id) {
  const enc = getEncounterById(id);
  openModal(enc);
}

// ========================
// ENCOUNTERS FILTERS
// ========================
let filterTimeout;

function applyFiltersAndRender() {
  const search   = document.getElementById('filter-search')?.value.toLowerCase() || '';
  const location = document.getElementById('filter-location')?.value || '';
  const sort     = document.getElementById('filter-sort')?.value || 'newest';
  const results  = filterAndSortEncounters({ search, location, sort });
  renderEncountersPage(results, handleCardClick);
}

function onFilterChange() {
  clearTimeout(filterTimeout);
  filterTimeout = setTimeout(applyFiltersAndRender, 200);
}

document.getElementById('filter-search')?.addEventListener('input', onFilterChange);
document.getElementById('filter-location')?.addEventListener('change', onFilterChange);
document.getElementById('filter-sort')?.addEventListener('change', onFilterChange);

document.getElementById('filter-reset')?.addEventListener('click', () => {
  document.getElementById('filter-search').value  = '';
  document.getElementById('filter-location').value = '';
  document.getElementById('filter-sort').value    = 'newest';
  applyFiltersAndRender();
});

// ========================
// SUBMIT FORM
// ========================
document.getElementById('submit-form')?.addEventListener('submit', e => {
  e.preventDefault();
  if (!validateForm()) return;

  addEncounter(getFormValues());
  showSubmitSuccess();
  showToast('Your encounter has been recorded in the shadows...');
});

document.getElementById('submit-another')?.addEventListener('click', resetSubmitForm);

document.getElementById('view-encounters-btn')?.addEventListener('click', () => {
  resetSubmitForm();
  navigate('encounters');
});

// ========================
// INIT
// ========================
function init() {
  setFooterYear();
  initParticles();
  initDrips();
  initModal();
  initFormUI();
  initLoadingScreen();
  handleRoute();
}

init();
