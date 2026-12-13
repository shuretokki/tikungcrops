<script setup lang="ts">
const t = COPY.scope
const { crop } = useScope()
const cropId = useId()
</script>

<template>
  <label
    :for="cropId"
    class="min-w-0"
  >
    <span class="sr-only">{{ t.title }}</span>
    <select
      :id="cropId"
      v-model="crop"
      class="min-h-11 w-24 max-w-full rounded-none border border-accented bg-(--ui-bg-search) px-2 text-base text-default sm:w-40"
    >
      <option
        v-for="o in t.crops"
        :key="o.value"
        :value="o.value"
        :disabled="!o.ready"
      >
        {{ o.label }}{{ o.ready ? '' : ` (${t.soon})` }}
      </option>
    </select>
  </label>
</template>
