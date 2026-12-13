<script setup lang="ts">
import { AREAS, useAreaFile } from '~/composables/useArea'

const t = COPY.tentang
const a = COPY.bandingkan.accuracy
const { data: check } = await useAreaFile<Validation>(AREAS.tikung, 'validation.json')

const num = (v: number) => v.toLocaleString('id-ID', { maximumFractionDigits: 2 })
const pctOf = (v: number) => `${Math.round(v * 100).toLocaleString('id-ID')}%`
const summary = computed(() => [...(check.value?.area ?? [])].sort((x, y) => x.year - y.year || x.measure.localeCompare(y.measure)))
const years = computed(() => [...new Set(summary.value.map(r => r.year))])
// The scatter shows rice in the newest year, because the rice thresholds were tuned on the oldest one.
const latestYear = computed(() => years.value.at(-1))
const points = computed(() => (check.value?.area_units ?? []).filter(p => p.measure === 'rice' && p.year === latestYear.value))
const checkedUnits = computed(() => Math.max(0, ...summary.value.map(r => r.units)))
// The big numbers are for rice in the newest year, the same year as the scatter.
const headline = computed(() => summary.value.find(r => r.measure === 'rice' && r.year === latestYear.value))

const sections = computed(() => [
  { id: 'pengguna', label: t.helps.title },
  { id: 'cara-memakai', label: t.how.title },
  { id: 'cakupan', label: t.coverage.title },
  { id: 'sumber', label: t.sources.title },
  { id: 'catatan', label: t.notes.title },
  ...(summary.value.length && latestYear.value ? [{ id: 'ketepatan', label: a.title }] : [])
])

definePageMeta({ layout: 'tiles' })
useSeoMeta({ title: t.seoTitle, description: t.purpose[0] })
</script>

