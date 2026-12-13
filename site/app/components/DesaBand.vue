<script setup lang="ts">
defineProps<{ title: string, muted?: boolean }>()
</script>

<template>
  <section
    class="border-b border-default py-3 sm:py-5"
    :class="muted ? 'bg-muted' : 'bg-default'"
  >
    <UContainer>
      <details
        open
        class="mx-auto max-w-[58rem] border border-default bg-default"
      >
        <summary class="min-h-11 cursor-pointer px-4 py-3 sm:px-6">
          <h2 class="inline text-card font-semibold sm:text-card">
            {{ title }}
          </h2>
        </summary>
        <div class="grid min-w-0 gap-5 border-t border-default p-4 sm:p-6">
          <slot />
        </div>
      </details>
    </UContainer>
  </section>
</template>
