<script setup lang="ts">
const t = COPY.scope
const { crop } = useScope()
</script>

<template>
  <div
    id="pilih"
    class="flex scroll-mt-24 flex-col gap-6 border-t border-default pt-6 text-left"
  >
    <div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div class="flex flex-col gap-1">
        <p
          id="scope-crop"
          class="text-card font-semibold"
        >
          {{ t.title }}
        </p>
        <p class="text-sm text-muted">
          {{ t.place }}
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <UButton
          :label="COPY.site.search"
          to="#desa"
          icon="i-lucide-search"
          color="neutral"
          variant="outline"
          size="lg"
          class="min-h-9 px-7"
        />
        <UButton
          :label="t.go"
          to="/kalender"
          trailing-icon="i-lucide-arrow-right"
          size="lg"
          class="min-h-9 px-8"
        />
      </div>
    </div>
    <div
      role="radiogroup"
      aria-labelledby="scope-crop"
      class="grid gap-6 sm:grid-cols-3 lg:grid-cols-5"
    >
      <button
        v-for="o in t.crops"
        :key="o.value"
        type="button"
        role="radio"
        :aria-checked="crop === o.value"
        :disabled="!o.ready"
        class="group relative isolate flex min-h-28 min-w-0 flex-col justify-end overflow-hidden rounded-none border border-default p-4 text-left text-white outline-offset-2 enabled:hover:border-(--focus-ring) focus-visible:outline-2 focus-visible:outline-(--focus-ring) disabled:cursor-not-allowed sm:aspect-[4/5]"
        @click="crop = o.value"
      >
        <NuxtImg
          :src="o.image"
          format="webp"
          sizes="100vw sm:240px lg:320px"
          alt=""
          width="320"
          height="400"
          loading="lazy"
          class="absolute inset-0 -z-20 size-full object-cover"
          :class="o.ready ? '' : 'grayscale'"
        />
        <span
          class="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/35 to-black/5"
          aria-hidden="true"
        />
        <UIcon
          v-if="crop === o.value"
          name="i-lucide-circle-check"
          class="absolute top-3 right-3 size-6 text-white"
        />
        <span class="text-card font-semibold wrap-break-word group-enabled:group-hover:underline">{{ o.label }}</span>
        <span class="min-h-5 text-xs text-white/80">{{ o.ready ? '' : t.soon }}</span>
      </button>
    </div>
  </div>
</template>