<template>
  <div>
    <header class="tile tile-cool">
      <div class="mx-auto max-w-[1140px]">
        <div class="flex max-w-[675px] flex-col gap-4">
          <p class="text-sm font-semibold text-muted">
            {{ t.eyebrow }}
          </p>
          <h1 class="font-normal">
            {{ t.title }}
          </h1>
          <p
            v-for="p in t.purpose"
            :key="p"
            class="text-muted"
          >
            {{ p }}
          </p>
        </div>
      </div>
    </header>

    <nav
      :aria-label="t.sectionNav"
      class="border-y border-default bg-default px-(--frame-gutter)"
    >
      <ul class="mx-auto flex max-w-[1140px] flex-col py-2 sm:flex-row sm:flex-wrap sm:gap-x-8">
        <li
          v-for="section in sections"
          :key="section.id"
        >
          <a
            :href="`#${section.id}`"
            class="block py-2 text-sm font-medium hover:text-(--focus-ring) hover:underline focus-visible:outline-2 focus-visible:outline-(--focus-ring)"
          >{{ section.label }}</a>
        </li>
      </ul>
    </nav>

    <section
      id="pengguna"
      class="tile scroll-mt-20 bg-default"
    >
      <div class="mx-auto flex max-w-[1140px] flex-col gap-8">
        <h2>
          {{ t.helps.title }}
        </h2>
        <ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <li
            v-for="h in t.helps.items"
            :key="h.title"
            class="flex flex-col gap-2 border-t border-default pt-4"
          >
            <UIcon
              :name="h.icon"
              class="size-6 text-(--focus-ring)"
            />
            <h3>
              {{ h.title }}
            </h3>
            <p class="text-sm text-muted">
              {{ h.body }}
            </p>
          </li>
        </ul>
      </div>
    </section>

    <div class="tile tile-parchment">
      <div class="mx-auto grid max-w-[1140px] items-start gap-8 lg:grid-cols-2 lg:gap-12">
        <section
          id="cara-memakai"
          class="flex scroll-mt-20 flex-col gap-6"
        >
          <h2>
            {{ t.how.title }}
          </h2>
          <ol class="flex flex-col gap-4">
            <li
              v-for="(s, i) in t.how.steps"
              :key="s"
              class="grid grid-cols-[2.5rem_1fr] items-start gap-4"
            >
              <span class="flex size-10 items-center justify-center rounded-none border border-default bg-default font-semibold tabular-nums">{{ i + 1 }}</span>
              <span class="pt-2">{{ s }}</span>
            </li>
          </ol>
          <UButton
            :label="t.faqLink"
            to="/faq"
            trailing-icon="i-lucide-arrow-right"
            color="neutral"
            variant="outline"
            size="sm"
            class="min-h-9 self-start px-7"
          />
        </section>
        <section
          id="cakupan"
          class="flex scroll-mt-20 flex-col gap-6"
        >
          <h2>
            {{ t.coverage.title }}
          </h2>
          <ul class="flex flex-col divide-y divide-default">
            <li
              v-for="r in t.coverage.rows"
              :key="r.item"
              class="flex flex-col gap-1 py-4 first:pt-0 last:pb-0"
            >
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-semibold">{{ r.item }}</span>
                <UBadge
                  :label="r.ready ? t.coverage.ready : t.coverage.planned"
                  :color="r.ready ? 'success' : 'neutral'"
                  variant="subtle"
                  class="rounded-none"
                />
              </div>
              <span class="text-sm text-muted">{{ r.note }}</span>
            </li>
          </ul>
        </section>
      </div>
    </div>

    <section
      id="sumber"
      class="tile scroll-mt-20 bg-default"
    >
      <div class="mx-auto flex max-w-[1140px] flex-col gap-8">
        <h2>
          {{ t.sources.title }}
        </h2>
        <ul class="grid gap-6 sm:grid-cols-2">
          <li
            v-for="s in t.sources.items"
            :key="s.name"
          >
            <a
              :href="s.href"
              rel="noopener"
              class="flex h-full items-center justify-between gap-3 rounded-none border border-default p-4 font-semibold hover:border-(--focus-ring) hover:underline focus-visible:outline-2 focus-visible:outline-(--focus-ring)"
            >
              {{ s.name }}
              <UIcon
                name="i-lucide-arrow-up-right"
                class="size-4 shrink-0 text-muted"
              />
            </a>
          </li>
        </ul>
      </div>
    </section>

    <section
      id="catatan"
      class="tile tile-cool scroll-mt-20"
    >
      <div class="mx-auto grid max-w-[1140px] gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <header class="flex flex-col gap-3">
          <h2>
            {{ t.notes.title }}
          </h2>
          <p class="max-w-[675px] text-muted">
            {{ t.notes.body }}
          </p>
        </header>
        <ol class="flex flex-col divide-y divide-default border-y border-default">
          <li
            v-for="(item, i) in t.notes.items"
            :key="item"
            class="grid grid-cols-[2rem_minmax(0,1fr)] items-baseline gap-4 py-6"
          >
            <span class="text-2xl font-semibold tabular-nums">{{ i + 1 }}</span>
            <p class="max-w-[675px]">
              {{ item }}
            </p>
          </li>
        </ol>
      </div>
    </section>

    <section
      v-if="summary.length && latestYear"
      id="ketepatan"
      data-figure="validasi-bps"
      class="tile scroll-mt-20 bg-default"
    >
      <div class="mx-auto grid max-w-[1140px] gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div class="flex min-w-0 flex-col gap-8">
          <header class="flex flex-col gap-2">
            <p class="text-sm font-semibold text-muted">
              {{ t.researcher }}
            </p>
            <h2>
              {{ a.title }}
            </h2>
            <p class="text-muted">
              {{ a.short(years.join(' dan '), checkedUnits) }}
              <InfoTip :text="a.detail" />
            </p>
          </header>
          <dl
            v-if="headline"
            class="grid gap-6 border-t border-default pt-6 sm:grid-cols-2"
          >
            <div class="flex flex-col-reverse gap-1">
              <dt class="text-sm text-muted">
                {{ a.statRatio(headline.year) }}
              </dt>
              <dd class="text-[36px]/[1.2] font-bold tabular-nums">
                {{ pctOf(headline.ratio) }}
              </dd>
            </div>
            <div class="flex flex-col-reverse gap-1">
              <dt class="text-sm text-muted">
                {{ a.statR }}
              </dt>
              <dd class="text-[36px]/[1.2] font-bold tabular-nums">
                {{ num(headline.r) }}
              </dd>
            </div>
          </dl>
          <ChartTable
            :caption="a.title"
            :columns="[a.summaryColumns.year, a.summaryColumns.crop, a.summaryColumns.r, a.summaryColumns.ratio]"
            :rows="summary.map(s => [s.year, a.cropNames[s.measure] ?? s.measure, num(s.r), pctOf(s.ratio)])"
          />
        </div>
        <div class="flex min-w-0 flex-col gap-3">
          <p class="text-sm text-muted">
            {{ a.scatterNote(latestYear) }}
          </p>
          <ValidationScatter :points="points" />
          <ChartTable
            :caption="a.title"
            :columns="[a.columns.unit, a.columns.reference, a.columns.satellite]"
            :rows="points.map(p => [p.unit, Math.round(p.reference_ha), Math.round(p.satellite_ha)])"
          />
        </div>
      </div>
    </section>
  </div>
</template>
