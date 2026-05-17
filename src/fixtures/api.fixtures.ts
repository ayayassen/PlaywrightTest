import { test as base } from '@playwright/test';
import { PeoplePage, FilmsPage, PlanetsPage, StarshipsPage } from '../pages';

type ApiFixtures = {
  peoplePage: PeoplePage;
  filmsPage: FilmsPage;
  planetsPage: PlanetsPage;
  starshipsPage: StarshipsPage;
};

export const test = base.extend<ApiFixtures>({
  peoplePage:    async ({ request }, use) => { await use(new PeoplePage(request)); },
  filmsPage:     async ({ request }, use) => { await use(new FilmsPage(request)); },
  planetsPage:   async ({ request }, use) => { await use(new PlanetsPage(request)); },
  starshipsPage: async ({ request }, use) => { await use(new StarshipsPage(request)); },
});

export { expect } from '@playwright/test';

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
    filmIds: [1, 2, 3, 6],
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
    pilotUrl: 'https://swapi.dev/api/people/1/',
  },
} as const;

// ---------------------------------------------------------------------------
// Negative test inputs
// ---------------------------------------------------------------------------
export const INVALID_IDS    = ['999999', '-1', '0', 'abc', '1.5'] as const;
export const INVALID_PAGES  = ['9999', '0', '-1', 'abc'] as const;
export const SECURITY_PAYLOADS = [
  "' OR 1=1 --",
  '<script>alert(1)</script>',
  '../../etc/passwd',
  'SELECT * FROM users',
] as const;
export const FORBIDDEN_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'] as const;

// ---------------------------------------------------------------------------
// Pagination
// ---------------------------------------------------------------------------
export const PAGINATION = { DEFAULT_PAGE_SIZE: 10 } as const;
