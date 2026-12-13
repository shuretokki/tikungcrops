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
        class="max-w-full overflow-x-auto border border-default focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring)"
        role="region"
        :aria-label="caption"
        tabindex="0"
      >
        <table class="w-full text-left text-sm">
          <caption class="sr-only">
            {{ caption }}
          </caption>
          <thead class="border-b border-default bg-muted">
            <tr>
              <th
                v-for="(c, j) in columns"
                :key="c"
                scope="col"
                class="px-3 py-2 font-semibold sm:px-5"
                :class="j > 0 ? 'text-right' : ''"
              >
                {{ c }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(r, i) in rows"
              :key="i"
              class="border-b border-default last:border-b-0"
            >
              <th
                v-if="r.length"
                scope="row"
                class="px-3 py-2 font-medium tabular-nums sm:px-5"
              >
                {{ r[0] }}
              </th>
              <td
                v-for="(v, j) in r.slice(1)"
                :key="j"
                class="px-3 py-2 text-right tabular-nums sm:px-5"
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
