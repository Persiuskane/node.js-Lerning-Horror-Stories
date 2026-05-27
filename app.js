// =========================================================
// SHADOW CONFESSIONS — Horror Encounters Frontend JS
// =========================================================

// ========================
// DATA STORE
// ========================
const DATA_KEY = 'shadowConfessions_encounters';

const SAMPLE_ENCOUNTERS = [
  {
    id: 1,
    title: "The Red Lady of Wuthering Cliff",
    date: "2024-10-31",
    location: "Yorkshire Moors, England",
    details: "I had been walking the moors for hours when the fog descended without warning. A woman in a deep crimson dress appeared some fifty yards ahead, perfectly still, facing away from me. I called out, but she did not stir. When I took three steps toward her, she turned — but where her face should have been, there was only a smooth, pale void, unmarked as new snow. I ran. I am still running.",
    submitter: "Edmund Ashford"
  },
  {
    id: 2,
    title: "镜中人 · The Mirror Stranger",
    date: "2024-09-15",
    location: "Suzhou, Jiangsu Province",
    details: "My grandmother warned me never to look into an old mirror after midnight. I found an antique bronze mirror in the wet market and brought it home. On the third night, the reflection began moving a half-second after I did. Then a full second. Then it stopped moving entirely and simply stared. There was hunger in those reflected eyes — my eyes, yet not mine. I shattered the mirror with a chair. The pieces still reflected wrongly.",
    submitter: "Mei Lingzhi"
  },
  {
    id: 3,
    title: "The Wailing in Whitechapel",
    date: "2024-07-04",
    location: "Whitechapel, London",
    details: "The old tenement building had been empty for forty years before the developers moved in. My crew was the second team sent in — the first had all quit on the same day without giving notice. On Tuesday the 4th, we heard it: a child's voice, singing a nursery rhyme in the walls. We tore open the plaster. Found only a small tin box containing a milk tooth and a lock of black hair. The singing stopped. But only in that room.",
    submitter: "Patrick O'Brien"
  },
  {
    id: 4,
    title: "午夜哭声 · Midnight Weeping",
    date: "2024-08-22",
    location: "Chengdu, Sichuan Province",
    details: "In our old neighbourhood, a woman had drowned her sorrows in the river after her husband left. Every year on the anniversary, residents would wake to the sound of a woman weeping beneath their windows. I thought it was legend until I moved into my flat. On August 22nd at 3am I heard it — soft, broken, endless. I looked down from my window. The courtyard was empty. But the sound was coming from directly below my feet.",
    submitter: "Zhang Weiqing"
  },
  {
    id: 5,
    title: "The Passenger",
    date: "2024-11-01",
    location: "Black Forest, Germany",
    details: "The hitchhiker appeared in my headlights on the B500. A young woman in old-fashioned clothes, soaked despite no rain. I stopped. She asked in perfect German to be taken to the village ahead. We drove in silence. I glanced over to ask if she was cold — but the seat was empty. A patch of water remained on the leather, slowly spreading. When I reached the village and asked at the inn, the old barkeep went pale: she had died on that road in 1963.",
    submitter: "Gertrude Maurer"
  },
  {
    id: 6,
    title: "蛊婆的眼睛 · The Hexer's Eyes",
    date: "2024-06-10",
    location: "Tujia village, Hunan Province",
    details: "The village elders told us to bring gifts to the old woman at the hill's edge. We were tourists and laughed. We brought nothing. On our walk back through the forest, my companion fell ill with a fever that burned purple at his temples. The doctor in town refused to treat him. Only when we returned with offerings of red cloth and joss paper did the fever break. The old woman's house was found empty. It had been empty for twenty years.",
    submitter: "Luo Fen"
  },
  {
    id: 7,
    title: "The Observatory Specter",
    date: "2024-12-13",
    location: "Edinburgh, Scotland",
    details: "Working the night shift at the observatory, I noticed a figure standing at the far end of the dome, robed in antiquated garb. I assumed it was a colleague in a costume. I called to them three times. On the third call the figure turned: it was wearing the uniform of the observatory's first director, who had died in 1892. It pointed upward toward the telescope. When I looked through the eyepiece, I saw not stars but a corridor of black doors, stretching into infinity.",
    submitter: "Fiona Caldwell"
  },
  {
    id: 8,
    title: "红线 · The Red Thread",
    date: "2024-05-28",
    location: "Shanghai",
    details: "I woke each morning to find a red thread tied around my left ankle. I live alone and bolt my door. I cut the thread on the first day. A new one was there at dawn. I set up a camera. The footage shows nothing — only static between midnight and 3am, then me waking normally, thread already in place. On the sixth day I did not cut it. That evening I met a woman at the street corner who showed me the same thread on her ankle. She said simply: 'You have been chosen.' She walked into the crowd and was gone.",
    submitter: "Chen Ruoxi"
  }
];

