import { Schema } from './validator';

/** TC-025 — Starship object must expose all 18 contract fields with correct types. */
export const STARSHIP_SCHEMA: Schema = {
  name:                   { type: 'string',    required: true },
  model:                  { type: 'string',    required: true },
  manufacturer:           { type: 'string',    required: true },
  cost_in_credits:        { type: 'string',    required: true },
  length:                 { type: 'string',    required: true },
  max_atmosphering_speed: { type: 'string',    required: true },
  crew:                   { type: 'string',    required: true },
  passengers:             { type: 'string',    required: true },
  cargo_capacity:         { type: 'string',    required: true },
  consumables:            { type: 'string',    required: true },
  hyperdrive_rating:      { type: 'string',    required: true },
  MGLT:                   { type: 'string',    required: true },
  starship_class:         { type: 'string',    required: true },
  pilots:                 { type: 'url-array', required: true },
  films:                  { type: 'url-array', required: true },
  created:                { type: 'iso8601',   required: true },
  edited:                 { type: 'iso8601',   required: true },
  url:                    { type: 'url-string',required: true },
};
