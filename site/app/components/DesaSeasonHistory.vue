<script setup lang="ts">
import { formatHa } from '~/composables/useArea'
import type { MainSeasonDates, SeasonYear } from '~/utils/landing'
import type { harvestOutlook } from '~/utils/outlook'

const props = defineProps<{
  unit: string
  today: number | null
  history: SeasonYear[]
  forecast: ReturnType<typeof harvestOutlook>
  typicalSeason: MainSeasonDates | null
  formatDay: (day: number) => string
}>()

const t = COPY.desa
const historyRows = computed(() => props.history.map(h => ({ unit: props.unit, plant: h.plant, harvest: h.harvest, label: COPY.history.label(h.year) })))
const coverage = computed(() => {
  const from = formatCalendarDate(props.forecast.coverage?.from)
  const to = formatCalendarDate(props.forecast.coverage?.to)
  return from && to ? t.harvest.coverage(from, to) : null
})
const weeks = computed(() => props.forecast.weeks)
const weekMax = computed(() => Math.max(1, ...weeks.value.map(w => w.expected_ha)))
const weekLabel = (date: string) => formatCalendarDate(date, { day: 'numeric', month: 'long' }) ?? ''
const forecastHa = (ha: number) => `${ha.toLocaleString('id-ID', { maximumFractionDigits: 3 })} ha`

// The range comes from the calibrated weekly curve. A desa with fewer than three forecast cells shows no sentence, because the range would be too thin to trust.
const minCells = 3
const harvestLine = computed(() => {
  const w = weeks.value
  const first = w[0]
  const last = w.at(-1)
  if (!first || !last || Math.max(...w.map(x => x.cells)) < minCells) return null
  const peak = w.reduce((a, b) => (b.expected_ha > a.expected_ha ? b : a))
  return t.harvest.summary(weekLabel(peak.week), weekLabel(first.week), weekLabel(last.week))
})
</script>

<template>
  <section class="tile flex flex-col gap-10">
    <h2 class="text-3xl/[1.15] font-semibold text-balance sm:text-[2.5rem]/[1.1]">
      {{ t.groups.history }}
    </h2>
    <div class="grid gap-10 lg:grid-cols-[3fr_2fr]">
      <div
        v-if="history.length"
        class="flex flex-col gap-6"
      >
        <div class="flex flex-col gap-2">
          <h3 class="text-xl font-semibold">
            {{ COPY.history.title }}
          </h3>
          <p class="text-muted">
            {{ COPY.history.body }}
          </p>
        </div>
        <DesaSchedule
          :rows="historyRows"
          :today="today"
          :show-today="false"
          ordered
          :note="COPY.history.note"
        />
        <ChartTable
          :caption="COPY.history.title"
          :columns="[COPY.history.columns.season, COPY.history.columns.plant, COPY.history.columns.harvest, COPY.history.columns.ha]"
          :rows="history.map(h => [COPY.history.label(h.year), formatDay(h.plant), formatDay(h.harvest), formatHa(h.ha)])"
        />
      </div>
      <div class="flex flex-col gap-6">
        <h3 class="text-xl font-semibold">
          {{ t.harvest.title }}
        </h3>
        <p
          v-if="coverage"
          class="text-sm text-muted"
        >
          {{ coverage }}
        </p>
        <p
          v-if="harvestLine"
          class="font-semibold"
        >
          {{ harvestLine }}
        </p>
        <ul
          v-if="weeks.length"
          class="flex flex-col gap-3"
        >
          <li
            v-for="w in weeks"
            :key="w.week"
            class="grid grid-cols-[1fr_12rem] items-center gap-3"
          >
            <span class="h-3 rounded-sm bg-muted">
              <span
                class="block h-full rounded-sm bg-(--viz-2)"
                :style="{ width: `${(w.expected_ha / weekMax) * 100}%` }"
              />
            </span>
            <span class="text-sm text-muted tabular-nums">{{ t.harvest.row(weekLabel(w.week), forecastHa(w.expected_ha)) }}</span>
          </li>
        </ul>
        <p
          v-else
          class="flex items-center gap-3 rounded-md bg-muted p-4 text-sm"
        >
          <UIcon
            name="i-lucide-calendar-clock"
            class="size-5 shrink-0 text-(--ui-primary)"
          />
          {{ t.harvest.status[forecast.status] }}
        </p>
        <p
          v-if="!weeks.length && typicalSeason"
          class="text-sm text-muted"
        >
          {{ t.summary.usual(formatDay(typicalSeason.plant), formatDay(typicalSeason.harvest)) }}
        </p>
      </div>
    </div>
  </section>
</template>
