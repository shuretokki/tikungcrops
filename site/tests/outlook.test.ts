// SPDX-FileCopyrightText: Copyright © 2026 Tri Rianto Utomo
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest'
import type { OutlookRow } from '../app/composables/useArea'
import { harvestOutlook } from '../app/utils/outlook'

const observationDate = '2026-01-07'
const row = (week: string, ha = 1, unit = 'A'): OutlookRow => ({ unit, week, expected_ha: ha, cells: 3 })

describe('harvestOutlook', () => {
  it('keeps the current week on Sunday and drops it on the next Monday', () => {
    const rows = [row('2026-01-12'), row('2026-01-05')]
    expect(harvestOutlook(rows, 'A', observationDate, '2026-01-11').weeks).toEqual([rows[1], rows[0]])
    expect(harvestOutlook(rows, 'A', observationDate, '2026-01-12').weeks).toEqual([rows[0]])
  })

  it('keeps the final eligible week through Sunday and expires on Monday', () => {
    const rows = [row('2026-03-02'), row('2026-03-09')]
    expect(harvestOutlook(rows, 'A', observationDate, '2026-03-08')).toEqual({
      status: 'available',
      coverage: { from: observationDate, to: '2026-03-08' },
      weeks: [rows[0]]
    })
    expect(harvestOutlook(rows, 'A', observationDate, '2026-03-09').status).toBe('expired')
  })

  it('distinguishes missing exports, no estimates and weeks below the area threshold', () => {
    expect(harvestOutlook(null, 'A', observationDate, observationDate).status).toBe('unavailable')
    expect(harvestOutlook([], 'A', observationDate, observationDate).status).toBe('none')
    const rows = [row('2026-01-05', 0), row('2026-01-12', 3, 'B'), row('2026-02-30'), row('2026-01-13')]
    expect(harvestOutlook(rows, 'A', observationDate, observationDate).status).toBe('none')
    rows.push(row('2026-01-12', 0.499))
    expect(harvestOutlook(rows, 'A', observationDate, observationDate).status).toBe('belowThreshold')
    const shown = row('2026-01-19', 0.5)
    expect(harvestOutlook([...rows, shown], 'A', observationDate, observationDate).weeks).toEqual([shown])
  })

  it('withholds estimates before mount or when a date cannot support the forecast', () => {
    const rows = [row('2026-01-12')]
    expect(harvestOutlook(rows, 'A', observationDate, null)).toMatchObject({ status: 'pending', weeks: [] })
    expect(harvestOutlook(rows, 'A', observationDate, '2026-01-06')).toMatchObject({ status: 'future', weeks: [] })
    expect(harvestOutlook(rows, 'A', undefined, observationDate).status).toBe('invalidDate')
    expect(harvestOutlook(rows, 'A', '2026-02-30', observationDate).status).toBe('invalidDate')
    expect(harvestOutlook(rows, 'A', observationDate, 'invalid').status).toBe('invalidDate')
  })
})
