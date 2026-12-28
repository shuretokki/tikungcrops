<script setup lang="ts">
const t = COPY.faq

// Questions are numbered Q01, Q02 and so on, as on the FAQ page of ASEAN AFSIS.
const items = t.items.map((it, i) => ({
  label: `Q${String(i + 1).padStart(2, '0')}. ${it.q}`,
  value: String(i),
  paragraphs: it.a,
  link: it.link
}))

definePageMeta({ layout: 'tiles' })
useSeoMeta({ title: t.seoTitle, description: t.description })
useSchemaOrg(items.map(it => defineQuestion({
  question: it.label,
  answer: [...it.paragraphs, ...(it.link ? [it.link.label] : [])].join('\n\n')
})))
</script>

<template>
  <div>
    <section class="tile flex flex-col gap-10">
      <header class="flex max-w-3xl flex-col gap-4">
        <h1 class="text-4xl/[1.07] font-semibold text-balance sm:text-5xl/[1.07] lg:text-[3.5rem]/[1.07]">
          {{ t.title }}
        </h1>
        <p class="text-lg text-muted">
          {{ t.description }}
        </p>
      </header>
      <UAccordion
        :items="items"
        type="multiple"
        :default-value="items.map(i => i.value)"
        class="max-w-3xl"
      >
        <template #body="{ item }">
          <div class="flex flex-col gap-3 pb-2 text-muted">
            <p
              v-for="p in item.paragraphs"
              :key="p"
            >
              {{ p }}
            </p>
            <p v-if="item.link">
              <NuxtLink
                :to="item.link.to"
                class="text-default underline underline-offset-4"
              >{{ item.link.label }}</NuxtLink>
            </p>
          </div>
        </template>
      </UAccordion>
    </section>
  </div>
</template>
