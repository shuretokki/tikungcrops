// SPDX-FileCopyrightText: Copyright © 2026 Tri Rianto Utomo
// SPDX-License-Identifier: Apache-2.0

import type { OutlookRow } from '~/composables/useArea'
import { calendarDay, isoDay } from './dates'

const weekDays = 7
const horizonDays = 56
const minForecastHa = 0.5

interface HarvestOutlook {
  status: 'unavailable' | 'invalidDate' | 'pending' | 'future' | 'expired' | 'none' | 'belowThreshold' | 'available'
  coverage: { from: string; to: string } | null
  weeks: OutlookRow[]
}

function mondayOf(day: number): number {
  const idx = new Date(isoDay(day)).getUTCDay()
  return day - ((idx + weekDays - 1) % weekDays)
}

/**
 * Select remaining forecast weeks within coverage set by an observation date.
 *
 * @param rows - Exported weekly estimates, or a null or undefined value when unavailable.
 * @param unit - Village name to match against exported rows.
 * @param asOf - Observation cutoff in YYYY-MM-DD format.
 * @param today - Local calendar date in YYYY-MM-DD format, or null before a clock reading.
 * @returns Forecast status, coverage dates if known, and displayable weeks in date order.
 */
export function harvestOutlook(
  rows: OutlookRow[] | null | undefined,
  unit: string,
  asOf: string | null | undefined,
  today: string | null
): HarvestOutlook {
  if (!rows) return { status: 'unavailable', coverage: null, weeks: [] }
  const cutoff = calendarDay(asOf)
  if (cutoff === null) return { status: 'invalidDate', coverage: null, weeks: [] }

  const last = mondayOf(cutoff + horizonDays)
  const end = last + weekDays - 1
  const coverage = { from: isoDay(cutoff), to: isoDay(end) }
  if (today === null) return { status: 'pending', coverage, weeks: [] }
  const now = calendarDay(today)
  if (now === null) return { status: 'invalidDate', coverage, weeks: [] }
  if (now < cutoff) return { status: 'future', coverage, weeks: [] }
  if (now > end) return { status: 'expired', coverage, weeks: [] }

  const first = mondayOf(now)
  const valid = rows.filter((row) => {
    if (row.unit !== unit || !Number.isFinite(row.expected_ha) || row.expected_ha <= 0) return false
    const week = calendarDay(row.week)
    return week !== null && week >= first && week <= last && week === mondayOf(week)
  })
  if (!valid.length) return { status: 'none', coverage, weeks: [] }
  const weeks = valid.filter((row) => row.expected_ha >= minForecastHa).sort((a, b) => a.week.localeCompare(b.week))
  return { status: weeks.length ? 'available' : 'belowThreshold', coverage, weeks }
}
