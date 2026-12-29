<script setup lang="ts">
const t = COPY.site.privacy

useSeoMeta({ title: `${t.title} - ${COPY.site.title}`, description: t.description })
</script>

<template>
  <article class="grid max-w-prose gap-8 py-12 sm:py-16">
    <header class="grid gap-4">
      <h1 class="text-4xl font-semibold">
        {{ t.title }}
      </h1>
      <p class="text-muted">
        {{ t.description }}
      </p>
    </header>
    <section class="grid gap-3">
      <h2 class="text-2xl font-semibold">
        {{ t.preferences.title }}
      </h2>
      <p>{{ t.preferences.village }}</p>
      <p>{{ t.preferences.theme }}</p>
    </section>
    <section class="grid gap-3">
      <h2 class="text-2xl font-semibold">
        {{ t.services.title }}
      </h2>
      <p>{{ t.services.cloudflare }}</p>
      <p>{{ t.services.map }}</p>
      <p>{{ t.services.share }}</p>
    </section>
  </article>
</template>
