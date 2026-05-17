/**
 * Integration — Cross-Endpoint Relationship Tests
 * Covers: TC-053-060
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import { assertOk } from '../../../src/helpers/assertions';
import { PEOPLE, FILMS, PLANETS, STARSHIPS } from '../../../src/data/test-data';
import { Person } from '../../../src/types/people.types';
import { Film } from '../../../src/types/films.types';
import { Planet } from '../../../src/types/planets.types';
import { Starship } from '../../../src/types/starships.types';

test.describe('Integration — Cross-Endpoint Relationships', () => {

  // TC-053
  test('TC-053 | Person homeworld URL resolves to a valid planet', async ({ peoplePage, planetsPage }) => {
    const { response: personResp, body: person } = await peoplePage.getById(PEOPLE.LUKE_SKYWALKER.id);
    assertOk(personResp);
    expect(person.homeworld).toBe(PEOPLE.LUKE_SKYWALKER.homeworldUrl);
    const { response: planetResp, body: planet } = await planetsPage.resolveUrl<Planet>(person.homeworld);
    assertOk(planetResp);
    expect(planet.name).toBe(PLANETS.TATOOINE.name);
    expect(planet).toHaveProperty('url');
  });

  // TC-054
  test('TC-054 | All film URLs in a person resolve to valid film objects', async ({ peoplePage, filmsPage }) => {
    const { response: personResp, body: person } = await peoplePage.getById(PEOPLE.LUKE_SKYWALKER.id);
    assertOk(personResp);
    expect(person.films.length).toBeGreaterThan(0);
    for (const filmUrl of person.films) {
      const { response: filmResp, body: film } = await filmsPage.resolveUrl<Film>(filmUrl);
      assertOk(filmResp);
      expect(film).toHaveProperty('title');
      expect(film).toHaveProperty('episode_id');
    }
  });

  // TC-055
  test('TC-055 | Luke appears in film character list — bidirectional link is intact', async ({ peoplePage, filmsPage }) => {
    const { body: person } = await peoplePage.getById(PEOPLE.LUKE_SKYWALKER.id);
    const { body: film }   = await filmsPage.getById(FILMS.A_NEW_HOPE.id);
    expect(person.films).toContain(FILMS.A_NEW_HOPE.url);
    expect(film.characters).toContain(PEOPLE.LUKE_SKYWALKER.url);
  });

  // TC-056
  test('TC-056 | Tatooine residents all have homeworld pointing back to Tatooine', async ({ planetsPage, peoplePage }) => {
    const { response: planetResp, body: tatooine } = await planetsPage.getById(PLANETS.TATOOINE.id);
    assertOk(planetResp);
    expect(tatooine.residents.length).toBeGreaterThan(0);
    for (const residentUrl of tatooine.residents) {
      const { response: resResp, body: resident } = await peoplePage.resolveUrl<Person>(residentUrl);
      assertOk(resResp);
      expect(resident.homeworld, `Resident at ${residentUrl} must have homeworld === Tatooine URL`).toBe(PLANETS.TATOOINE.url);
    }
  });

  // TC-057
  test("TC-057 | X-wing pilot list and Luke's starships list are bidirectionally consistent", async ({ starshipsPage, peoplePage }) => {
    const { response: shipResp, body: xwing } = await starshipsPage.getById(STARSHIPS.X_WING.id);
    assertOk(shipResp);
    expect(xwing.pilots).toContain(STARSHIPS.X_WING.pilotUrl);
    const { response: lukeResp, body: luke } = await peoplePage.resolveUrl<Person>(STARSHIPS.X_WING.pilotUrl);
    assertOk(lukeResp);
    expect(luke.starships).toContain(STARSHIPS.X_WING.url);
  });

  // TC-058
  test('TC-058 | All planet URLs in a film resolve to valid planet objects', async ({ filmsPage, planetsPage }) => {
    const { response: filmResp, body: film } = await filmsPage.getById(FILMS.A_NEW_HOPE.id);
    assertOk(filmResp);
    expect(film.planets.length).toBeGreaterThan(0);
    for (const planetUrl of film.planets) {
      const { response: planetResp, body: planet } = await planetsPage.resolveUrl<Planet>(planetUrl);
      assertOk(planetResp);
      expect(planet).toHaveProperty('name');
    }
  });

  // TC-059
  test('TC-059 | A New Hope lists Tatooine and Tatooine links back to A New Hope', async ({ filmsPage, planetsPage }) => {
    const { body: film }    = await filmsPage.getById(FILMS.A_NEW_HOPE.id);
    const { body: tatooine } = await planetsPage.getById(PLANETS.TATOOINE.id);
    expect(film.planets).toContain(PLANETS.TATOOINE.url);
    expect(tatooine.films).toContain(FILMS.A_NEW_HOPE.url);
  });

  // TC-060
  test('TC-060 | All film URLs in a starship resolve to valid film objects', async ({ starshipsPage, filmsPage }) => {
    const { response: shipResp, body: deathStar } = await starshipsPage.getById(STARSHIPS.DEATH_STAR.id);
    assertOk(shipResp);
    expect(deathStar.films.length).toBeGreaterThan(0);
    for (const filmUrl of deathStar.films) {
      const { response: filmResp, body: film } = await filmsPage.resolveUrl<Film>(filmUrl);
      assertOk(filmResp);
      expect(film).toHaveProperty('title');
    }
  });

});
