// SPDX-FileCopyrightText: Copyright © 2026 Tri Rianto Utomo
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest'
import { calendarDay, formatCalendarDate, formatExportDate, tikungDay } from '../app/utils/dates'

describe('site dates', () => {
  it('keeps observation dates stable and formats the separate export instant in UTC', () => {
    expect(formatCalendarDate('2026-01-04', { day: 'numeric', month: 'long', timeZone: 'America/Los_Angeles' })).toBe(
      '4 Januari'
    )
    expect(formatExportDate('2026-01-05T06:00:00+07:00')).toBe('4 Januari 2026')
    expect(formatExportDate('2026-01-05T06:00:00+00:00')).toBe('5 Januari 2026')
  })

  it('rejects missing, invalid and wrong-kind dates', () => {
    expect(formatCalendarDate(undefined)).toBeNull()
    expect(formatCalendarDate('2026-02-29')).toBeNull()
    expect(formatCalendarDate('2026-01-05T00:00:00Z')).toBeNull()
    expect(formatExportDate('2026-01-05')).toBeNull()
    expect(formatExportDate('2026-02-30T00:00:00+00:00')).toBeNull()
    expect(calendarDay('1970-01-01')).toBe(0)
  })

  it('rolls over to Monday at midnight in Tikung', () => {
    expect(tikungDay(new Date('2026-01-11T16:59:59Z'))).toBe('2026-01-11')
    expect(tikungDay(new Date('2026-01-11T17:00:00Z'))).toBe('2026-01-12')
  })
})
