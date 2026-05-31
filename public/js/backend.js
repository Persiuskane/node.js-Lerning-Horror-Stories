/**
 * backend.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Mock API / data layer for Haunted Whispers.
 * When a real API is ready, replace the MOCK_ENCOUNTERS array and the
 * fetch helpers below with real HTTP calls.  The rest of the app stays
 * the same because every other file consumes the async functions exported
 * from this module.
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

// ─── MOCK DATA ───────────────────────────────────────────────────────────────

const MOCK_ENCOUNTERS = [
  {
    id: "enc-001",
    title: "The Woman in the Red Qipao",
    date: "2024-10-31",
    location: "Shanghai, China",
    category: "apparition",
    details:
      "It was well past midnight when I saw her standing at the end of the Bund promenade. A woman in a perfectly pressed crimson qipao, hair piled high with jade pins. She turned slowly and where her eyes should have been there were only smooth, pale skin. She opened her mouth and the sound that came out was the reverse of a crying child — an inhale that seemed to pull the warmth from the air around me. I ran. The next morning the jade hairpin was on my pillow.",
    submitter: "陈明 (Chen Ming)",
    featured: true,
  },
  {
    id: "enc-002",
    title: "Paper Offerings That Burned Themselves",
    date: "2024-08-15",
    location: "Guangzhou, China",
    category: "paranormal",
    details:
      "During the Ghost Festival I visited my grandfather's grave with the family. We laid out paper money, paper clothes, and a tiny paper house. No one lit them. Yet one by one they curled and blackened into ash, in perfectly calm windless air. The ash formed characters none of us could read except my eldest aunt who went pale and refused to say what they meant until she was on her deathbed two years later. She said they were instructions.",
    submitter: "Marcus Leung",
    featured: true,
  },
  {
    id: "enc-003",
    title: "The Jiangshi Behind the Medicine Shop",
    date: "2023-05-20",
    location: "Chengdu, China",
    category: "creature",
    details:
      "I was cutting through the alley behind the old herbalist on Chunxi Road at 3 AM after a long shift. Something was standing rigid against the wall — arms stiff at its sides, body completely upright. I assumed it was a drunk. Then it hopped. One perfect rigid hop to face me. Its skin was the colour and texture of old paper. Yellow talisman strips covered its forehead. It made no sound. I held my breath — I'd heard the stories — and walked backwards out of the alley. It did not follow.",
    submitter: "Park Soo-Jin",
    featured: false,
  },
  {
    id: "enc-004",
    title: "Drums Beneath the Funeral Parlour",
    date: "2024-02-03",
    location: "Hong Kong",
    category: "sound",
    details:
      "My apartment was directly above a traditional funeral parlour on a steep street in Sheung Wan. Every night at 2:17 AM — always exactly 2:17 — I heard drums. Not through the ceiling. Through the floor. As if a procession was moving through stone several levels below the building's foundations. I investigated the historical records. A colonial-era plague pit lies somewhere beneath the block. The drumming stopped the night I found that record. I do not think this is a coincidence.",
    submitter: "Amelia Forsythe",
    featured: false,
  },
  {
    id: "enc-005",
    title: "The Fox Fire on Mount Tai",
    date: "2024-09-09",
    location: "Tai'an, Shandong, China",
    category: "apparition",
    details:
      "I was descending Mount Tai alone after watching the sunrise, later than the tour groups. In a forested section of the path I saw a cluster of cold blue lights dancing between the pines. They moved with intention — circling, retreating, approaching. A smell of sandalwood and something rotten. One light drifted close and in its centre was the translucent outline of a fox with nine tails, each one ending in a flame. It regarded me, and I felt my mind become briefly empty — as if something had flipped through the pages of my memory. Then they were gone.",
    submitter: "Isabella Romano",
    featured: true,
  },
  {
    id: "enc-006",
    title: "Wrong Turn in the Water Town",
    date: "2023-11-11",
    location: "Wuzhen, Zhejiang, China",
    category: "lost",
    details:
      "I took a canal-side alley in Wuzhen that I'd never seen on the map. The architecture became older and more dilapidated with each step. There were lanterns, but unlit. Shops open, but empty. No sound except water. I walked for what felt like an hour and emerged from an alley I had entered two minutes earlier from the opposite direction. A local woman saw me come out. She touched a talisman at her doorframe and said I was fortunate. She would not explain further.",
    submitter: "David Okonkwo",
    featured: false,
  },
];

// ─── SIMULATED NETWORK DELAY ─────────────────────────────────────────────────

function _delay(ms = 350) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ─── API SURFACE ─────────────────────────────────────────────────────────────
// All functions return Promises so swapping with real fetch() is transparent.

/**
 * Fetch all encounters, optionally filtered.
 * @param {Object} filters – { category, location, search }
 * @returns {Promise<Array>}
 */
