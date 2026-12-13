<script setup lang="ts">
const props = defineProps<{ asOf?: string, label: string }>()

// The age is read in the browser, because a built page would freeze it at build time.
const days = ref<number | null>(null)
onMounted(() => {
  if (props.asOf) days.value = Math.floor((Date.now() - new Date(props.asOf).getTime()) / 86_400_000)
})
const old = computed(() => days.value !== null && days.value > 30)
</script>

<template>
  <div
    v-if="asOf"
    role="status"
    class="flex min-h-10 items-center border-b border-default bg-muted py-2 text-sm lg:min-h-[60px]"
  >
    <UContainer class="flex items-center gap-2 px-(--frame-gutter) sm:px-(--frame-gutter) lg:px-(--frame-gutter)">
      <UIcon
        :name="old ? 'i-lucide-clock-alert' : 'i-lucide-clock'"
        class="size-4 shrink-0 text-muted"
      />
      <span>{{ old ? COPY.site.stale(label) : COPY.site.updated(label) }}</span>
    </UContainer>
  </div>
</template>
