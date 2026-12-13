<script setup lang="ts">
import type { FeatureCollection } from 'geojson'
import { AREAS, formatDate, formatHa, useAreaClientFile, useAreaFile, useAreaRainMonths, useAreaSeasons, type Cell, type CurrentRow, type IntensityRow, type Meta, type OutlookRow } from '~/composables/useArea'
import desaImages from '~/data/desa-images.json'

const t = COPY.desa
const sectionLinks = [
  { href: '#ringkasan', label: t.sections.overview },
  { href: '#jadwal', label: t.sections.schedule },
  { href: '#curah-hujan', label: t.sections.rainfall },
  { href: '#perbandingan', label: t.sections.comparison },
  { href: '#panen', label: t.sections.harvest }
]
const route = useRoute()
const unit = computed(() => String(route.params.unit))
const area = AREAS.tikung
const { data: meta } = await useAreaFile<Meta>(area, 'meta.json')
const { data: current } = await useAreaFile<CurrentRow[]>(area, 'current.json')
const { data: outlook } = await useAreaFile<OutlookRow[]>(area, 'outlook.json')
const { data: seasons } = await useAreaSeasons(area)
const { data: intensity } = await useAreaFile<IntensityRow[]>(area, 'intensity.json')
const { data: rainMonths } = await useAreaRainMonths(area, unit)
const { data: desa } = await useAreaFile<FeatureCollection>(area, 'boundaries.geojson')
const { data: cells } = useAreaClientFile<Cell[]>(area, 'cells.json')

type DesaImage = { file: string, width: number, height: number, outline: string, date: string }
const images: Record<string, DesaImage> = desaImages
const info = computed(() => meta.value?.units.find(u => u.unit === unit.value))
const photo = computed(() => images[unit.value])
const labels = computed(() => (meta.value?.units ?? []).map(u => ({ name: u.unit, lon: u.lon, lat: u.lat })))
const today = useToday()
const day = (d: number) => new Date(Date.UTC(2001, 0, 1 + d)).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', timeZone: 'UTC' })

const stages = computed(() => stageTotals((current.value ?? []).filter(r => r.unit === unit.value)))
const mt1 = computed(() => mainSeasonDates((seasons.value ?? []).filter(s => s.unit === unit.value)))
const schedule = computed(() => (mt1.value ? [{ unit: unit.value, plant: mt1.value.plant, harvest: mt1.value.harvest }] : []))
const history = computed(() => seasonHistory((seasons.value ?? []).filter(s => s.unit === unit.value)))
const historyRows = computed(() => history.value.map(h => ({ unit: unit.value, plant: h.plant, harvest: h.harvest, label: COPY.history.label(h.year) })))
const onset = computed(() => onsetShift((seasons.value ?? []).filter(s => s.unit === unit.value)))
const summary = computed(() => (mt1.value ? [t.summary.usual(day(mt1.value.plant), day(mt1.value.harvest)), ...(onset.value ? [t.summary.onset(onset.value.shift, onset.value.year)] : [])].join(' ') : null))
const lastRain = computed(() => rainMonths.value?.at(-1))
// The percentage of growing sawah says how many hectares it is out of, so a small number of hectares is not mistaken for a large desa.
function basisOf(key: string) {
  if (key !== 'tumbuh') return ''
  const known = stages.value.planted + stages.value.peaked + stages.value.fallow
  return t.compare.basisTumbuh(formatHa(stages.value.planted + stages.value.peaked), formatHa(known))
}
// The harvest weeks and the timing line depend on today's date, so they are set in the browser once the page has loaded.
const todayMs = ref<number | null>(null)
onMounted(() => {
  todayMs.value = Date.now()
})
// The rain advice only shows when planting is within 30 days and the rain data is not older than about six weeks, so old dry months never decide the advice.
const adviceOn = computed(() => {
  if (todayMs.value === null || !mt1.value || !lastRain.value) return false
  const now = dayOfYear(`2001-${new Date(todayMs.value).toISOString().slice(5, 10)}`)
  const ahead = (mt1.value.plant - now + 365) % 365
  const monthEnd = Date.UTC(lastRain.value.year, lastRain.value.month, 1)
  return ahead <= 30 && todayMs.value - monthEnd <= 45 * 86_400_000
})
const timing = computed(() => {
  if (todayMs.value === null || !mt1.value) return null
  const now = dayOfYear(`2001-${new Date(todayMs.value).toISOString().slice(5, 10)}`)
  const { plant, harvest } = mt1.value
  const sincePlant = (now - plant + 365) % 365
  const length = (harvest - plant + 365) % 365
  const ahead = (plant - now + 365) % 365
  const r = t.timing
  if (sincePlant <= length) return length - sincePlant <= 30 ? r.harvestSoon(day(harvest)) : r.during
  return ahead <= 30 ? r.near(ahead, day(plant)) : r.before(day(plant))
})
const mine = useMyDesa()
const isMine = computed(() => mine.value === unit.value)
function toggleMine() {
  mine.value = isMine.value ? null : unit.value
}
function share() {
  const text = `${t.shareText(unit.value, summary.value ?? '')} ${window.location.href}`
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
}

