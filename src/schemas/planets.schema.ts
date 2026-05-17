import { Schema } from './validator';

/** TC-024 — Planet object must expose all 14 contract fields with correct types. */
export const PLANET_SCHEMA: Schema = {
  name:            { type: 'string',    required: true },
  rotation_period: { type: 'string',    required: true },
  orbital_period:  { type: 'string',    required: true },
  diameter:        { type: 'string',    required: true },
  climate:         { type: 'string',    required: true },
  gravity:         { type: 'string',    required: true },
  terrain:         { type: 'string',    required: true },
  surface_water:   { type: 'string',    required: true },
  population:      { type: 'string',    required: true },
  residents:       { type: 'url-array', required: true },
  films:           { type: 'url-array', required: true },
  created:         { type: 'iso8601',   required: true },
  edited:          { type: 'iso8601',   required: true },
  url:             { type: 'url-string',required: true },
};
