<script setup lang="ts">
const t = COPY.faq

const items = t.items.map((it, i) => ({
  label: it.q,
  value: String(i),
  paragraphs: it.a
}))

definePageMeta({ layout: 'tiles' })
useSeoMeta({ title: t.seoTitle, description: t.description })
</script>

<template>
  <div>
    <section class="tile py-8!">
      <div class="mx-auto max-w-[675px]">
        <header class="flex max-w-[675px] flex-col gap-4">
          <h1 class="text-section font-normal sm:text-section">
            {{ t.title }}
          </h1>
          <p class="text-muted">
            {{ t.description }}
          </p>
        </header>
      </div>
    </section>
    <section class="tile tile-parchment py-8!">
      <UAccordion
        :items="items"
        type="multiple"
        :default-value="items.map(i => i.value)"
        class="mx-auto max-w-[675px] border-t border-default"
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
