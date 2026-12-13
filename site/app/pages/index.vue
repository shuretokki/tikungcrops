<script setup lang="ts">
import type { FeatureCollection } from 'geojson'
import { AREAS, STAGES, formatDate, formatHa, useAreaClientFile, useAreaFile, useAreaRainMonths, useAreaSeasons, type Cell, type CurrentRow, type Meta, type Stage } from '~/composables/useArea'

const t = COPY.landing
const mine = useMyDesa()
const area = AREAS.tikung
const { data: meta } = await useAreaFile<Meta>(area, 'meta.json')
const { data: current } = await useAreaFile<CurrentRow[]>(area, 'current.json')
const { data: seasons } = await useAreaSeasons(area)
const { data: rainMonths } = await useAreaRainMonths(area)
const { data: desa } = await useAreaFile<FeatureCollection>(area, 'boundaries.geojson')
const { data: cells } = useAreaClientFile<Cell[]>(area, 'cells.json')

const pct = (v: number) => v.toLocaleString('id-ID', { style: 'percent', maximumFractionDigits: 0 })

const units = computed(() => meta.value?.units ?? [])

const stages = computed(() => stageTotals(current.value ?? []))
const stageSum = computed(() => Object.values(stages.value).reduce((s, v) => s + v, 0))
const readableHa = computed(() => stageSum.value - stages.value.unknown)
const STAGE_ORDER: Stage[] = ['planted', 'peaked', 'fallow', 'unknown']
const stageRows = computed(() => STAGE_ORDER.map(k => [
  STAGES[k].label,
  formatHa(stages.value[k]),
  pct(stageSum.value ? stages.value[k] / stageSum.value : 0)
]))

const bands = computed(() => seasonBands(seasons.value ?? []))
const main = computed(() => bands.value.find(b => b.season === 'MT1'))
const todayDay = useToday()
const progress = computed(() => (main.value && todayDay.value !== null ? seasonProgress(main.value, todayDay.value) : null))

const desaCards = computed(() => units.value.map((u) => {
  const own = stageTotals((current.value ?? []).filter(r => r.unit === u.unit))
  const sum = STAGE_ORDER.reduce((s, k) => s + own[k], 0) || 1
  const known = STAGE_ORDER.filter(k => k !== 'unknown')
  const top = known.reduce((best, k) => (own[k] > own[best] ? k : best), known[0]!)
  const stage: Stage = own[top] > 0 ? top : 'unknown'
  return { unit: u.unit, paddy: u.paddy_ha, stage, mix: STAGE_ORDER.map(k => ({ key: k, share: own[k] / sum })) }
}))
const outlines = computed(() => desaOutlines(desa.value))
const labels = computed(() => units.value.map(u => ({ name: u.unit, lon: u.lon, lat: u.lat })))
const query = ref('')
const shownDesa = computed(() => {
  const q = query.value.trim().toLowerCase()
  return q ? desaCards.value.filter(d => d.unit.toLowerCase().includes(q)) : desaCards.value.slice(0, 4)
})
const STAGE_FILL: Record<Stage, string> = {
  planted: 'var(--viz-3)',
  peaked: 'var(--viz-2)',
  fallow: 'var(--viz-neutral)',
  unknown: 'repeating-linear-gradient(45deg, var(--viz-neutral) 0 2px, transparent 2px 5px)'
}
const promotions = [
  ...t.more.items,
  { to: '/faq', title: COPY.faq.title, description: t.promotions.faq },
  { to: '/tentang', title: COPY.nav.tentang, description: t.promotions.about }
]