function loadEncounters() {
  try {
    const stored = localStorage.getItem(DATA_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) { /* ignore */ }
  // Seed with sample data on first load
  localStorage.setItem(DATA_KEY, JSON.stringify(SAMPLE_ENCOUNTERS));
  return [...SAMPLE_ENCOUNTERS];
}

function saveEncounters(encounters) {
  try { localStorage.setItem(DATA_KEY, JSON.stringify(encounters)); } catch (e) { /* ignore */ }
}

let encounters = loadEncounters();

// ========================
// PARTICLE SYSTEM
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
// ROUTER
// ========================
const pages = {
  home: document.getElementById('page-home'),
  encounters: document.getElementById('page-encounters'),
  submit: document.getElementById('page-submit'),
  notfound: document.getElementById('page-404')
};

const navLinks = document.querySelectorAll('.nav-links a[data-page]');

function navigate(target, pushState = true) {
  // Hide all pages
  Object.values(pages).forEach(p => p && p.classList.remove('active'));

  // Show target
  const page = pages[target] || pages.notfound;
  page.classList.add('active');

  // Update nav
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

  // Page-specific init
  if (target === 'encounters') renderEncounters();
  if (target === 'home') updateStats();
}

function handleRoute() {
  const hash = location.hash.replace('#', '') || 'home';
  const valid = ['home', 'encounters', 'submit'];
  navigate(valid.includes(hash) ? hash : 'notfound', false);
}

window.addEventListener('popstate', handleRoute);

// Nav link clicks
navLinks.forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    navigate(a.dataset.page);
    closeMobileMenu();
  });
});

// CTA buttons
document.querySelectorAll('[data-navigate]').forEach(btn => {
  btn.addEventListener('click', () => navigate(btn.dataset.navigate));
});

// ========================
// MOBILE MENU
// ========================
const hamburger = document.getElementById('hamburger');
const navLinksList = document.querySelector('.nav-links');

hamburger?.addEventListener('click', () => {
  navLinksList.classList.toggle('open');
});

function closeMobileMenu() {
  navLinksList.classList.remove('open');
}

// ========================
// HOME — STATS
// ========================
function updateStats() {
  const enc = loadEncounters();
  const countEl = document.getElementById('stat-count');
  const locEl = document.getElementById('stat-locations');
  if (countEl) countEl.textContent = enc.length;
  if (locEl) {
    const locs = new Set(enc.map(e => e.location.split(',').pop().trim()));
    locEl.textContent = locs.size;
  }
}

// ========================
// ENCOUNTERS — RENDER
// ========================
function renderEncounters(filterFn = null) {
  const grid = document.getElementById('encounters-grid');
  if (!grid) return;

  const enc = loadEncounters();
  let filtered = filterFn ? enc.filter(filterFn) : enc;

  // Apply current filters
  const searchVal = document.getElementById('filter-search')?.value.toLowerCase() || '';
  const locationVal = document.getElementById('filter-location')?.value || '';
  const sortVal = document.getElementById('filter-sort')?.value || 'newest';

  filtered = enc.filter(e => {
    const matchSearch = !searchVal ||
      e.title.toLowerCase().includes(searchVal) ||
      e.details.toLowerCase().includes(searchVal) ||
      e.submitter.toLowerCase().includes(searchVal);
    const matchLocation = !locationVal || e.location.toLowerCase().includes(locationVal.toLowerCase());
    return matchSearch && matchLocation;
  });

  // Sort
  filtered.sort((a, b) => {
    if (sortVal === 'newest') return new Date(b.date) - new Date(a.date);
    if (sortVal === 'oldest') return new Date(a.date) - new Date(b.date);
    if (sortVal === 'alpha') return a.title.localeCompare(b.title);
    return 0;
  });

  // Render count
  const countEl = document.getElementById('encounter-count');
  if (countEl) countEl.textContent = `${filtered.length} encounter${filtered.length !== 1 ? 's' : ''}`;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <span class="no-results-cn">无</span>
        <p>No Encounters Found</p>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map((enc, i) => `
    <div class="encounter-card corner-box" 
         style="animation-delay: ${i * 0.07}s"
         onclick="openModal(${enc.id})"
         role="button" tabindex="0"
         onkeypress="if(event.key==='Enter') openModal(${enc.id})">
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
        <button class="btn btn-ghost" onclick="event.stopPropagation(); openModal(${enc.id})">Read More</button>
      </div>
    </div>
  `).join('');

  // Populate location filter options
  populateLocationFilter(enc);
}

function populateLocationFilter(enc) {
  const sel = document.getElementById('filter-location');
  if (!sel || sel.dataset.populated) return;
  const regions = [...new Set(enc.map(e => e.location.split(',').pop().trim()))].sort();
  regions.forEach(r => {
    const opt = document.createElement('option');
    opt.value = r;
    opt.textContent = r;
    sel.appendChild(opt);
  });
  sel.dataset.populated = 'true';
}

// ========================
// FILTERS
// ========================
let filterTimeout;

function onFilterChange() {
  clearTimeout(filterTimeout);
  filterTimeout = setTimeout(() => renderEncounters(), 200);
}

document.getElementById('filter-search')?.addEventListener('input', onFilterChange);
document.getElementById('filter-location')?.addEventListener('change', onFilterChange);
document.getElementById('filter-sort')?.addEventListener('change', onFilterChange);

