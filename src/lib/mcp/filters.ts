/**
 * Makes free text safe to embed in a PostgREST `or(...)` filter: drops the
 * characters that act as filter syntax or wildcards, so the text can only be
 * matched literally and never adds conditions of its own.
 */
export function sanitizeSearchTerm(value: string): string {
  return value.replace(/[%*"\\(),]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}
