import { Schema } from './validator';

/** TC-023 — Film object must expose all 14 contract fields with correct types. */
export const FILM_SCHEMA: Schema = {
  title:         { type: 'string',    required: true },
  episode_id:    { type: 'number',    required: true },
  opening_crawl: { type: 'string',    required: true },
  director:      { type: 'string',    required: true },
  producer:      { type: 'string',    required: true },
  release_date:  { type: 'string',    required: true },
  characters:    { type: 'url-array', required: true },
  planets:       { type: 'url-array', required: true },
  starships:     { type: 'url-array', required: true },
  vehicles:      { type: 'url-array', required: true },
  species:       { type: 'url-array', required: true },
  created:       { type: 'iso8601',   required: true },
  edited:        { type: 'iso8601',   required: true },
  url:           { type: 'url-string',required: true },
};
