<script setup lang="ts">
defineProps<{
  caption: string
  columns: string[]
  rows: (string | number)[][]
}>()
</script>

<template>
  <UModal
    :title="caption"
    :ui="{ content: 'max-w-3xl rounded-none border border-default bg-default ring-0 shadow-none', title: 'text-card font-semibold' }"
  >
    <UButton
      :label="COPY.landing.tableToggle"
      icon="i-lucide-table"
      color="primary"
      variant="link"
      size="sm"
      class="self-start px-0 hover:underline"
    />
    <template #body>
      <div
        class="overflow-x-auto"
        role="region"
        :aria-label="caption"
        tabindex="0"
      >
        <table class="w-full text-left text-sm tabular-nums">
          <caption class="sr-only">
            {{ caption }}
          </caption>
          <thead class="border-b border-default text-muted">
            <tr>
              <th
                v-for="c in columns"
                :key="c"
                scope="col"
                class="py-2 pr-3 font-semibold sm:pr-4"
              >
                {{ c }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(r, i) in rows"
              :key="i"
              class="border-b border-default"
            >
              <td
                v-for="(v, j) in r"
                :key="j"
                class="py-2 pr-3 sm:pr-4"
              >
                {{ v }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </UModal>
</template>
