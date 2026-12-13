<script setup lang="ts">
const t = COPY.faq

// Questions are numbered Q01, Q02 and so on, as on the FAQ page of ASEAN AFSIS.
const items = t.items.map((it, i) => ({
  label: `Q${String(i + 1).padStart(2, '0')}. ${it.q}`,
  value: String(i),
  paragraphs: it.a
}))

definePageMeta({ layout: 'tiles' })
useSeoMeta({ title: t.seoTitle, description: t.description })
</script>

<template>
  <div>
    <section class="tile">
      <div class="mx-auto max-w-[1140px]">
        <header class="flex max-w-[675px] flex-col gap-4">
          <h1 class="font-normal">
            {{ t.title }}
          </h1>
          <p class="text-muted">
            {{ t.description }}
          </p>
        </header>
      </div>
    </section>
    <section class="tile tile-parchment">
      <UAccordion
        :items="items"
        type="multiple"
        :default-value="items.map(i => i.value)"
        class="mx-auto max-w-[1140px] border-t border-default"
        :ui="{ trigger: 'rounded-none text-feature font-semibold focus-visible:outline-2 focus-visible:outline-(--focus-ring)' }"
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
    </section>
  </div>
</template>