// Same eight-week window as the Beranda page, so both pages agree.
const HORIZON_DAYS = 56
const weeks = computed(() => {
  const asOf = meta.value?.as_of ? new Date(meta.value.as_of).getTime() : 0
  return (outlook.value ?? [])
    .filter((o) => {
      const dt = new Date(o.week).getTime() - asOf
      const notPast = todayMs.value === null || new Date(o.week).getTime() >= todayMs.value - 6 * 86_400_000
      return o.unit === unit.value && o.expected_ha >= 0.5 && notPast && dt >= -6 * 86_400_000 && dt <= HORIZON_DAYS * 86_400_000
    })
    .sort((a, b) => a.week.localeCompare(b.week))
})
const weekMax = computed(() => Math.max(1, ...weeks.value.map(w => w.expected_ha)))

// The range comes from the calibrated weekly curve. A desa with fewer than three forecast cells shows no sentence, because the range would be too thin to trust.
const MIN_CELLS = 3
const harvestLine = computed(() => {
  const w = weeks.value
  const first = w[0]
  const last = w.at(-1)
  if (!first || !last || Math.max(...w.map(x => x.cells)) < MIN_CELLS) return null
  const peak = w.reduce((a, b) => (b.expected_ha > a.expected_ha ? b : a))
  const label = (d: string) => formatDate(d, { day: 'numeric', month: 'long' })
  return t.harvest.summary(label(peak.week), label(first.week), label(last.week))
})

// The place of this desa among the desa of Tikung, for the same three measures as the comparison page.
const places = computed(() => {
  const sets: Record<'intensitas' | 'tumbuh', Entry[]> = {
    intensitas: latestIntensity(intensity.value ?? []).entries,
    tumbuh: growingShare(current.value ?? [])
  }
  return (Object.keys(sets) as (keyof typeof sets)[]).flatMap((key) => {
    const own = sets[key].find(e => e.unit === unit.value)
    const spot = placeOf(sets[key], unit.value)
    if (!own || !spot) return []
    return [{ key, label: COPY.bandingkan.metrics[key].label, text: COPY.bandingkan.metrics[key].value(own.value), ...spot }]
  })
})

const rainMm = (v: number) => Math.round(v).toLocaleString('id-ID')
const orDash = (v?: number) => (v === undefined ? '-' : rainMm(v))
const monthLabel = (m: RainMonth) => new Date(Date.UTC(m.year, m.month - 1, 1)).toLocaleDateString('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' })

definePageMeta({ layout: 'tiles' })
useSeoMeta({ title: () => t.seoTitle(unit.value) })
</script>

