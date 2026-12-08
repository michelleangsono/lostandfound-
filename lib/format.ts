/** All dates in the app are displayed in Jakarta time (UTC+7, no DST). */
export const APP_TIME_ZONE = "Asia/Jakarta"

/**
 * PostgREST returns `timestamp without time zone` columns (reports.createdAt,
 * items.dateAdded, itemsPhotos.updatedAt, claims.claimTime) without an offset.
 * They are stored in UTC, but `new Date("…T15:09:02.89")` would be parsed as
 * local time, so pin offset-less values to UTC before formatting.
 */
const NAIVE_TIMESTAMP =
  /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d{1,9})?)?$/

function parseTimestamp(value: string): Date {
  const trimmed = value.trim()
  const normalized = NAIVE_TIMESTAMP.test(trimmed)
    ? `${trimmed.replace(" ", "T")}Z`
    : trimmed
  return new Date(normalized)
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—"
  const date = parseTimestamp(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: APP_TIME_ZONE,
  })
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—"
  const date = parseTimestamp(value)
  if (Number.isNaN(date.getTime())) return "—"
  const formatted = date.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: APP_TIME_ZONE,
  })
  return `${formatted} WIB`
}
