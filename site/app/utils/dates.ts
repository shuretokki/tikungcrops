// SPDX-FileCopyrightText: Copyright © 2026 Tri Rianto Utomo
// SPDX-License-Identifier: Apache-2.0

const dayLengthMs = 86_400_000
const calendarDatePattern = /^\d{4}-\d{2}-\d{2}$/
const exportTimestampPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/
const longDate = { day: 'numeric', month: 'long', year: 'numeric' } as const
const tikungCalendar = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
})

/**
 * Parse a calendar date without a time zone.
 *
 * @param date - Calendar date in YYYY-MM-DD format.
 * @returns Days since 1 January 1970, or null for a missing or invalid date.
 */
export function calendarDay(date: string | null | undefined): number | null {
  if (!date || !calendarDatePattern.test(date)) return null
  const ms = Date.parse(date)
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === date ? ms / dayLengthMs : null
}

/**
 * Convert a day offset to a calendar date.
 *
 * @param day - Whole days since 1 January 1970.
 * @returns Calendar date in YYYY-MM-DD format.
 * @throws RangeError when day is outside JavaScript's Date range or is not finite.
 */
export function isoDay(day: number): string {
  return new Date(day * dayLengthMs).toISOString().slice(0, 10)
}

/**
 * Read a calendar date in Tikung local time.
 *
 * @param instant - Valid instant to convert to local time.
 * @returns Calendar date in YYYY-MM-DD format.
 * @throws RangeError when instant is invalid.
 */
export function tikungDay(instant: Date): string {
  const parts = tikungCalendar.formatToParts(instant)
  return ['year', 'month', 'day'].map((type) => parts.find((part) => part.type === type)?.value).join('-')
}

/**
 * Display a calendar date in Indonesian across time zones.
 *
 * @param date - Calendar date in YYYY-MM-DD format.
 * @param options - Date display options. Formatting always uses UTC.
 * @returns Formatted date, or null for a missing or invalid date.
 */
export function formatCalendarDate(
  date: string | null | undefined,
  options: Intl.DateTimeFormatOptions = longDate
): string | null {
  const day = calendarDay(date)
  return day === null ? null : new Date(day * dayLengthMs).toLocaleDateString('id-ID', { ...options, timeZone: 'UTC' })
}

/**
 * Display an export date in Indonesian using UTC.
 *
 * @param timestamp - ISO timestamp with an explicit UTC offset or Z.
 * @returns UTC date, or null for a missing or invalid timestamp.
 */
export function formatExportDate(timestamp: string | null | undefined): string | null {
  if (!timestamp || !exportTimestampPattern.test(timestamp) || calendarDay(timestamp.slice(0, 10)) === null) return null
  const ms = Date.parse(timestamp)
  return Number.isFinite(ms) ? new Date(ms).toLocaleDateString('id-ID', { ...longDate, timeZone: 'UTC' }) : null
}
