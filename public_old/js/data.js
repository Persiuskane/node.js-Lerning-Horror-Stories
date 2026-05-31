// =========================================================
// SHADOW CONFESSIONS — data.js
// Backend / Data Layer: storage, CRUD, sample encounters
// =========================================================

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

// ---- Read ----
function loadEncounters() {
  try {
    const stored = localStorage.getItem(DATA_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) { /* ignore */ }
  // Seed with sample data on first load
  localStorage.setItem(DATA_KEY, JSON.stringify(SAMPLE_ENCOUNTERS));
  return [...SAMPLE_ENCOUNTERS];
}

// ---- Write ----
function saveEncounters(encounters) {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(encounters));
  } catch (e) { /* ignore */ }
}

// ---- Create ----
function addEncounter(entry) {
  const enc = loadEncounters();
  const newEntry = {
    id: Date.now(),
    ...entry
  };
  enc.unshift(newEntry);
  saveEncounters(enc);
  return newEntry;
}

// ---- Find by id ----
function getEncounterById(id) {
  return loadEncounters().find(e => e.id === id) || null;
}

// ---- Stats ----
function getStats() {
  const enc = loadEncounters();
  const regions = new Set(enc.map(e => e.location.split(',').pop().trim()));
  return {
    total: enc.length,
    regions: regions.size
  };
}

// ---- Filter & Sort ----
function filterAndSortEncounters({ search = '', location = '', sort = 'newest' } = {}) {
  let enc = loadEncounters();

  enc = enc.filter(e => {
    const matchSearch = !search ||
      e.title.toLowerCase().includes(search) ||
      e.details.toLowerCase().includes(search) ||
      e.submitter.toLowerCase().includes(search);
    const matchLocation = !location || e.location.toLowerCase().includes(location.toLowerCase());
    return matchSearch && matchLocation;
  });

  enc.sort((a, b) => {
    if (sort === 'newest') return new Date(b.date) - new Date(a.date);
    if (sort === 'oldest') return new Date(a.date) - new Date(b.date);
    if (sort === 'alpha')  return a.title.localeCompare(b.title);
    return 0;
  });

  return enc;
}

// ---- Unique Regions (for filter dropdown) ----
function getUniqueRegions() {
  const enc = loadEncounters();
  return [...new Set(enc.map(e => e.location.split(',').pop().trim()))].sort();
}
