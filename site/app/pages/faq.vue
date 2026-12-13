<script setup lang="ts">
const t = COPY.faq

// Questions are numbered Q01, Q02 and so on, as on the FAQ page of ASEAN AFSIS.
const items = t.items.map((it, i) => ({
  label: `Q${String(i + 1).padStart(2, '0')}. ${it.q}`,
  value: String(i),
  paragraphs: it.a
}))
const sections = [
  { id: 'situs', title: t.topics.site, items: items.slice(0, 3) },
  { id: 'data', title: t.topics.data, items: items.slice(3, 10) },
  { id: 'angka-tanam', title: t.topics.reading, items: items.slice(10, 12) },
  { id: 'pemakaian', title: t.topics.use, items: items.slice(12) }
]

definePageMeta({ layout: 'tiles' })
useSeoMeta({ title: t.seoTitle, description: t.description })
</script>

<template>
  <div>
    <header class="tile tile-cool">
      <div class="mx-auto max-w-[1140px]">
        <div class="flex max-w-[675px] flex-col gap-4">
          <h1 class="font-normal">
            {{ t.title }}
          </h1>
          <p class="text-muted">
            {{ t.description }}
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
          >{{ section.title }}</a>
        </li>
      </ul>
    </nav>

    <section
      v-for="(section, index) in sections"
      :id="section.id"
      :key="section.id"
      class="tile tile-slim scroll-mt-20"
      :class="index % 2 ? 'tile-parchment' : 'bg-default'"
    >
      <div class="mx-auto flex max-w-[1140px] flex-col gap-6">
        <h2>
          {{ section.title }}
        </h2>
        <UAccordion
          :items="section.items"
          type="multiple"
          :default-value="section.items.map(item => item.value)"
          class="border-y border-default"
          :ui="{ trigger: 'rounded-none text-feature font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-(--focus-ring)' }"
        >
          <template #body="{ item }">
            <div class="flex max-w-[675px] flex-col gap-3 pb-2 text-base text-muted">
              <p
                v-for="p in item.paragraphs"
                :key="p"
              >
                {{ p }}
              </p>
            </div>
          </template>
        </UAccordion>
      </div>
    </section>
  </div>
</template>