// Three headlines in the shape of a FAO GIEWS country brief: season, land, rain.
// Each has one large figure, so the tile reads at a glance.
const snapshot = computed(() => {
  const s = t.snapshot
  const items: { key: 'season' | 'fallow' | 'rain', value: string, valueLabel: string, title: string, body: string }[] = []
  if (main.value) {
    items.push(progress.value === null
      ? { key: 'season', value: monthName(main.value.start, 'short'), valueLabel: s.labels.seasonOutside, title: s.season.outside, body: s.season.outsideBody(monthName(main.value.start)) }
      : { key: 'season', value: pct(progress.value), valueLabel: s.labels.seasonDuring, title: s.season.during(pct(progress.value)), body: s.season.duringBody(monthName(main.value.end)) })
  }
  // Cloud-hidden land is left out of the share, because a cloudy wet season would otherwise look greener or barer than it is.
  const hidden = stages.value.unknown
  const readable = readableHa.value
  if (readable > 0) {
    const share = pct(stages.value.fallow / readable)
    const offSeason = progress.value === null
    items.push({ key: 'fallow', value: share, valueLabel: s.labels.fallow(formatHa(readable)), title: offSeason ? s.fallow.offSeason(formatDate(meta.value?.as_of, { day: 'numeric', month: 'long', year: 'numeric' })) : s.fallow.title(share), body: s.fallow.body(formatHa(stages.value.fallow), formatHa(readable), formatHa(hidden)) })
  }
  const last = rainMonths.value?.at(-1)
  if (last) {
    const base = rainBaseline(last)
    const v = rainVerdict(last.mm, base)
    const p = signedPercent(v.pct).replace('+', '')
    const word = v.kind === 'wetter' ? s.rain.wetter(p) : v.kind === 'drier' ? s.rain.drier(p) : s.rain[v.kind]
    const month = new Date(Date.UTC(last.year, last.month - 1, 1)).toLocaleDateString('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    const mm = Math.round(last.mm).toLocaleString('id-ID')
    const baseText = Math.round(base).toLocaleString('id-ID')
    const veryDry = v.kind === 'drier' && v.pct >= 0.9
    const hasPct = (v.kind === 'wetter' || v.kind === 'drier') && !veryDry
    items.push({
      key: 'rain',
      value: hasPct ? `${v.kind === 'drier' ? '-' : '+'}${p}` : `${mm} mm`,
      valueLabel: hasPct ? s.labels.rainPct : s.labels.rainMm(baseText),
      title: veryDry ? s.rain.veryDry(month) : s.rain.title(month, word),
      body: s.rain.body(mm, baseText)
    })
  }
  return items
})

definePageMeta({ layout: 'tiles' })

useSeoMeta({ title: t.seoTitle, description: () => t.description(units.value.length) })
</script>

<template>
  <div class="flex flex-col">
    <section class="tile grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div class="flex max-w-[675px] flex-col gap-4">
        <h1 class="font-normal">
          {{ t.headline }}
        </h1>
        <p class="text-muted">
          {{ t.description(units.length) }}
        </p>
        <div class="mt-2 flex flex-wrap items-center gap-3">
          <UButton
            :label="t.primaryCta"
            to="/desa"
            icon="i-lucide-search"
            size="sm"
            class="min-h-9 px-8"
          />
          <UButton
            :label="t.secondaryCta"
            to="/kalender"
            color="neutral"
            variant="outline"
            size="sm"
            class="min-h-9 px-7"
          />
          <ClientOnly>
            <UButton
              v-if="mine"
              :to="`/desa/${encodeURIComponent(mine)}`"
              :label="COPY.desa.mineOpen(mine)"
              icon="i-lucide-map-pin"
              color="neutral"
              variant="subtle"
              size="sm"
              class="min-h-9"
            />
          </ClientOnly>
        </div>
      </div>
      <div
        id="peta-beranda"
        class="h-[22rem] min-w-0 scroll-mt-20 overflow-hidden border border-default lg:h-[30rem]"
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
    </section>

    <section
      id="ringkasan"
      class="tile tile-parchment flex scroll-mt-20 flex-col gap-8"
      data-figure="ringkasan-singkat"
    >
      <header class="flex max-w-[675px] flex-col gap-2">
        <h2>
          {{ t.snapshot.title }}
        </h2>
      </header>
      <ol class="grid grid-cols-1 gap-6 border-t border-default pt-6 md:grid-cols-3 md:gap-0">
        <li
          v-for="item in snapshot"
          :key="item.key"
          class="flex min-w-0 flex-col gap-4 border-t border-default pt-6 first:border-t-0 first:pt-0 md:border-t-0 md:border-l md:px-6 md:pt-0 md:first:border-l-0 md:first:ps-0 md:last:pe-0"
        >
          <div class="flex flex-col gap-2">
            <p class="text-[36px]/[1.2] font-bold tabular-nums">
              {{ item.value }}
            </p>
            <p class="text-sm text-muted">
              {{ item.valueLabel }}
            </p>
          </div>
          <h3>
            {{ item.title }}
          </h3>
          <p class="text-muted">
            {{ item.body }}
          </p>
          <UProgress
            v-if="item.key === 'season' && progress !== null"
            :model-value="progress * 100"
            :max="100"
            color="neutral"
            size="lg"
            :aria-label="t.progress.label(pct(progress))"
            :ui="{ base: 'rounded-none', indicator: 'rounded-none' }"
          />
        </li>
      </ol>
    </section>

    <div class="tile tile-slim flex flex-wrap items-baseline gap-x-6 gap-y-2 border-b border-default text-sm">
      <NuxtLink
        to="/tentang#sumber"
        class="font-semibold hover:underline"
      >{{ COPY.tentang.sources.title }}</NuxtLink>
      <p class="text-muted">
        {{ t.proof }}
      </p>
      <p class="text-muted tabular-nums">
        {{ COPY.desa.now.asOf(formatDate(meta?.as_of, { day: 'numeric', month: 'long', year: 'numeric' })) }}
      </p>
    </div>

    <section class="tile flex flex-col gap-8">
      <h2>{{ t.promotions.title }}</h2>
      <ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <li
          v-for="promo in promotions"
          :key="promo.to"
          class="min-w-0"
        >
          <NuxtLink
            :to="promo.to"
            class="group flex h-full flex-col gap-2 border border-default p-4 hover:border-(--focus-ring) active:bg-elevated"
          >
            <h3 class="text-card text-default group-hover:underline group-active:underline">
              {{ promo.title }}
            </h3>
            <p class="text-sm text-muted">
              {{ promo.description }}
            </p>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section class="tile tile-cool">
      <div class="mx-auto flex max-w-[1140px] flex-col gap-8">
        <header class="flex max-w-[675px] flex-col gap-2">
          <h2>{{ t.stageGuide.title }}</h2>
          <p class="text-muted">
            {{ t.stageGuide.body }}
          </p>
        </header>
        <template v-if="readableHa > 0">
          <StageBar :totals="stages" />
          <ChartTable
            :caption="snapshot.find(item => item.key === 'fallow')?.title ?? t.stageGuide.title"
            :columns="[t.now.columns.stage, t.now.columns.ha, t.now.columns.share]"
            :rows="stageRows"
          />
        </template>
        <p
          v-else-if="stages.unknown > 0"
          class="text-muted"
        >
          {{ t.allUnknown }}
        </p>
        <dl class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="stage in STAGE_ORDER"
            :key="stage"
            class="border-t border-default pt-4"
          >
            <dt class="font-semibold">
              {{ STAGES[stage].label }}
            </dt>
            <dd class="mt-2 text-sm text-muted">
              {{ COPY.stageHelp[stage] }}
            </dd>
          </div>
        </dl>
      </div>
    </section>

    <section class="tile flex flex-col gap-8">
      <template v-if="main">
        <header class="flex max-w-[675px] flex-col gap-3">
          <h2>{{ t.calendar.title(monthName(main.start)) }}</h2>
          <p class="text-muted">
            {{ t.calendar.body }}
          </p>
        </header>
        <SeasonCalendar
          :bands="bands"
          :today="todayDay"
        />
        <UButton
          :label="t.calendar.link"
          to="/kalender"
          trailing-icon="i-lucide-arrow-right"
          color="neutral"
          variant="outline"
          size="sm"
          class="min-h-9 self-start px-7"
        />
      </template>
      <div class="mx-auto flex max-w-[1140px] flex-col gap-8">
        <ScopePicker class="[&_button[role=radio]]:rounded-none" />
        <ol class="grid gap-6 sm:grid-cols-3">
          <li
            v-for="(step, i) in t.steps"
            :key="step.title"
            class="flex flex-col gap-2 border-t border-default pt-4"
          >
            <span class="text-sm font-semibold tabular-nums">{{ i + 1 }}</span>
            <span class="text-feature font-semibold">{{ step.title }}</span>
            <span class="text-sm text-muted">{{ step.body }}</span>
          </li>
        </ol>
      </div>
    </section>

    <section
      id="desa"
      data-figure="cari-desamu"
      class="tile tile-parchment flex scroll-mt-20 flex-col gap-6"
    >
      <header class="flex flex-wrap items-end justify-between gap-4">
        <div class="flex flex-col gap-2">
          <h2>
            {{ t.desa.title }}
          </h2>
          <p class="text-muted">
            {{ t.desa.body }}
          </p>
        </div>
        <UInput
          v-model="query"
          icon="i-lucide-search"
          :placeholder="t.desa.search"
          :aria-label="t.desa.search"
          name="cari-desa"
          type="search"
          autocomplete="off"
          size="lg"
          class="w-full sm:w-72"
        />
      </header>
      <ul
        v-if="shownDesa.length"
        class="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
      >
        <li
          v-for="d in shownDesa"
          :key="d.unit"
        >
          <NuxtLink
            :to="`/desa/${encodeURIComponent(d.unit)}`"
            class="group flex h-full flex-col overflow-hidden rounded-none border border-default bg-default hover:border-(--focus-ring) focus-visible:outline-2 focus-visible:outline-(--focus-ring)"
          >
            <svg
              v-if="outlines"
              :viewBox="outlines.viewBox"
              class="h-28 w-full bg-(--ui-bg) p-3"
              aria-hidden="true"
            >
              <path
                v-for="p in outlines.paths"
                :key="p.unit"
                :d="p.d"
                :fill="p.unit === d.unit ? 'var(--ui-interactive)' : 'var(--ui-bg-accented)'"
                stroke="var(--ui-bg)"
                stroke-width="0.6"
              />
            </svg>
            <div class="flex flex-1 flex-col gap-2 p-4">
              <h3 class="flex items-center justify-between gap-2 text-default group-hover:underline">
                <span class="min-w-0 wrap-break-word">{{ d.unit }}</span>
                <UIcon
                  name="i-lucide-arrow-right"
                  class="size-4 shrink-0 text-muted group-hover:text-(--focus-ring)"
                />
              </h3>
              <span class="text-sm text-muted tabular-nums">{{ t.desa.paddy(formatHa(d.paddy)) }}</span>
              <span
                class="flex h-1.5 w-full gap-px overflow-hidden"
                aria-hidden="true"
              >
                <span
                  v-for="m in d.mix.filter(m => m.share > 0)"
                  :key="m.key"
                  class="h-full"
                  :style="{ flexGrow: m.share, background: STAGE_FILL[m.key] }"
                />
              </span>
              <span class="flex items-center gap-1.5 text-xs">
                <span
                  class="size-2 rounded-full"
                  :style="{ background: STAGE_FILL[d.stage] }"
                />
                {{ STAGES[d.stage].label }}
              </span>
            </div>
          </NuxtLink>
        </li>
      </ul>
      <p
        v-else
        class="border border-default bg-muted p-4 text-sm text-muted"
      >
        {{ t.desa.empty }}
      </p>
      <UButton
        :label="COPY.desa.back"
        to="/desa"
        trailing-icon="i-lucide-arrow-right"
        color="neutral"
        variant="outline"
        size="sm"
        class="min-h-9 self-start px-7"
      />
    </section>
  </div>
</template>
