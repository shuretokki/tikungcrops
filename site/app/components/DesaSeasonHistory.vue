<script setup lang="ts">
import { formatDate, formatHa } from '~/composables/useArea'
import type { OutlookRow } from '~/composables/useArea'
import type { SeasonYear } from '~/utils/landing'

const props = defineProps<{
  unit: string
  today: number | null
  history: SeasonYear[]
  weeks: OutlookRow[]
  harvestLine: string | null
  harvestDay: number | null
  formatDay: (day: number) => string
}>()

const t = COPY.desa
const historyRows = computed(() => props.history.map(h => ({ unit: props.unit, plant: h.plant, harvest: h.harvest, label: COPY.history.label(h.year) })))
const weekMax = computed(() => Math.max(1, ...props.weeks.map(w => w.expected_ha)))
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
            <span class="text-sm text-muted tabular-nums">{{ t.harvest.row(formatDate(w.week, { day: 'numeric', month: 'short' }), formatHa(w.expected_ha)) }}</span>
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
          {{ t.harvest.empty(harvestDay === null ? null : formatDay(harvestDay)) }}
        </p>
      </div>
    </div>
  </section>
</template>
