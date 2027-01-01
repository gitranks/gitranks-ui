/** How long one read of the findings may take: an API that hangs is a failed read, and the visitor is told so. */
export const FINDINGS_READ_TIMEOUT_MS = 10_000;