document.getElementById('filter-reset')?.addEventListener('click', () => {
  document.getElementById('filter-search').value = '';
  document.getElementById('filter-location').value = '';
  document.getElementById('filter-sort').value = 'newest';
  renderEncounters();
});

// ========================
// MODAL
// ========================
function openModal(id) {
  const enc = loadEncounters().find(e => e.id === id);
  if (!enc) return;

  document.getElementById('modal-title').textContent = enc.title;
  document.getElementById('modal-date').textContent = formatDate(enc.date);
  document.getElementById('modal-location').textContent = enc.location;
  document.getElementById('modal-details').textContent = enc.details;
  document.getElementById('modal-submitter').textContent = enc.submitter;

  const overlay = document.getElementById('modal-overlay');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('modal-close')?.addEventListener('click', closeModal);
document.getElementById('modal-overlay')?.addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ========================
// SUBMIT FORM
// ========================
const form = document.getElementById('submit-form');
const successEl = document.getElementById('submit-success');
const formContent = document.getElementById('form-wrap-content');

form?.addEventListener('submit', e => {
  e.preventDefault();
  if (!validateForm()) return;

  const enc = loadEncounters();
  const newEntry = {
    id: Date.now(),
    title: document.getElementById('f-title').value.trim(),
    date: document.getElementById('f-date').value,
    location: document.getElementById('f-location').value.trim(),
    details: document.getElementById('f-details').value.trim(),
    submitter: document.getElementById('f-name').value.trim()
  };

  enc.unshift(newEntry);
  saveEncounters(enc);
  encounters = enc;

  // Show success
  formContent.classList.add('hidden');
  successEl.classList.add('show');

  showToast('Your encounter has been recorded in the shadows...');
});

document.getElementById('submit-another')?.addEventListener('click', () => {
  form.reset();
  formContent.classList.remove('hidden');
  successEl.classList.remove('show');
  updateCharCounter();
});

document.getElementById('view-encounters-btn')?.addEventListener('click', () => {
  form.reset();
  formContent.classList.remove('hidden');
  successEl.classList.remove('show');
  navigate('encounters');
});

// ========================
// FORM VALIDATION
// ========================
function validateForm() {
  const fields = [
    { id: 'f-title', errorId: 'e-title', msg: 'A title is required', min: 3 },
    { id: 'f-date', errorId: 'e-date', msg: 'Please select a date' },
    { id: 'f-location', errorId: 'e-location', msg: 'Location is required', min: 2 },
    { id: 'f-details', errorId: 'e-details', msg: 'Please describe your encounter', min: 30 },
    { id: 'f-name', errorId: 'e-name', msg: 'Your name is required', min: 2 }
  ];

  let valid = true;
  fields.forEach(f => {
    const input = document.getElementById(f.id);
    const errEl = document.getElementById(f.errorId);
    const val = input.value.trim();
    const isEmpty = !val;
    const tooShort = f.min && val.length < f.min;
    const isInvalid = isEmpty || tooShort;

    if (isInvalid) {
      input.classList.add('error');
      if (errEl) { errEl.textContent = tooShort ? `Must be at least ${f.min} characters` : f.msg; errEl.classList.add('show'); }
      valid = false;
    } else {
      input.classList.remove('error');
      if (errEl) errEl.classList.remove('show');
    }
  });

  // Date validation
  const dateInput = document.getElementById('f-date');
  const errDate = document.getElementById('e-date');
  if (dateInput.value) {
    const d = new Date(dateInput.value);
    if (d > new Date()) {
      dateInput.classList.add('error');
      errDate.textContent = 'Date cannot be in the future';
      errDate.classList.add('show');
      valid = false;
    }
  }

  return valid;
}

// Clear errors on input
document.querySelectorAll('.form-input, .form-textarea, .form-select').forEach(input => {
  input.addEventListener('input', () => {
    input.classList.remove('error');
    const errId = input.id.replace('f-', 'e-');
    document.getElementById(errId)?.classList.remove('show');
  });
});

// ========================
// CHAR COUNTER
// ========================
const detailsInput = document.getElementById('f-details');
const charCounter = document.getElementById('char-count');
const MAX_CHARS = 2000;

function updateCharCounter() {
  if (!detailsInput || !charCounter) return;
  const len = detailsInput.value.length;
  charCounter.textContent = `${len} / ${MAX_CHARS}`;
  charCounter.classList.toggle('warn', len > MAX_CHARS * 0.85);
  if (len > MAX_CHARS) detailsInput.value = detailsInput.value.slice(0, MAX_CHARS);
}

detailsInput?.addEventListener('input', updateCharCounter);

// Set max date to today
const dateInput = document.getElementById('f-date');
if (dateInput) dateInput.max = new Date().toISOString().split('T')[0];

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
// LOADING SCREEN
// ========================
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loading-screen')?.classList.add('hidden');
  }, 1400);
});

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
// INIT
// ========================
function init() {
  initParticles();
  initDrips();
  handleRoute();
  updateStats();
}

init();