async function fetchEncounters(filters = {}) {
  // await _delay();

  // TODO: replace with → fetch('/api/encounters?' + new URLSearchParams(filters))
  // let results = [...MOCK_ENCOUNTERS];
  const data = await fetch("/api/encounters?" + new URLSearchParams(filters));
  let results = await data.json();

  if (filters.category && filters.category !== "all") {
    results = results.filter((e) => e.category === filters.category);
  }

  if (filters.location && filters.location.trim() !== "") {
    const loc = filters.location.toLowerCase();
    results = results.filter((e) => e.location.toLowerCase().includes(loc));
  }

  if (filters.search && filters.search.trim() !== "") {
    const term = filters.search.toLowerCase();
    results = results.filter(
      (e) =>
        e.title.toLowerCase().includes(term) ||
        e.details.toLowerCase().includes(term) ||
        e.submitter.toLowerCase().includes(term),
    );
  }

  return results;
}

/**
 * Fetch a single encounter by id.
 * @param {string} id
 * @returns {Promise<Object|null>}
 */
async function fetchEncounterById(id) {
  // await _delay(200);

  // TODO: replace with → fetch(`/api/encounters/${id}`)
  // const encounter = MOCK_ENCOUNTERS.find((e) => e.id === id) || null;
  const encounter =
    (await (await fetch(`/api/encounters?id=${id}`)).json()) || null;
  return encounter;
}

/**
 * Fetch only featured encounters (for the homepage).
 * @returns {Promise<Array>}
 */
async function fetchFeaturedEncounters() {
  // await _delay(250);

  // TODO: replace with → fetch('/api/encounters?featured=true')
  // return MOCK_ENCOUNTERS.filter((e) => e.featured);
  return await (await fetch("/api/encounters?featured=true")).json();
}

/**
 * Submit a new encounter.
 * @param {Object} payload – { title, date, location, category, details, submitter }
 * @returns {Promise<{success: boolean, id: string, message: string}>}
 */
async function submitEncounter(payload) {
  await _delay(600);

  // TODO: replace with →
  // fetch('/api/encounters', { method: 'POST', body: JSON.stringify(payload), ... })

  // Basic validation
  const required = [
    "title",
    "date",
    "location",
    "category",
    "details",
    "submitter",
  ];
  for (const field of required) {
    if (!payload[field] || String(payload[field]).trim() === "") {
      return {
        success: false,
        id: null,
        message: `Missing required field: ${field}`,
      };
    }
  }

  const newId = "enc-" + Date.now();

  // In mock mode we push to the in-memory array so it appears on the encounters page
  // MOCK_ENCOUNTERS.unshift({
  //   id: newId,
  //   ...payload,
  //   featured: false,
  // });

  try {
    await fetch("/api/encounters", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    // console.log(payload);
    return {
      success: true,
      id: newId,
      message: "Your encounter has been recorded in the archives.",
    };
  } catch (error) {
    return {
      success: false,
      id: null,
      message: `You Have Failed! ${error}`,
    };
  }
}

/**
 * Return all unique categories from the dataset.
 * @returns {Promise<Array<string>>}
 */
async function fetchCategories() {
  // await _delay(100);
  // TODO: replace with → fetch('/api/categories')
  // const cats = [...new Set(MOCK_ENCOUNTERS.map((e) => e.category))];
  const catsResponse = await fetch("/api/categories");
  const cats = await catsResponse.json();
  return cats;
}

// ─── EXPORT ──────────────────────────────────────────────────────────────────

window.HauntedAPI = {
  fetchEncounters,
  fetchEncounterById,
  fetchFeaturedEncounters,
  submitEncounter,
  fetchCategories,
};
