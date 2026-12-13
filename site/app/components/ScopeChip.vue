<script setup lang="ts">
defineProps<{ light?: boolean }>()
const { label } = useScope()
</script>

<template>
  <p
    class="flex flex-wrap items-center gap-x-3 gap-y-1 border-l-2 py-1 pl-3 text-sm"
    :class="light ? 'border-white' : 'border-primary'"
  >
    <span
      class="font-semibold"
      :class="light ? 'text-white' : 'text-default'"
    >{{ label }}</span>
    <NuxtLink
      to="/#pilih"
      class="rounded-none underline-offset-2 hover:underline focus-visible:outline-2"
      :class="light ? 'text-white/80 hover:text-white focus-visible:outline-white' : 'text-(--focus-ring) focus-visible:outline-(--focus-ring)'"
    >
      {{ COPY.scope.change }}
    </NuxtLink>
  </p>
</template>
