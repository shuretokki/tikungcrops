<script setup lang="ts">
const t = COPY.site.feedback

useSeoMeta({ title: `${t.title} - ${COPY.site.title}`, description: t.description })
</script>

<template>
  <article class="grid max-w-prose gap-4 py-12 sm:py-16">
    <h1 class="text-4xl font-semibold">
      {{ t.title }}
    </h1>
    <p class="text-muted">
      {{ t.description }}
    </p>
    <p>{{ t.access }}</p>
    <p>{{ t.details }}</p>
    <div>
      <UButton
        :label="t.action.label"
        :to="t.action.to"
        external
      />
    </div>
  </article>
</template>
