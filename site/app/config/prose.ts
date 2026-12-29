// SPDX-FileCopyrightText: Copyright © 2026 Tri Rianto Utomo
// SPDX-License-Identifier: Apache-2.0

export const prose = {
  h1: { slots: { base: 'text-[1.43rem]/[1.6rem] font-semibold mb-4' } },
  h2: { slots: { base: 'text-[1.27rem]/[1.6rem] font-semibold mt-8 mb-3' } },
  h3: { slots: { base: 'text-[1.125rem]/[1.6rem] font-semibold mt-6 mb-2' } },
  h4: { slots: { base: 'text-base/[1.6rem] font-semibold mt-4 mb-1.5' } },
  p: { base: 'my-3 leading-[1.6]' },
  li: { base: 'my-1 ps-1 leading-[1.6]' },
  ul: { base: 'my-3 ps-5' },
  ol: { base: 'my-3 ps-5' },
  a: { base: 'font-normal' },
  hr: { base: 'my-6' },
  blockquote: { base: 'border-s-2 ps-3 not-italic' },
  code: { base: 'px-1 py-0 text-[0.9em] font-normal rounded-sm' },
  pre: {
    slots: {
      root: 'my-3',
      header: 'rounded-t-md px-3 py-1.5',
      base: 'rounded-md px-3 py-2 text-[13px]/[1.6]',
      copy: 'top-1.5 end-1.5'
    }
  },
  callout: {
    slots: { base: 'rounded-md px-(--pad-alert-x) py-(--pad-alert-y) my-3' },
    variants: {
      color: {
        info: { base: 'bg-(--ui-info-bg) border-(color:--ui-info-border) text-default dark:text-default' },
        success: { base: 'bg-(--ui-success-bg) border-(color:--ui-success-border) text-default dark:text-default' },
        warning: { base: 'bg-(--ui-warning-bg) border-(color:--ui-warning-border) text-default dark:text-default' },
        error: { base: 'bg-(--ui-error-bg) border-(color:--ui-error-border) text-default dark:text-default' },
        primary: { base: 'text-default dark:text-default' }
      }
    }
  },
  table: { slots: { root: 'my-3' } },
  th: { base: 'h-(--row-head) py-0 px-(--px-field) text-xs' },
  td: { base: 'h-(--row) py-1.5 px-(--px-field)' },
  card: {
    slots: {
      base: 'my-3 p-(--pad-card) sm:p-(--pad-card) bg-muted',
      icon: 'size-(--icon-ui) mb-1.5',
      description: 'text-sm'
    }
  },
  cardGroup: { base: 'gap-3 my-3' },
  accordion: { slots: { root: 'my-3', trigger: 'text-sm' } },
  accordionItem: { base: 'pb-3' },
  codeGroup: { slots: { root: 'my-3', list: 'p-1 gap-0.5', trigger: 'px-2 py-1 rounded-sm' } },
  codePreview: { slots: { root: 'my-3', preview: 'p-3' } },
  codeCollapse: { slots: { root: 'my-3' } },
  tabs: { slots: { root: 'my-3 gap-3' } },
  field: { slots: { root: 'my-3' } },
  fieldGroup: { base: 'my-3 *:not-last:pb-3' }
}
