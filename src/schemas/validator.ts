/**
 * Lightweight schema validation without external dependencies.
 * Returns a list of human-readable error strings so callers can compose
 * assertion messages rather than throwing immediately.
 */

export type FieldType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'array'
  | 'object'
  | 'string-or-null'
  | 'url-string'
  | 'url-array'
  | 'iso8601';

export interface FieldRule {
  type: FieldType;
  required: boolean;
}

export type Schema = Record<string, FieldRule>;

const ISO_8601 = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const SWAPI_URL = /^https:\/\/swapi\.dev\/api\//;
const HTTPS_URL = /^https:\/\//;

function typeOf(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

function checkField(field: string, value: unknown, rule: FieldRule): string | null {
  const actual = typeOf(value);

  switch (rule.type) {
    case 'string':
      if (actual !== 'string') return `"${field}": expected string, got ${actual}`;
      break;

    case 'number':
      if (actual !== 'number') return `"${field}": expected number, got ${actual}`;
      break;

    case 'boolean':
      if (actual !== 'boolean') return `"${field}": expected boolean, got ${actual}`;
      break;

    case 'array':
      if (actual !== 'array') return `"${field}": expected array, got ${actual}`;
      break;

    case 'object':
      if (actual !== 'object') return `"${field}": expected object, got ${actual}`;
      break;

    case 'string-or-null':
      if (value !== null && actual !== 'string')
        return `"${field}": expected string|null, got ${actual}`;
      break;

    case 'url-string':
      if (actual !== 'string') return `"${field}": expected URL string, got ${actual}`;
      if (!HTTPS_URL.test(value as string))
        return `"${field}": value is not a valid HTTPS URL — "${value}"`;
      break;

    case 'url-array': {
      if (actual !== 'array') return `"${field}": expected URL array, got ${actual}`;
      const items = value as unknown[];
      for (let i = 0; i < items.length; i++) {
        if (typeof items[i] !== 'string' || !SWAPI_URL.test(items[i] as string))
          return `"${field}[${i}]": not a valid SWAPI URL — "${items[i]}"`;
      }
      break;
    }

    case 'iso8601':
      if (actual !== 'string') return `"${field}": expected ISO-8601 string, got ${actual}`;
      if (!ISO_8601.test(value as string))
        return `"${field}": not ISO-8601 format — "${value}"`;
      break;
  }

  return null;
}

export function validateSchema(
  body: Record<string, unknown>,
  schema: Schema,
): string[] {
  const errors: string[] = [];

  for (const [field, rule] of Object.entries(schema)) {
    if (!(field in body)) {
      if (rule.required) errors.push(`Missing required field: "${field}"`);
      continue;
    }
    const error = checkField(field, body[field], rule);
    if (error) errors.push(error);
  }

  return errors;
}
