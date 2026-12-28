<script setup lang="ts">
const props = defineProps<{ asOf?: string | undefined, label: string | null }>()

const today = ref<number | null>(null)
onMounted(() => {
  today.value = calendarDay(tikungDay(new Date()))
})
const old = computed(() => {
  const cutoff = calendarDay(props.asOf)
  return cutoff !== null && today.value !== null && today.value - cutoff > 30
})
</script>

<template>
  <div
    v-if="old && label"
    role="status"
    class="border-b border-default bg-(--ui-warning)/15 py-2 text-sm"
  >
    <UContainer class="flex items-center gap-2">
      <UIcon
        name="i-lucide-clock-alert"
        class="size-4 shrink-0 text-(--ui-warning)"
      />
      <span>{{ COPY.site.stale(label) }}</span>
    </UContainer>
  </div>
</template>
