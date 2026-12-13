<script setup lang="ts">
import type { FeatureCollection } from 'geojson'
import { AREAS, STAGES, formatDate, formatHa, useAreaClientFile, useAreaFile, useAreaRainMonths, useAreaSeasons, type Cell, type CurrentRow, type Meta, type RainRow, type Stage } from '~/composables/useArea'

const t = COPY.landing
const v = t.village
const mine = useMyDesa()
const area = AREAS.tikung
const { data: meta } = await useAreaFile<Meta>(area, 'meta.json')
const { data: current } = await useAreaFile<CurrentRow[]>(area, 'current.json')
const { data: seasons } = await useAreaSeasons(area)
const { data: rainMonths } = await useAreaRainMonths(area)
const { data: desa } = await useAreaFile<FeatureCollection>(area, 'boundaries.geojson')
const { data: cells } = useAreaClientFile<Cell[]>(area, 'cells.json')
const { data: rainRows, status: rainStatus } = useAreaClientFile<RainRow[]>(area, 'rain.json')

const units = computed(() => meta.value?.units ?? [])
const query = ref('')
const shownDesa = computed(() => {
  const search = query.value.trim().toLowerCase()
  return units.value.filter(u => u.unit.toLowerCase().includes(search))
})
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})
const selected = computed({
  get: () => mounted.value && units.value.some(u => u.unit === mine.value) ? mine.value ?? '' : '',
  set: (unit: string) => { mine.value = unit || null }
})
const villageStages = computed(() => stageTotals((current.value ?? []).filter(r => r.unit === selected.value)))
const hasVillageStages = computed(() => Object.values(villageStages.value).some(ha => ha > 0))
const villageDates = computed(() => mainSeasonDates((seasons.value ?? []).filter(s => s.unit === selected.value)))
const villageRain = computed(() => rainByMonth((rainRows.value ?? []).filter(r => r.unit === selected.value), 1)[0])
const districtRain = computed(() => rainMonths.value?.at(-1))

function nextDate(day: number) {
  const now = new Date()
  const typical = new Date(Date.UTC(2001, 0, 1 + day))
  const next = new Date(now.getFullYear(), typical.getUTCMonth(), typical.getUTCDate())
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (next < today) next.setFullYear(next.getFullYear() + 1)
  return next.toLocaleDateString('id-ID', longDate)
}

const longDate = { day: 'numeric', month: 'long', year: 'numeric' } as const
const pct = (value: number) => value.toLocaleString('id-ID', { style: 'percent', maximumFractionDigits: 0 })
const stages = computed(() => stageTotals(current.value ?? []))
const stageSum = computed(() => Object.values(stages.value).reduce((sum, ha) => sum + ha, 0))
const stageOrder: Stage[] = ['planted', 'peaked', 'fallow', 'unknown']
const stageRows = computed(() => stageOrder.map(stage => [
  STAGES[stage].label,
  formatHa(stages.value[stage]),
  pct(stageSum.value ? stages.value[stage] / stageSum.value : 0)
]))

const bands = computed(() => seasonBands(seasons.value ?? []))
const main = computed(() => bands.value.find(b => b.season === 'MT1'))
const todayDay = useToday()
const progress = computed(() => main.value && todayDay.value !== null ? seasonProgress(main.value, todayDay.value) : null)
const stageCaption = computed(() => {
  const readable = stageSum.value - stages.value.unknown
  if (readable <= 0) return t.snapshot.title
  return progress.value === null
    ? t.snapshot.fallow.offSeason(formatDate(meta.value?.as_of, longDate))
    : t.snapshot.fallow.title(pct(stages.value.fallow / readable))
})
const outlines = computed(() => desaOutlines(desa.value))
const labels = computed(() => units.value.map(u => ({ name: u.unit, lon: u.lon, lat: u.lat })))

definePageMeta({ layout: 'tiles' })
useSeoMeta({ title: t.seoTitle, description: () => t.description(units.value.length) })
</script>

