// =========================================================
// SHADOW CONFESSIONS — ui.js
// DOM Manipulation: rendering, modal, toast, form, particles
// =========================================================

// ========================
// UTILITY
// ========================
function formatDate(dateStr) {
  try {
    return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-GB', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
  } catch { return dateStr; }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ========================
// ENCOUNTER CARD TEMPLATE
// ========================
function buildEncounterCard(enc, index, clickHandler) {
  const card = document.createElement('div');
  card.className = 'encounter-card corner-box';
  card.style.animationDelay = `${index * 0.07}s`;
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.innerHTML = `
    <div class="corner-br"></div><div class="corner-bl"></div>
    <div class="card-cn-watermark">恐怖</div>
    <div class="card-header">
      <h3 class="card-title">${escapeHtml(enc.title)}</h3>
      <div class="card-meta">
        <span><span class="meta-icon">📅</span> ${formatDate(enc.date)}</span>
        <span><span class="meta-icon">📍</span> ${escapeHtml(enc.location)}</span>
      </div>
    </div>
    <div class="card-body">
      <p class="card-excerpt">${escapeHtml(enc.details)}</p>
    </div>
    <div class="card-footer">
      <span class="card-submitter">— ${escapeHtml(enc.submitter)}</span>
      <button class="btn btn-ghost">Read →</button>
    </div>
  `;

  card.addEventListener('click', () => clickHandler(enc.id));
  card.addEventListener('keypress', e => { if (e.key === 'Enter') clickHandler(enc.id); });
  card.querySelector('.btn-ghost').addEventListener('click', e => {
    e.stopPropagation();
    clickHandler(enc.id);
  });
  return card;
}

// ========================
// ENCOUNTERS GRID
// ========================
function renderEncountersGrid(encounters, gridEl, onCardClick) {
  if (!gridEl) return;

  if (encounters.length === 0) {
    gridEl.innerHTML = `
      <div class="no-results">
        <span class="no-results-cn">无</span>
        <p>No Encounters Found</p>
      </div>`;
    return;
  }

  gridEl.innerHTML = '';
  encounters.forEach((enc, i) => {
    gridEl.appendChild(buildEncounterCard(enc, i, onCardClick));
  });
}

// ========================
// HOME: RECENT ENCOUNTERS
// ========================
function renderHomeRecent(encounters, onCardClick) {
  const grid = document.getElementById('home-recent-grid');
  renderEncountersGrid(encounters.slice(0, 3), grid, onCardClick);
}

// ========================
// ENCOUNTERS PAGE
// ========================
function renderEncountersPage(encounters, onCardClick) {
  const grid = document.getElementById('encounters-grid');
  const countEl = document.getElementById('encounter-count');
  if (countEl) countEl.textContent = `${encounters.length} encounter${encounters.length !== 1 ? 's' : ''}`;
  renderEncountersGrid(encounters, grid, onCardClick);
}

// ========================
// LOCATION FILTER POPULATE
// ========================
function populateLocationFilter(regions) {
  const sel = document.getElementById('filter-location');
  if (!sel || sel.dataset.populated) return;
  regions.forEach(r => {
    const opt = document.createElement('option');
    opt.value = r;
    opt.textContent = r;
    sel.appendChild(opt);
  });
  sel.dataset.populated = 'true';
}

// ========================
// STATS BAR
// ========================
function updateStats(stats) {
  const countEl = document.getElementById('stat-count');
  const locEl = document.getElementById('stat-locations');
  if (countEl) countEl.textContent = stats.total;
  if (locEl)   locEl.textContent   = stats.regions;
}

// ========================
// MODAL
// ========================
function openModal(enc) {
  if (!enc) return;
  document.getElementById('modal-title').textContent    = enc.title;
  document.getElementById('modal-date').textContent     = formatDate(enc.date);
  document.getElementById('modal-location').textContent = enc.location;
  document.getElementById('modal-details').textContent  = enc.details;
  document.getElementById('modal-submitter').textContent = enc.submitter;

  const overlay = document.getElementById('modal-overlay');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

function initModal() {
  document.getElementById('modal-close')?.addEventListener('click', closeModal);
  document.getElementById('modal-overlay')?.addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });
  // expose for inline onclick in HTML (modal footer close btn)
  window.closeModal = closeModal;
}

// ========================
// TOAST
// ========================
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}

