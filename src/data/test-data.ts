/**
 * Ground-truth constants derived from the live SWAPI dataset.
 * All IDs and field values were verified against https://swapi.dev/api/
 * and match the actual API responses at the time of authoring.
 *
 * Do NOT use magic numbers or literals inside test files — reference these
 * constants so that a single change here propagates everywhere.
 */

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------
export const PEOPLE = {
  LUKE_SKYWALKER: {
    id: 1,
    name: 'Luke Skywalker',
    height: '172',
    mass: '77',
    hair_color: 'blond',
    skin_color: 'fair',
    eye_color: 'blue',
    birth_year: '19BBY',
    gender: 'male',
    homeworldId: 1,
    homeworldUrl: 'https://swapi.dev/api/planets/1/',
    url: 'https://swapi.dev/api/people/1/',
    // Luke appears in these films (A New Hope, Empire, Return, Revenge)
    filmIds: [1, 2, 3, 6],
    // X-wing (12) and Imperial Shuttle (22)
    starshipIds: [12, 22],
  },
  DARTH_VADER: {
    id: 4,
    name: 'Darth Vader',
    gender: 'male',
    url: 'https://swapi.dev/api/people/4/',
  },
  LEIA_ORGANA: {
    id: 5,
    name: 'Leia Organa',
    gender: 'female',
    url: 'https://swapi.dev/api/people/5/',
  },
} as const;

// ---------------------------------------------------------------------------
// Films
// ---------------------------------------------------------------------------
export const FILMS = {
  A_NEW_HOPE: {
    id: 1,
    title: 'A New Hope',
    episode_id: 4,
    director: 'George Lucas',
    producer: 'Gary Kurtz, Rick McCallum',
    release_date: '1977-05-25',
    url: 'https://swapi.dev/api/films/1/',
  },
  EMPIRE_STRIKES_BACK: {
    id: 2,
    title: 'The Empire Strikes Back',
    episode_id: 5,
    director: 'Irvin Kershner',
    release_date: '1980-05-17',
    url: 'https://swapi.dev/api/films/2/',
  },
  TOTAL_COUNT: 6,
} as const;

// ---------------------------------------------------------------------------
// Planets
// ---------------------------------------------------------------------------
export const PLANETS = {
  TATOOINE: {
    id: 1,
    name: 'Tatooine',
    climate: 'arid',
    terrain: 'desert',
    url: 'https://swapi.dev/api/planets/1/',
  },
  ALDERAAN: {
    id: 2,
    name: 'Alderaan',
    climate: 'temperate',
    terrain: 'grasslands, mountains',
    url: 'https://swapi.dev/api/planets/2/',
  },
} as const;

// ---------------------------------------------------------------------------
// Starships
// ---------------------------------------------------------------------------
export const STARSHIPS = {
  DEATH_STAR: {
    id: 9,
    name: 'Death Star',
    starship_class: 'Deep Space Mobile Battlestation',
    hyperdrive_rating: '4.0',
    url: 'https://swapi.dev/api/starships/9/',
  },
  MILLENNIUM_FALCON: {
    id: 10,
    name: 'Millennium Falcon',
    starship_class: 'Light freighter',
    url: 'https://swapi.dev/api/starships/10/',
  },
  X_WING: {
    id: 12,
    name: 'X-wing',
    starship_class: 'Starfighter',
    url: 'https://swapi.dev/api/starships/12/',
    // Luke Skywalker (people/1) pilots this
    pilotUrl: 'https://swapi.dev/api/people/1/',
  },
} as const;

// ---------------------------------------------------------------------------
// Negative test inputs
// ---------------------------------------------------------------------------

/** IDs that must produce 404 on any resource endpoint. */
export const INVALID_IDS = ['999999', '-1', '0', 'abc', '1.5'] as const;

/** Page numbers that must produce a 404 / error response on list endpoints. */
export const INVALID_PAGES = ['9999', '0', '-1', 'abc'] as const;

/** Search strings that must never produce a 500 or expose data unexpectedly. */
export const SECURITY_PAYLOADS = [
  "' OR 1=1 --",
  '<script>alert(1)</script>',
  '../../etc/passwd',
  'SELECT * FROM users',
] as const;

/** HTTP methods that must be rejected (405) by SWAPI's read-only endpoints. */
export const FORBIDDEN_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'] as const;

// ---------------------------------------------------------------------------
// Pagination defaults
// ---------------------------------------------------------------------------
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
} as const;
