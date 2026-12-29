<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const t = COPY.site.recovery
const isNotFound = computed(() => (props.error.status ?? props.error.statusCode) === 404)
const title = computed(() => isNotFound.value ? t.notFound : t.unavailable)

useSeoMeta({ title: () => `${title.value} - ${COPY.site.title}`, robots: 'noindex' })
</script>

<template>
  <main class="tile tile-parchment grid min-h-svh gap-10">
    <div class="grid max-w-prose gap-4">
      <p class="font-brand text-xl">
        {{ COPY.site.title }}
      </p>
      <h1 class="text-4xl font-semibold text-balance">
        {{ title }}
      </h1>
      <p
        v-if="!isNotFound"
        class="text-muted"
      >
        {{ t.detail }}
      </p>
      <a
        href="/"
        class="w-fit rounded-sm py-1 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-(--focus-ring)"
      >
        {{ COPY.nav.beranda }}
      </a>
    </div>
    <nav
      :aria-label="COPY.site.footer.info"
      class="flex flex-wrap gap-x-6 gap-y-2"
    >
      <a
        v-for="l in COPY.site.footer.visitorLinks"
        :key="l.to"
        :href="l.to"
        class="rounded-sm py-1 text-sm text-muted underline underline-offset-4 hover:text-default focus-visible:outline-2 focus-visible:outline-(--focus-ring)"
      >{{ l.label }}</a>
    </nav>
  </main>
</template>