<template>
  <div>
    <UContainer class="pb-12">
      <nav :aria-label="t.breadcrumbLabel">
        <ol class="flex flex-wrap items-center gap-x-2 gap-y-1 py-4 text-sm">
          <li>
            <NuxtLink
              to="/"
              class="hover:underline"
            >{{ COPY.nav.beranda }}</NuxtLink>
          </li>
          <li class="flex items-center gap-2">
            <UIcon
              name="i-lucide-chevron-right"
              class="size-3 shrink-0 text-muted"
              aria-hidden="true"
            />
            <NuxtLink
              to="/desa"
              class="hover:underline"
            >{{ t.breadcrumbDirectory }}</NuxtLink>
          </li>
          <li class="flex min-w-0 items-center gap-2">
            <UIcon
              name="i-lucide-chevron-right"
              class="size-3 shrink-0 text-muted"
              aria-hidden="true"
            />
            <span
              aria-current="page"
              class="wrap-anywhere text-muted"
            >{{ unit }}</span>
          </li>
        </ol>
      </nav>

      <section
        class="grid items-center gap-8 pt-6"
        :class="photo ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:gap-12' : ''"
      >
        <div class="flex max-w-[675px] min-w-0 flex-col items-start gap-4">
          <ScopeChip />
          <h1 class="wrap-anywhere font-normal">
            {{ t.title(unit) }}
          </h1>
          <p class="text-muted">
            {{ info ? t.description(unit) : t.notFound }}
          </p>
          <p
            v-if="summary"
            class="text-feature"
          >
            {{ summary }}
          </p>
          <div class="flex flex-wrap items-center gap-3 pt-2">
            <ClientOnly>
              <UButton
                :label="isMine ? t.isMine : t.mine"
                :icon="isMine ? 'i-lucide-map-pin-check' : 'i-lucide-map-pin-plus'"
                :color="isMine ? 'neutral' : 'primary'"
                :variant="isMine ? 'outline' : 'solid'"
                class="min-h-9"
                :aria-pressed="isMine"
                @click="toggleMine"
              />
            </ClientOnly>
            <UButton
              :label="t.back"
              to="/desa"
              icon="i-lucide-arrow-left"
              color="neutral"
              variant="outline"
              class="min-h-9"
            />
            <UButton
              :label="t.share"
              icon="i-lucide-share-2"
              variant="link"
              class="min-h-9 px-0 hover:underline"
              @click="share"
            />
          </div>
          <p class="text-sm text-muted">
            {{ t.mineHelp }}
          </p>
        </div>
        <div
          v-if="photo"
          class="relative w-full max-w-[520px] overflow-hidden border border-default bg-muted lg:justify-self-end"
        >
          <NuxtImg
            :src="photo.file"
            format="webp"
            :width="960"
            :height="Math.round(960 * photo.height / photo.width)"
            alt=""
            fetchpriority="high"
            class="block h-auto w-full"
          />
          <svg
            :viewBox="`0 0 ${photo.width} ${photo.height}`"
            class="absolute inset-0 size-full"
            role="img"
            :aria-label="t.photo.alt(unit)"
          >
            <path
              :d="photo.outline"
              fill="white"
              fill-opacity="0.22"
              stroke="white"
              stroke-width="5"
              stroke-linejoin="round"
            />
          </svg>
        </div>
      </section>
    </UContainer>

    <div class="border-y border-default bg-(--ui-bg-cool)">
      <UContainer>
        <div class="flex items-start gap-3 py-4 text-sm">
          <UIcon
            name="i-lucide-info"
            class="mt-0.5 size-4 shrink-0 text-(--ui-interactive)"
            aria-hidden="true"
          />
          <p class="max-w-[675px] text-muted">
            {{ COPY.site.advice }}
          </p>
        </div>
      </UContainer>
    </div>

    <template v-if="info">
      <nav
        :aria-label="t.sectionNavLabel"
        class="border-b border-default bg-default"
      >
        <UContainer>
          <ul class="flex flex-wrap gap-x-6 py-1 text-sm font-medium">
            <li
              v-for="link in sectionLinks"
              :key="link.href"
            >
              <a
                :href="link.href"
                class="flex min-h-(--ctl-default) items-center py-2 text-default underline-offset-4 hover:text-(--ui-interactive) hover:underline active:underline"
              >{{ link.label }}</a>
            </li>
          </ul>
        </UContainer>
      </nav>

      <section class="bg-default">
        <UContainer class="grid gap-8 py-12 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
          <div class="space-y-3">
            <h2
              id="ringkasan"
              tabindex="-1"
              class="scroll-mt-20"
            >
              {{ t.sections.overview }}
            </h2>
            <p class="max-w-[675px] text-muted">
              {{ t.overviewBody }}
            </p>
            <p
              v-if="timing"
              class="max-w-[675px] font-semibold"
            >
              {{ timing }}
            </p>
          </div>
          <div class="flex min-w-0 flex-col gap-4 border-t border-default pt-4">
            <div class="space-y-1">
              <h3>{{ t.now.title }}</h3>
              <p class="text-sm text-muted tabular-nums">
                {{ t.now.asOf(formatDate(meta?.as_of, { day: 'numeric', month: 'long', year: 'numeric' })) }}
              </p>
            </div>
            <StageBar :totals="stages" />
          </div>
        </UContainer>
      </section>

      <section class="bg-muted">
        <UContainer class="grid gap-8 py-12 xl:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
          <div class="space-y-3">
            <h2
              id="jadwal"
              tabindex="-1"
              class="scroll-mt-20"
            >
              {{ t.schedule.title }}
            </h2>
            <p class="max-w-[675px] text-muted">
              {{ mt1 ? t.schedule.body : t.schedule.none }}
            </p>
          </div>
          <div
            v-if="mt1 || history.length"
            class="flex min-w-0 flex-col gap-8"
          >
            <div
              v-if="mt1"
              class="space-y-6"
            >
              <dl class="grid gap-6 sm:grid-cols-3">
                <div class="space-y-1 border-t border-default pt-3">
                  <dt class="text-sm text-muted">
                    {{ t.schedule.plant }}
                  </dt>
                  <dd class="text-card font-semibold tabular-nums">
                    {{ day(mt1.plant) }}
                  </dd>
                </div>
                <div class="space-y-1 border-t border-default pt-3">
                  <dt class="text-sm text-muted">
                    {{ t.schedule.harvest }}
                  </dt>
                  <dd class="text-card font-semibold tabular-nums">
                    {{ day(mt1.harvest) }}
                  </dd>
                </div>
                <div
                  v-if="onset"
                  class="space-y-1 border-t border-default pt-3"
                >
                  <dt class="text-sm text-muted">
                    {{ COPY.onset.card }}
                  </dt>
                  <dd class="flex flex-wrap items-center gap-x-1 text-card font-semibold tabular-nums">
                    {{ COPY.onset.short(onset.shift) }}
                    <InfoTip :text="COPY.onset.cardDetail(onset.year, onset.shift, day(onset.plant), day(onset.mean))" />
                  </dd>
                </div>
              </dl>
              <DesaSchedule
                :rows="schedule"
                :today="today"
              />
            </div>
            <div
              v-if="history.length"
              class="flex min-w-0 flex-col gap-4 border-t border-default pt-6"
            >
              <div class="space-y-2">
                <h3>{{ COPY.history.title }}</h3>
                <p class="max-w-[675px] text-muted">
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
                :rows="history.map(h => [COPY.history.label(h.year), day(h.plant), day(h.harvest), formatHa(h.ha)])"
              />
            </div>
          </div>
        </UContainer>
      </section>

      <section class="bg-default">
        <UContainer class="grid gap-8 py-12 xl:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
          <div class="space-y-3">
            <h2
              id="curah-hujan"
              tabindex="-1"
              class="scroll-mt-20"
            >
              {{ COPY.landing.rain.title }}
            </h2>
            <template v-if="lastRain">
              <p class="max-w-[675px] font-semibold">
                {{ rainPlain(lastRain) }}
              </p>
              <p class="text-sm text-muted tabular-nums">
                {{ t.rainOwn(rainMm(rainBaseline(lastRain))) }}
              </p>
              <p
                v-if="adviceOn"
                class="max-w-[675px] text-muted"
              >
                {{ rainAdvice(lastRain) }}
              </p>
            </template>
            <p
              v-else
              class="text-muted"
            >
              {{ t.rainfallEmpty }}
            </p>
          </div>
          <div
            v-if="rainMonths?.length"
            class="flex min-w-0 flex-col gap-4 border-t border-default pt-4"
          >
            <RainBars :months="rainMonths" />
            <ChartTable
              :caption="COPY.landing.rain.title"
              :columns="[COPY.landing.rain.columns.month, COPY.landing.rain.columns.mm, COPY.landing.rain.columns.normal, COPY.landing.rain.columns.lo, COPY.landing.rain.columns.hi]"
              :rows="rainMonths.map(m => [monthLabel(m), rainMm(m.mm), rainMm(rainBaseline(m)), orDash(m.lo), orDash(m.hi)])"
            />
          </div>
        </UContainer>
      </section>

      <section class="bg-(--ui-bg-cool)">
        <UContainer class="grid gap-8 py-12 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
          <div class="space-y-3">
            <h2
              id="perbandingan"
              tabindex="-1"
              class="scroll-mt-20"
            >
              {{ t.compare.title }}
            </h2>
            <p class="max-w-[675px] text-muted">
              {{ places.length ? t.compare.body : t.comparisonEmpty }}
            </p>
            <UButton
              :label="t.compare.link"
              to="/perbandingan"
              trailing-icon="i-lucide-arrow-right"
              color="neutral"
              variant="outline"
              class="mt-2 min-h-9"
            />
          </div>
          <dl
            v-if="places.length"
            class="grid min-w-0 content-start gap-6 sm:grid-cols-2"
          >
            <div
              v-for="p in places"
              :key="p.key"
              class="space-y-1 border-t border-default pt-3"
            >
              <dt class="text-sm text-muted tabular-nums">
                {{ p.label }}: {{ p.text }}{{ basisOf(p.key) }}
              </dt>
              <dd class="text-card font-semibold tabular-nums">
                {{ t.compare.place(p.place, p.total) }}
              </dd>
            </div>
          </dl>
        </UContainer>
      </section>

      <section class="bg-default">
        <UContainer class="py-12">
          <div class="mx-auto grid max-w-[1140px] gap-8 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
            <div class="space-y-3">
              <h2
                id="panen"
                tabindex="-1"
                class="scroll-mt-20"
              >
                {{ t.harvest.title }}
              </h2>
              <p
                v-if="harvestLine"
                class="max-w-[675px] font-semibold"
              >
                {{ harvestLine }}
              </p>
            </div>
            <ul
              v-if="weeks.length"
              class="flex min-w-0 flex-col gap-3 border-t border-default pt-4"
            >
              <li
                v-for="w in weeks"
                :key="w.week"
                class="grid grid-cols-[minmax(0,1fr)_minmax(0,12rem)] items-center gap-3"
              >
                <span class="h-3 bg-muted">
                  <span
                    class="block h-full bg-(--viz-2)"
                    :style="{ width: `${(w.expected_ha / weekMax) * 100}%` }"
                  />
                </span>
                <span class="text-sm text-muted tabular-nums">{{ t.harvest.row(formatDate(w.week, { day: 'numeric', month: 'short' }), formatHa(w.expected_ha)) }}</span>
              </li>
            </ul>
            <p
              v-else
              class="flex items-start gap-3 border border-default bg-muted p-4 text-sm"
            >
              <UIcon
                name="i-lucide-calendar-clock"
                class="size-5 shrink-0 text-muted"
              />
              {{ t.harvest.empty(mt1 ? day(mt1.harvest) : null) }}
            </p>
          </div>
        </UContainer>
      </section>

      <section class="bg-muted">
        <UContainer class="py-12">
          <div class="mx-auto max-w-[1140px] space-y-8">
            <h2>{{ t.map.title }}</h2>
            <div class="h-[62svh] min-h-80 overflow-hidden border border-default">
              <ClientOnly>
                <AreaMap
                  :outer="null"
                  :inner="desa"
                  :cells="cells"
                  :labels="labels"
                  :selected="unit"
                  @select="(u: string) => navigateTo(`/desa/${encodeURIComponent(u)}`)"
                />
                <template #fallback>
                  <div class="flex h-full items-center justify-center bg-muted text-sm text-muted">
                    {{ COPY.landing.mapLoading }}
                  </div>
                </template>
              </ClientOnly>
            </div>
          </div>
        </UContainer>
      </section>
    </template>
  </div>
</template>
