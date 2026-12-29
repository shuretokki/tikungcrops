// SPDX-FileCopyrightText: Copyright © 2026 Tri Rianto Utomo
// SPDX-License-Identifier: Apache-2.0

// Values the comparison page ranks, one number per desa or kecamatan.

import type { CurrentRow, IntensityRow } from '~/composables/useArea'

export interface Entry {
  unit: string
  value: number
}

export function hasCompleteIntensity(row: IntensityRow): row is IntensityRow & { ip_all: number } {
  return row.complete && row.ip_all !== null
}

// Cropping intensity of the newest year that has a full set of scenes.
// It counts every season on the paddy map and not only seasons flagged as rice.
// The rice flag loses about 40 percent of the rice in some kecamatan, so ranking by it put those kecamatan too low.
// In 2021 the all-season column tracked DKPP harvests per hectare better (Spearman 0.58 against 0.40).
export function latestIntensity(rows: IntensityRow[]): { year: number | null; entries: Entry[] } {
  const ok = rows.filter(hasCompleteIntensity)
  if (!ok.length) return { year: null, entries: [] }
  const year = Math.max(...ok.map((r) => r.year))
  return { year, entries: ok.filter((r) => r.year === year).map((r) => ({ unit: r.unit, value: r.ip_all })) }
}

// Share of the readable paddy that is planted or close to harvest.
// Cells hidden by cloud are left out, so a cloudy week does not look like a resting field.
export function growingShare(rows: CurrentRow[]): Entry[] {
  const sums = new Map<string, { growing: number; known: number }>()
  for (const r of rows) {
    if (!r.stage || r.stage === 'unknown') continue
    const s = sums.get(r.unit) ?? { growing: 0, known: 0 }
    s.known += r.paddy_ha
    if (r.stage === 'planted' || r.stage === 'peaked') s.growing += r.paddy_ha
    sums.set(r.unit, s)
  }
  return [...sums.entries()].filter(([, s]) => s.known > 0).map(([unit, s]) => ({ unit, value: s.growing / s.known }))
}

/**
 * Compare numbers with missing values last in each direction.
 *
 * @param left - First value to compare, or undefined when missing.
 * @param right - Second value to compare, or undefined when missing.
 * @param descending - True to put larger values first.
 * @returns Negative if left comes first. Positive if right comes first. Zero for a tie.
 */
export function compareValues(left: number | undefined, right: number | undefined, descending: boolean): number {
  if (left === undefined) return right === undefined ? 0 : 1
  if (right === undefined) return -1
  return descending ? right - left : left - right
}

/**
 * Scale a comparison bar with a minimum visible width for positive values.
 *
 * @param value - Metric value for one unit.
 * @param maximum - Largest value for this metric.
 * @returns Width as a percentage. If value or maximum is nonpositive, width is zero.
 */
export function comparisonBarPercent(value: number, maximum: number): number {
  return value > 0 && maximum > 0 ? Math.max(3, (value / maximum) * 100) : 0
}

/**
 * Sort units by descending metric value and break ties by unit name.
 *
 * @param entries - Units with numeric values.
 * @returns A sorted copy, or an empty array when no entries exist.
 */
export function rank(entries: Entry[]): Entry[] {
  return [...entries].sort((a, b) => compareValues(a.value, b.value, true) || a.unit.localeCompare(b.unit))
}

// Position of one unit in the ranking, with the number of ranked units. Null when the unit has no value.
export function placeOf(entries: Entry[], unit: string): { place: number; total: number } | null {
  const ranked = rank(entries)
  const i = ranked.findIndex((e) => e.unit === unit)
  return i < 0 ? null : { place: i + 1, total: ranked.length }
}
