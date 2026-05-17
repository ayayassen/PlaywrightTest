import { Schema } from './validator';

/** TC-018 — Every list endpoint must include the four pagination envelope fields. */
export const PAGINATION_SCHEMA: Schema = {
  count:    { type: 'number',        required: true },
  next:     { type: 'string-or-null',required: true },
  previous: { type: 'string-or-null',required: true },
  results:  { type: 'array',         required: true },
};
