/*
 * A failed API read as one short log line, so a page that says it did not load can be traced in the server's logs.
 * Nothing of the person: no server message that could quote a value.
 */

/** Control characters and line or paragraph separators: a value that carries them could forge or erase a log line. */
const UNSAFE = /[\p{Cc}\u2028\u2029]+/gu;

/** A value as plain text for one log line: control characters as a space, cut to `length`; empty when not text. */
export function logTextOf(value: unknown, length: number): string {
  return typeof value === 'string' ? value.replace(UNSAFE, ' ').trim().slice(0, length) : '';
}

/** The most errors a log line names, and its length. */
const FAULT_ERRORS = 3;
const FAULT_LENGTH = 300;
/** The codes whose message is the API's fixed words about the query, never a value it was given. */
const MESSAGE_CODES: ReadonlySet<string> = new Set(['GRAPHQL_PARSE_FAILED', 'GRAPHQL_VALIDATION_FAILED']);
const MESSAGE_LENGTH = 120;

type ApiError = { message?: unknown; path?: unknown; extensions?: { code?: unknown } };

/** One error as `path [CODE]`, with its message cut short only for a code whose message carries no value. */
function errorFaultOf(error: ApiError): string {
  const path = Array.isArray(error.path) ? error.path.join('.') : '(no path)';
  const code = typeof error.extensions?.code === 'string' ? error.extensions.code : 'NO_CODE';
  const words = MESSAGE_CODES.has(code) ? `: ${String(error.message).slice(0, MESSAGE_LENGTH)}` : '';
  return `${path} [${code}]${words}`;
}

/**
 * A failed read in one short line: the API's errors by path and code (the first three, then how many more), else the
 * request's own message. No server message that could quote a value, so nothing of the person.
 */
export function readFaultOf(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  let line = message;
  try {
    const errors = JSON.parse(message) as ApiError[];
    if (Array.isArray(errors) && errors.length) {
      const named = errors.slice(0, FAULT_ERRORS).map(errorFaultOf).join('; ');
      line = errors.length > FAULT_ERRORS ? `${named} (+${errors.length - FAULT_ERRORS} more)` : named;
    }
  } catch {
    // Not the API's errors: the request's message as it is.
  }
  return logTextOf(line, FAULT_LENGTH);
}