// ========================
// SUBMIT FORM
// ========================
function validateForm() {
  const fields = [
    { id: 'f-title',    errorId: 'e-title',    msg: 'A title is required',             min: 3  },
    { id: 'f-date',     errorId: 'e-date',     msg: 'Please select a date'                     },
    { id: 'f-location', errorId: 'e-location', msg: 'Location is required',            min: 2  },
    { id: 'f-details',  errorId: 'e-details',  msg: 'Please describe your encounter',  min: 30 },
    { id: 'f-name',     errorId: 'e-name',     msg: 'Your name is required',           min: 2  }
  ];

  let valid = true;
  fields.forEach(f => {
    const input  = document.getElementById(f.id);
    const errEl  = document.getElementById(f.errorId);
    const val    = input.value.trim();
    const tooShort = f.min && val.length < f.min;
    const isInvalid = !val || tooShort;

    if (isInvalid) {
      input.classList.add('error');
      if (errEl) {
        errEl.textContent = tooShort ? `Must be at least ${f.min} characters` : f.msg;
        errEl.classList.add('show');
      }
      valid = false;
    } else {
      input.classList.remove('error');
      if (errEl) errEl.classList.remove('show');
    }
  });

  // Future date check
  const dateInput = document.getElementById('f-date');
  const errDate   = document.getElementById('e-date');
  if (dateInput?.value) {
    if (new Date(dateInput.value) > new Date()) {
      dateInput.classList.add('error');
      if (errDate) { errDate.textContent = 'Date cannot be in the future'; errDate.classList.add('show'); }
      valid = false;
    }
  }

  return valid;
}

function getFormValues() {
  return {
    title:     document.getElementById('f-title').value.trim(),
    date:      document.getElementById('f-date').value,
    location:  document.getElementById('f-location').value.trim(),
    details:   document.getElementById('f-details').value.trim(),
    submitter: document.getElementById('f-name').value.trim()
  };
}

function showSubmitSuccess() {
  document.getElementById('form-wrap-content')?.classList.add('hidden');
  document.getElementById('submit-success')?.classList.add('show');
}

function resetSubmitForm() {
  document.getElementById('submit-form')?.reset();
  document.getElementById('form-wrap-content')?.classList.remove('hidden');
  document.getElementById('submit-success')?.classList.remove('show');
  updateCharCounter();
}

function updateCharCounter() {
  const detailsInput = document.getElementById('f-details');
  const charCounter  = document.getElementById('char-count');
  const MAX_CHARS    = 2000;
  if (!detailsInput || !charCounter) return;
  const len = detailsInput.value.length;
  charCounter.textContent = `${len} / ${MAX_CHARS}`;
  charCounter.classList.toggle('warn', len > MAX_CHARS * 0.85);
  if (len > MAX_CHARS) detailsInput.value = detailsInput.value.slice(0, MAX_CHARS);
}

function initFormUI() {
  document.getElementById('f-details')?.addEventListener('input', updateCharCounter);

  // Set max date to today
  const dateInput = document.getElementById('f-date');
  if (dateInput) dateInput.max = new Date().toISOString().split('T')[0];

  // Clear errors on input
  document.querySelectorAll('.form-input, .form-textarea, .form-select').forEach(input => {
    input.addEventListener('input', () => {
      input.classList.remove('error');
      const errId = input.id.replace('f-', 'e-');
      document.getElementById(errId)?.classList.remove('show');
    });
  });
}

// ========================
// PARTICLES
// ========================
function initParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  const colors = ['#8b0000', '#c0392b', '#2d6a4f', '#c9a84c', '#600'];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      width: ${Math.random() * 3 + 1}px;
      height: ${Math.random() * 3 + 1}px;
      animation-duration: ${Math.random() * 12 + 8}s;
      animation-delay: ${Math.random() * 10}s;
      --drift: ${(Math.random() - 0.5) * 80}px;
    `;
    container.appendChild(p);
  }
}

// ========================
// BLOOD DRIPS
// ========================
function initDrips() {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  for (let i = 0; i < 8; i++) {
    const d = document.createElement('div');
    d.className = 'blood-drip';
    d.style.cssText = `
      left: ${Math.random() * 100}%;
      width: ${Math.random() * 3 + 1}px;
      animation-duration: ${Math.random() * 6 + 4}s;
      animation-delay: ${Math.random() * 8}s;
    `;
    hero.appendChild(d);
  }
}

// ========================
// LOADING SCREEN
// ========================
function initLoadingScreen() {
  window.addEventListener('load', () => {
    setTimeout(() => {
      document.getElementById('loading-screen')?.classList.add('hidden');
    }, 1400);
  });
}

// ========================
// MOBILE MENU
// ========================
function initMobileMenu() {
  const hamburger    = document.getElementById('hamburger');
  const navLinksList = document.querySelector('.nav-links');

  hamburger?.addEventListener('click', () => {
    navLinksList.classList.toggle('open');
  });

  return {
    close: () => navLinksList?.classList.remove('open')
  };
}

// ========================
// FOOTER YEAR
// ========================
function setFooterYear() {
  const el = document.getElementById('footer-year');
  if (el) el.textContent = new Date().getFullYear();
}
