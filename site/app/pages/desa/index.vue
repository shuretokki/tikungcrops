<script setup lang="ts">
import { AREAS, STAGES, formatHa, useAreaFile, type CurrentRow, type Meta, type Stage } from '~/composables/useArea'

const t = COPY.desaIndex
const area = AREAS.tikung
const { data: meta, status: metaStatus } = useAreaFile<Meta>(area, 'meta.json')
const { data: current, status: currentStatus } = useAreaFile<CurrentRow[]>(area, 'current.json')

const knownStages = ['planted', 'peaked', 'fallow'] as const
const stages: Stage[] = [...knownStages, 'unknown']
const categories = knownStages.map(stage => ({ id: stage, label: STAGES[stage].label }))
const resources = [
  { to: '/#peta-beranda', ...t.resources.map },
  { to: '/#ringkasan', ...t.resources.snapshot },
  { to: '/perbandingan', ...t.resources.compare },
  { to: '/tentang#sumber', ...t.resources.sources }
]

const query = ref('')
const searchField = useTemplateRef<HTMLInputElement>('searchField')
const retrying = ref(false)
const loading = computed(() => retrying.value || metaStatus.value === 'pending' || currentStatus.value === 'pending')
const failed = computed(() => meta.value == null || current.value == null)

const entries = computed(() => (meta.value?.units ?? []).map((unit) => {
  const totals = stageTotals((current.value ?? []).filter(row => row.unit === unit.unit))
  const dominant = knownStages.reduce((best, stage) => totals[stage] > totals[best] ? stage : best)
  const ha = formatHa(unit.paddy_ha)
  const stage: Stage = totals[dominant] > 0 ? dominant : 'unknown'
  const description = stage === 'unknown' ? t.entryUnknown(ha) : t.entry(ha, STAGES[stage].label)
  return { name: unit.unit, stage, description }
}))
const matches = computed(() => {
  const search = query.value.trim().toLocaleLowerCase('id-ID')
  return entries.value.filter(entry =>
    [entry.name, STAGES[entry.stage].label, entry.description].some(text => text.toLocaleLowerCase('id-ID').includes(search))
  )
})
const groups = computed(() => stages.map(stage => ({
  id: stage,
  label: STAGES[stage].label,
  entries: matches.value.filter(entry => entry.stage === stage)
})).filter(group => group.id !== 'unknown' || group.entries.length > 0))

function clearSearch() {
  query.value = ''
  searchField.value?.focus()
}

async function retry() {
  retrying.value = true
  const base = `/json/${area.slug}`
  try {
    [meta.value, current.value] = await Promise.all([
      meta.value ?? $fetch<Meta>(`${base}/meta.json`).catch(() => null),
      current.value ?? $fetch<CurrentRow[]>(`${base}/current.json`).catch(() => null)
    ])
  } finally {
    retrying.value = false
    searchField.value?.focus()
  }
}

definePageMeta({ layout: 'tiles' })
useSeoMeta({ title: t.seoTitle, description: t.description })
</script>

