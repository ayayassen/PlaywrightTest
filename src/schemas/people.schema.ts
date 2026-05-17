import { Schema } from './validator';

/** TC-022 — People object must expose all 16 contract fields with correct types. */
export const PERSON_SCHEMA: Schema = {
  name:       { type: 'string',    required: true },
  height:     { type: 'string',    required: true },
  mass:       { type: 'string',    required: true },
  hair_color: { type: 'string',    required: true },
  skin_color: { type: 'string',    required: true },
  eye_color:  { type: 'string',    required: true },
  birth_year: { type: 'string',    required: true },
  gender:     { type: 'string',    required: true },
  homeworld:  { type: 'url-string',required: true },
  films:      { type: 'url-array', required: true },
  species:    { type: 'url-array', required: true },
  vehicles:   { type: 'url-array', required: true },
  starships:  { type: 'url-array', required: true },
  created:    { type: 'iso8601',   required: true },
  edited:     { type: 'iso8601',   required: true },
  url:        { type: 'url-string',required: true },
};
