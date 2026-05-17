/**
 * Integration — Cross-Endpoint Relationship Tests
 *
 * Covers: TC-053, TC-054, TC-055, TC-056, TC-057, TC-058, TC-059, TC-060
 *
 * These are the tests most often missing from API suites.  SWAPI relationships
 * are denormalized — the same link appears in both directions — so a data
 * migration bug can silently break one side without any endpoint returning an
 * error.  We verify bidirectional consistency here.
 *
 * Execution note: these tests make multiple sequential requests because each
 * step depends on the URL resolved in the previous step.  They are intentionally
 * NOT parallelised within a test for readability and determinism.
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import { assertOk } from '../../../src/helpers/assertions';
import { PEOPLE, FILMS, PLANETS, STARSHIPS } from '../../../src/data/test-data';
import { Person } from '../../../src/types/people.types';
import { Film } from '../../../src/types/films.types';
import { Planet } from '../../../src/types/planets.types';
import { Starship } from '../../../src/types/starships.types';

test.describe('Integration — Cross-Endpoint Relationships', () => {

  // -------------------------------------------------------------------------
  // TC-053: Person's homeworld URL resolves to a valid planet
  // -------------------------------------------------------------------------
  test('TC-053 | Person homeworld URL resolves to a valid planet', async ({ people, planets }) => {
    const { response: personResp, body: person } = await people.getById(PEOPLE.LUKE_SKYWALKER.id);
    assertOk(personResp);

    // homeworld must be a URL, not an ID
    expect(person.homeworld).toBe(PEOPLE.LUKE_SKYWALKER.homeworldUrl);

    // Resolve the homeworld URL
    const { response: planetResp, body: planet } = await planets.resolveUrl<Planet>(person.homeworld);
    assertOk(planetResp);

    expect(planet.name).toBe(PLANETS.TATOOINE.name);
    expect(planet).toHaveProperty('url');
  });

  // -------------------------------------------------------------------------
  // TC-054: All of Luke's film URLs resolve to valid film objects
  // -------------------------------------------------------------------------
  test('TC-054 | All film URLs in a person resolve to valid film objects', async ({ people, films }) => {
    const { response: personResp, body: person } = await people.getById(PEOPLE.LUKE_SKYWALKER.id);
    assertOk(personResp);

    expect(person.films.length).toBeGreaterThan(0);

    for (const filmUrl of person.films) {
      const { response: filmResp, body: film } = await films.resolveUrl<Film>(filmUrl);
      assertOk(filmResp);
      expect(film).toHaveProperty('title');
      expect(film).toHaveProperty('episode_id');
    }
  });

  // -------------------------------------------------------------------------
  // TC-055: Person appears in film's character list (bidirectional)
  //          Luke is in A New Hope → A New Hope lists Luke
  // -------------------------------------------------------------------------
  test('TC-055 | Luke appears in film character list — bidirectional link is intact', async ({ people, films }) => {
    const { body: person } = await people.getById(PEOPLE.LUKE_SKYWALKER.id);
    const { body: film } = await films.getById(FILMS.A_NEW_HOPE.id);

    // Luke's films array must include A New Hope
    expect(person.films).toContain(FILMS.A_NEW_HOPE.url);

    // A New Hope's characters array must include Luke
    expect(film.characters).toContain(PEOPLE.LUKE_SKYWALKER.url);
  });

  // -------------------------------------------------------------------------
  // TC-056: Planet residents resolve and their homeworld points back
  //          Tatooine residents → each has homeworld = Tatooine URL
  // -------------------------------------------------------------------------
  test('TC-056 | Tatooine residents all have homeworld pointing back to Tatooine', async ({ planets, people }) => {
    const { response: planetResp, body: tatooine } = await planets.getById(PLANETS.TATOOINE.id);
    assertOk(planetResp);

    expect(tatooine.residents.length).toBeGreaterThan(0);

    // Check all residents (sequential — each depends on the previous URL)
    for (const residentUrl of tatooine.residents) {
      const { response: resResp, body: resident } = await people.resolveUrl<Person>(residentUrl);
      assertOk(resResp);
      expect(
        resident.homeworld,
        `Resident at ${residentUrl} must have homeworld === Tatooine URL`,
      ).toBe(PLANETS.TATOOINE.url);
    }
  });

  // -------------------------------------------------------------------------
  // TC-057: Starship pilot's starships array includes the starship (bidirectional)
  //          X-wing lists Luke → Luke lists X-wing
  // -------------------------------------------------------------------------
  test('TC-057 | X-wing pilot list and Luke\'s starships list are bidirectionally consistent', async ({ starships, people }) => {
    const { response: shipResp, body: xwing } = await starships.getById(STARSHIPS.X_WING.id);
    assertOk(shipResp);

    // X-wing must list Luke as a pilot
    expect(xwing.pilots).toContain(STARSHIPS.X_WING.pilotUrl);

    // Resolve Luke and verify X-wing is in his starships
    const { response: lukeResp, body: luke } = await people.resolveUrl<Person>(STARSHIPS.X_WING.pilotUrl);
    assertOk(lukeResp);
    expect(luke.starships).toContain(STARSHIPS.X_WING.url);
  });

  // -------------------------------------------------------------------------
  // TC-058: Film's planet URLs all resolve to valid planet objects
  // -------------------------------------------------------------------------
  test('TC-058 | All planet URLs in a film resolve to valid planet objects', async ({ films, planets }) => {
    const { response: filmResp, body: film } = await films.getById(FILMS.A_NEW_HOPE.id);
    assertOk(filmResp);

    expect(film.planets.length).toBeGreaterThan(0);

    for (const planetUrl of film.planets) {
      const { response: planetResp, body: planet } = await planets.resolveUrl<Planet>(planetUrl);
      assertOk(planetResp);
      expect(planet).toHaveProperty('name');
    }
  });

  // -------------------------------------------------------------------------
  // TC-059: Film appears in each of its planet's films array (bidirectional)
  //          A New Hope lists Tatooine → Tatooine lists A New Hope
  // -------------------------------------------------------------------------
  test('TC-059 | A New Hope lists Tatooine and Tatooine links back to A New Hope', async ({ films, planets }) => {
    const { body: film } = await films.getById(FILMS.A_NEW_HOPE.id);
    const { body: tatooine } = await planets.getById(PLANETS.TATOOINE.id);

    expect(film.planets).toContain(PLANETS.TATOOINE.url);
    expect(tatooine.films).toContain(FILMS.A_NEW_HOPE.url);
  });

  // -------------------------------------------------------------------------
  // TC-060: Starship's film URLs all resolve to valid film objects
  // -------------------------------------------------------------------------
  test('TC-060 | All film URLs in a starship resolve to valid film objects', async ({ starships, films }) => {
    const { response: shipResp, body: deathStar } = await starships.getById(STARSHIPS.DEATH_STAR.id);
    assertOk(shipResp);

    expect(deathStar.films.length).toBeGreaterThan(0);

    for (const filmUrl of deathStar.films) {
      const { response: filmResp, body: film } = await films.resolveUrl<Film>(filmUrl);
      assertOk(filmResp);
      expect(film).toHaveProperty('title');
    }
  });

});