<template>
  <div>
    <section class="tile tile-slim flex flex-col gap-6">
      <nav :aria-label="t.breadcrumb">
        <ol class="flex flex-wrap items-center gap-2 text-sm">
          <li>
            <NuxtLink
              to="/"
              class="hover:underline"
            >{{ COPY.nav.beranda }}</NuxtLink>
          </li>
          <li
            aria-current="page"
            class="flex items-center gap-2 text-muted"
          >
            <UIcon
              name="i-lucide-chevron-right"
              class="size-4"
              aria-hidden="true"
            />
            {{ COPY.nav.desa }}
          </li>
        </ol>
      </nav>
      <div class="flex max-w-[675px] flex-col gap-4">
        <h1 class="font-normal">
          {{ t.title }}
        </h1>
        <p class="text-muted">
          {{ t.description }}
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <UButton
          :label="COPY.site.search"
          to="#cari-desa"
          icon="i-lucide-search"
          class="min-h-9 px-8"
        />
        <UButton
          :label="COPY.landing.secondaryCta"
          to="/kalender"
          color="neutral"
          variant="outline"
          class="min-h-9 px-7"
        />
        <UButton
          :label="COPY.faq.title"
          to="/faq"
          color="neutral"
          variant="link"
        />
      </div>
    </section>

    <section class="tile tile-slim tile-cool flex flex-col gap-8">
      <h2>{{ t.resources.title }}</h2>
      <ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <li
          v-for="resource in resources"
          :key="resource.to"
          class="min-w-0"
        >
          <NuxtLink
            :to="resource.to"
            class="group flex h-full flex-col gap-2 border border-default bg-default p-4 hover:border-(--focus-ring) active:bg-elevated"
          >
            <h3 class="text-base text-default group-hover:underline group-active:underline">
              {{ resource.title }}
            </h3>
            <p class="text-sm text-muted">
              {{ resource.description }}
            </p>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section class="tile flex flex-col gap-8">
      <div class="flex flex-col gap-3">
        <h2 id="cari-desa-judul">
          {{ t.search }}
        </h2>
        <div class="relative">
          <UIcon
            name="i-lucide-search"
            class="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted"
            aria-hidden="true"
          />
          <input
            id="cari-desa"
            ref="searchField"
            v-model="query"
            aria-labelledby="cari-desa-judul"
            type="search"
            name="cari-desa"
            :placeholder="COPY.landing.desa.search"
            autocomplete="off"
            class="min-h-10 w-full scroll-mt-24 border border-(color:--ui-text-dimmed) bg-(--ui-bg-search) py-1 pe-12 ps-10 text-sm leading-[30px] [&::-webkit-search-cancel-button]:appearance-none"
          >
          <UButton
            v-if="query"
            type="button"
            icon="i-lucide-x"
            color="neutral"
            variant="ghost"
            square
            :aria-label="t.clear"
            class="absolute inset-y-0 end-1 my-auto size-9"
            @click="clearSearch"
          />
        </div>
        <p
          role="status"
          class="text-sm text-muted tabular-nums"
        >
          {{ loading ? t.loading : failed ? t.failed : t.count(matches.length) }}
        </p>
      </div>

      <div
        v-if="loading || failed"
        class="min-h-32 border-t border-default pt-4"
      >
        <UButton
          v-if="!loading || retrying"
          type="button"
          :label="t.retry"
          :loading="retrying"
          color="neutral"
          variant="outline"
          class="min-h-9"
          @click="retry"
        />
      </div>
      <div
        v-else
        class="grid items-start gap-8 lg:grid-cols-[14rem_minmax(0,1fr)]"
      >
        <nav
          :aria-label="t.categories"
          class="border-t border-default pt-4"
        >
          <ul class="flex flex-wrap gap-x-6 gap-y-2 lg:flex-col lg:gap-2">
            <li>
              <a
                href="#daftar-desa"
                class="inline-block py-1 font-semibold hover:underline"
              >{{ t.all }}</a>
            </li>
            <li
              v-for="category in categories"
              :key="category.id"
            >
              <a
                :href="`#tahap-${category.id}`"
                class="inline-block py-1 hover:underline"
              >{{ category.label }}</a>
            </li>
          </ul>
        </nav>

        <div class="flex min-w-0 flex-col gap-6">
          <h2
            id="daftar-desa"
            tabindex="-1"
            class="scroll-mt-24"
          >
            {{ t.all }}
          </h2>
          <div
            v-if="!matches.length"
            class="flex flex-wrap items-center gap-3"
          >
            <p class="text-muted">
              {{ query.trim() ? COPY.landing.desa.empty : t.empty }}
            </p>
            <UButton
              v-if="query.trim()"
              type="button"
              :label="t.clear"
              color="neutral"
              variant="outline"
              @click="clearSearch"
            />
          </div>
          <section
            v-for="group in groups"
            :key="group.id"
            class="border-t border-default pt-4"
          >
            <h3
              :id="`tahap-${group.id}`"
              tabindex="-1"
              class="scroll-mt-24"
            >
              {{ group.label }}
            </h3>
            <ul
              v-if="group.entries.length"
              class="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
            >
              <li
                v-for="entry in group.entries"
                :key="entry.name"
                class="min-w-0"
              >
                <NuxtLink
                  :to="`/desa/${encodeURIComponent(entry.name)}`"
                  class="group flex h-full flex-col gap-2 border border-default p-4 wrap-break-word hover:border-(--focus-ring) active:bg-elevated"
                >
                  <span class="font-semibold group-hover:underline group-active:underline">{{ entry.name }}</span>
                  <span class="text-sm text-muted tabular-nums">{{ entry.description }}</span>
                </NuxtLink>
              </li>
            </ul>
            <p
              v-else
              class="mt-2 text-sm text-muted"
            >
              {{ t.groupEmpty }}
            </p>
          </section>
        </div>
      </div>
    </section>
  </div>
</template>
