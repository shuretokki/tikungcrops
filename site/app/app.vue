<script setup lang="ts">
import { AREAS, formatDate, useAreaFile, type Meta } from '~/composables/useArea'

const { data: meta } = await useAreaFile<Meta>(AREAS.tikung, 'meta.json')
const long = { day: 'numeric', month: 'long', year: 'numeric' } as const

const footerLinks = [
  { label: COPY.nav.beranda, to: '/' },
  { label: COPY.nav.desa, to: '/desa' },
  { label: COPY.nav.kalender, to: '/kalender' },
  { label: COPY.nav.bandingkan, to: '/perbandingan' },
  { label: COPY.site.search, to: '/#desa' }
]

const links = [
  { label: COPY.nav.desa, to: '/desa', icon: 'i-lucide-map-pin' },
  { label: COPY.nav.kalender, to: '/kalender', icon: 'i-lucide-calendar-days' },
  { label: COPY.nav.bandingkan, to: '/perbandingan', icon: 'i-lucide-chart-bar' },
  { label: COPY.nav.faq, to: '/faq', icon: 'i-lucide-circle-help' }
]
const footerLinkClass = 'py-1 text-sm text-muted hover:text-(--focus-ring) hover:underline focus-visible:outline-2 focus-visible:outline-(--focus-ring)'
</script>

<template>
  <UApp>
    <a
      href="#isi"
      class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-default focus:px-3 focus:py-2"
    >{{ COPY.site.skip }}</a>
    <DataAge
      :as-of="meta?.as_of"
      :label="formatDate(meta?.as_of, long)"
    />
    <UHeader
      to="/"
      :ui="{
        container: 'h-16 gap-4 px-(--frame-gutter) sm:px-(--frame-gutter) lg:px-(--frame-gutter)',
        center: 'flex-1',
        title: 'rounded-none focus-visible:outline-2 focus-visible:outline-(--focus-ring)'
      }"
    >
      <template #title>
        <span class="flex items-center gap-2 sm:gap-3">
          <NuxtImg
            src="/logo.png"
            format="webp"
            alt=""
            width="234"
            height="192"
            class="h-7 w-auto sm:h-9 dark:invert"
          />
          <span class="flex flex-col leading-tight">
            <span class="text-base/none font-semibold sm:text-xl/none">{{ COPY.site.title }}</span>
            <span class="hidden text-xs font-normal text-muted sm:inline">{{ COPY.site.subtitle }}</span>
          </span>
        </span>
      </template>
      <nav
        :aria-label="COPY.site.nav"
        class="hidden lg:flex"
      >
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="site-nav-link flex h-16 items-center px-2.5 text-sm font-medium text-default focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring)"
        >{{ link.label }}</NuxtLink>
      </nav>
      <template #right>
        <UButton
          to="/#desa"
          icon="i-lucide-search"
          color="neutral"
          variant="ghost"
          size="sm"
          :aria-label="COPY.site.search"
          class="min-h-9 min-w-9 justify-center max-sm:px-0"
        >
          <span class="hidden sm:inline">{{ COPY.site.search }}</span>
        </UButton>
        <UColorModeButton />
      </template>
      <template #body>
        <UNavigationMenu
          :items="links"
          orientation="vertical"
          :ui="{ link: 'site-nav-link rounded-none before:rounded-none data-active:underline' }"
        />
      </template>
    </UHeader>
    <UMain id="isi">
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
      <section class="tile border-t border-default bg-default">
        <div class="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-6">
          <div class="flex max-w-[675px] flex-col gap-2">
            <h2>
              {{ COPY.site.cta.title }}
            </h2>
            <p class="text-muted">
              {{ COPY.site.cta.lead }}
            </p>
          </div>
          <UButton
            :label="COPY.site.search"
            to="/#desa"
            trailing-icon="i-lucide-arrow-right"
            size="sm"
            class="min-h-9 px-8"
          />
        </div>
      </section>
    </UMain>
    <footer class="tile tile-slim border-t border-default bg-default">
      <div class="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div class="flex flex-col items-start gap-2">
          <NuxtImg
            src="/logo.png"
            format="webp"
            alt=""
            width="234"
            height="192"
            loading="lazy"
            class="mb-2 h-12 w-auto dark:invert"
          />
          <p class="text-card font-semibold">
            {{ COPY.site.title }}
          </p>
          <p class="text-sm text-muted">
            {{ COPY.site.subtitle }}
          </p>
          <p class="mt-2 text-sm text-muted">
            {{ COPY.site.updated(formatDate(meta?.as_of, long)) }}
          </p>
        </div>
        <nav
          :aria-label="COPY.site.footer.pages"
          class="flex flex-col items-start"
        >
          <p class="mb-2 font-semibold">
            {{ COPY.site.footer.pages }}
          </p>
          <NuxtLink
            v-for="link in footerLinks"
            :key="link.to"
            :to="link.to"
            :class="footerLinkClass"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>
        <nav
          :aria-label="COPY.site.footer.data"
          class="flex flex-col items-start"
        >
          <p class="mb-2 font-semibold">
            {{ COPY.site.footer.data }}
          </p>
          <a
            v-for="file in COPY.site.download.files"
            :key="file.file"
            :href="`/json/${AREAS.tikung.slug}/${file.file}`"
            :download="file.file"
            :class="footerLinkClass"
          >{{ file.label }}</a>
        </nav>
        <nav
          :aria-label="COPY.site.footer.info"
          class="flex flex-col items-start"
        >
          <p class="mb-2 font-semibold">
            {{ COPY.site.footer.info }}
          </p>
          <NuxtLink
            v-for="link in COPY.site.footer.infoLinks"
            :key="link.to"
            :to="link.to"
            :class="footerLinkClass"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>
      </div>
      <p class="mt-8 border-t border-default pt-6 text-sm text-muted">
        {{ COPY.site.footer.copyright }}
      </p>
    </footer>
  </UApp>
</template>