<template>
  <div>
    <section
      id="desa"
      class="tile-cool scroll-mt-16 py-6 sm:py-10"
      data-figure="cari-desamu"
    >
      <UContainer>
        <div class="mx-auto max-w-[56rem] border border-default border-t-4 border-t-primary bg-default">
          <header class="flex flex-wrap items-end justify-between gap-4 p-4 sm:px-6">
            <div>
              <h1 class="text-section font-semibold leading-tight sm:text-section">
                {{ v.title }}
              </h1>
              <p
                v-if="selected"
                class="mt-1 text-sm text-muted"
              >
                {{ COPY.desa.now.asOf(formatDate(meta?.as_of, longDate)) }}
              </p>
            </div>
            <label
              for="desa-saya"
              class="grid min-w-0 gap-1 text-sm font-medium max-sm:w-full"
            >
              {{ v.choose }}
              <select
                id="desa-saya"
                v-model="selected"
                class="min-h-11 w-full rounded-none border border-accented bg-(--ui-bg-search) px-3 text-base text-default sm:w-56"
              >
                <option value="">{{ v.choose }}</option>
                <option
                  v-for="u in units"
                  :key="u.unit"
                  :value="u.unit"
                >
                  {{ u.unit }}
                </option>
              </select>
            </label>
          </header>

          <template v-if="selected">
            <div class="grid gap-3 border-t border-default px-4 py-3 sm:px-6">
              <h2 class="text-feature font-semibold sm:text-feature">
                {{ COPY.desa.now.title }}
              </h2>
              <StageBar
                v-if="hasVillageStages"
                :totals="villageStages"
              />
              <p
                v-else
                class="text-sm text-muted"
              >
                {{ v.stagesEmpty }}
              </p>
            </div>
            <div class="grid border-t border-default sm:grid-cols-2 sm:divide-x sm:divide-default">
              <div class="p-4 sm:px-6">
                <h2 class="text-feature font-semibold sm:text-feature">
                  {{ v.dates }}
                </h2>
                <dl
                  v-if="villageDates"
                  class="mt-2 grid grid-cols-2 gap-3 tabular-nums"
                >
                  <div>
                    <dt class="text-sm text-muted">
                      {{ COPY.desa.schedule.plant }}
                    </dt>
                    <dd class="font-semibold">
                      {{ nextDate(villageDates.plant) }}
                    </dd>
                  </div>
                  <div>
                    <dt class="text-sm text-muted">
                      {{ COPY.desa.schedule.harvest }}
                    </dt>
                    <dd class="font-semibold">
                      {{ nextDate(villageDates.harvest) }}
                    </dd>
                  </div>
                </dl>
                <p
                  v-else
                  class="mt-2 text-sm text-muted"
                >
                  {{ COPY.desa.schedule.none }}
                </p>
              </div>
              <div class="border-t border-default p-4 sm:border-t-0 sm:px-6">
                <h2 class="text-feature font-semibold sm:text-feature">
                  {{ v.rain }}
                </h2>
                <p
                  class="mt-2 text-sm"
                  role="status"
                >
                  {{ villageRain ? rainPlain(villageRain) : rainStatus === 'idle' || rainStatus === 'pending' ? v.rainLoading : v.rainEmpty }}
                </p>
              </div>
            </div>
            <div class="border-t border-default px-4 py-3 sm:px-6">
              <UButton
                :to="`/desa/${encodeURIComponent(selected)}`"
                :label="COPY.desa.mineOpen(selected)"
                trailing-icon="i-lucide-arrow-right"
                size="sm"
                class="min-h-11"
              />
            </div>
          </template>
        </div>
      </UContainer>
    </section>

    <section
      class="border-y border-default py-8 sm:py-12"
      data-figure="ringkasan-singkat"
    >
      <UContainer class="grid gap-4">
        <h2>{{ t.snapshot.title }}</h2>
        <div class="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div
            class="h-72 overflow-hidden border border-default sm:h-[26rem]"
            data-figure="peta-beranda"
          >
            <ClientOnly>
              <AreaMap
                :outer="null"
                :inner="desa"
                :cells="cells"
                :labels="labels"
                :selected="null"
                @select="(u: string) => navigateTo(`/desa/${encodeURIComponent(u)}`)"
              />
              <template #fallback>
                <div class="flex h-full items-center justify-center bg-muted text-sm text-muted">
                  {{ t.mapLoading }}
                </div>
              </template>
            </ClientOnly>
          </div>
          <div class="grid min-w-0 gap-3">
            <h3>{{ COPY.desa.now.title }}</h3>
            <p class="text-sm text-muted">
              {{ COPY.desa.now.asOf(formatDate(meta?.as_of, longDate)) }}
            </p>
            <StageBar
              v-if="stageSum"
              :totals="stages"
            />
            <ChartTable
              :caption="stageCaption"
              :columns="[t.now.columns.stage, t.now.columns.ha, t.now.columns.share]"
              :rows="stageRows"
            />
            <p
              v-if="districtRain"
              class="border-t border-default pt-3 text-sm"
            >
              {{ rainPlain(districtRain) }}
            </p>
          </div>
        </div>
        <details class="border-y border-default">
          <summary class="min-h-11 cursor-pointer py-3 font-semibold">
            {{ v.directory }}
          </summary>
          <UInput
            v-model="query"
            icon="i-lucide-search"
            name="cari-desa"
            type="search"
            autocomplete="off"
            :aria-label="t.desa.search"
            :placeholder="t.desa.search"
            class="mb-3 w-full sm:w-80"
            :ui="{ base: 'min-h-11 text-base' }"
          />
          <ul
            v-if="shownDesa.length"
            class="grid gap-x-6 pb-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            <li
              v-for="u in shownDesa"
              :key="u.unit"
              class="border-t border-default"
            >
              <NuxtLink
                :to="`/desa/${encodeURIComponent(u.unit)}`"
                class="flex min-h-11 items-center gap-3 py-1 hover:underline"
              >
                <svg
                  v-if="outlines"
                  :viewBox="outlines.viewBox"
                  class="size-8 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    v-for="p in outlines.paths"
                    :key="p.unit"
                    :d="p.d"
                    :fill="p.unit === u.unit ? 'var(--ui-interactive)' : 'var(--ui-bg-accented)'"
                    stroke="var(--ui-bg)"
                    stroke-width="0.6"
                  />
                </svg>
                {{ u.unit }}
              </NuxtLink>
            </li>
          </ul>
          <p
            v-else
            class="pb-3 text-sm text-muted"
          >
            {{ t.desa.empty }}
          </p>
        </details>
        <details
          v-if="main"
          class="border-b border-default pb-2"
        >
          <summary class="min-h-11 cursor-pointer py-2 font-semibold">
            {{ t.calendar.title(monthName(main.start)) }}
          </summary>
          <div class="grid gap-3 pb-3">
            <p
              v-if="progress !== null"
              class="text-sm"
            >
              {{ t.snapshot.season.during(pct(progress)) }}
            </p>
            <UProgress
              v-if="progress !== null"
              :model-value="progress * 100"
              :max="100"
              color="neutral"
              size="lg"
              :aria-label="t.progress.label(pct(progress))"
              :ui="{ base: 'rounded-none', indicator: 'rounded-none' }"
            />
            <SeasonCalendar
              :bands="bands"
              :today="todayDay"
            />
            <NuxtLink
              to="/kalender"
              class="justify-self-start underline"
            >{{ t.calendar.link }}</NuxtLink>
          </div>
        </details>
      </UContainer>
    </section>

    <section class="tile-parchment py-6 sm:py-8">
      <UContainer class="grid gap-3">
        <h2 class="text-card font-semibold sm:text-card">
          {{ v.guide }}
        </h2>
        <ul class="grid gap-2 text-sm text-muted sm:grid-cols-3 sm:gap-6">
          <li>{{ v.guideStages }}</li>
          <li>{{ v.guideDates }}</li>
          <li>{{ v.guideRain }}</li>
        </ul>
        <NuxtLink
          to="/faq"
          class="justify-self-start text-sm underline"
        >{{ COPY.faq.title }}</NuxtLink>
        <div
          id="pilih"
          class="scroll-mt-20"
        >
          <ScopePicker />
        </div>
      </UContainer>
    </section>
  </div>
</template>
