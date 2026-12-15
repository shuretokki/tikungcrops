// SPDX-FileCopyrightText: Copyright © 2026 Tri Rianto Utomo
// SPDX-License-Identifier: Apache-2.0

import { prose } from './config/prose'

const floating = 'bg-muted rounded-lg shadow-(--shadow-elev)'
const iconSize = 'size-(--icon-ui)'

function fieldSize(base: string, icon = iconSize) {
  return { base, leading: 'ps-(--px-field)', trailing: 'pe-(--px-field)', leadingIcon: icon, trailingIcon: icon }
}

function buttonSize(base: string, icon = iconSize) {
  return { base, leadingIcon: icon, trailingIcon: icon }
}

function allSizes<T>(row: T) {
  return { xs: row, sm: row, md: row, lg: row, xl: row }
}

function withSlots<T extends Record<string, string>>(slots: T) {
  return { slots }
}

const field = {
  xs: fieldSize('min-h-(--ctl-default) px-(--px-field) py-0 text-(length:--field-text) gap-1.5'),
  sm: fieldSize('min-h-(--ctl-field-sm) px-(--px-field) py-0 text-(length:--field-text) gap-1.5'),
  md: fieldSize('min-h-(--ctl-large) px-(--px-field) py-0 text-(length:--field-text) gap-1.5'),
  lg: fieldSize('min-h-(--ctl-large) px-(--px-field) py-0 text-(length:--field-text) gap-2'),
  xl: fieldSize('min-h-(--ctl-touch) px-(--px-field) py-0 text-base gap-2', 'size-5')
}

const fieldPadding = [
  { leading: true, class: 'ps-(--ps-icon)' },
  { trailing: true, class: 'pe-(--ps-icon)' }
]
const fieldOutline = 'bg-default hover:bg-default disabled:bg-default ring-default hover:ring-accented'

const menuRow = {
  item: 'min-h-(--row-menu) px-(--px-field) py-0 text-sm gap-2 items-center',
  label: 'min-h-(--row-menu) px-(--px-field) py-0 text-xs items-center',
  empty: 'p-2 text-sm',
  itemLeadingIcon: iconSize,
  itemTrailingIcon: iconSize
}
const fieldMenuSizes = {
  xs: { ...field.xs, ...menuRow },
  sm: { ...field.sm, ...menuRow },
  md: { ...field.md, ...menuRow },
  lg: { ...field.lg, ...menuRow },
  xl: { ...field.xl, ...menuRow }
}

const selectConfig = () => ({
  slots: {
    base: 'rounded-full',
    content: floating,
    item: 'before:rounded-sm data-highlighted:not-data-disabled:before:bg-elevated',
    label: 'text-muted'
  },
  variants: { size: fieldMenuSizes, variant: { outline: fieldOutline } },
  compoundVariants: fieldPadding,
  defaultVariants: { size: 'md' as const }
})

const paletteRow = {
  input: '[&>input]:h-(--ctl-large)',
  empty: 'py-4 text-sm',
  label: 'min-h-(--row-menu) px-(--px-field) py-0 text-xs gap-1.5 items-center',
  item: 'min-h-(--row-menu) px-(--px-field) py-0 text-sm gap-2 items-center before:rounded-sm',
  itemLeadingIcon: iconSize,
  itemLeadingChip: iconSize,
  itemTrailing: 'gap-1.5',
  itemTrailingIcon: iconSize,
  itemTrailingHighlightedIcon: iconSize
}

function colorVariant<Color extends string, Variant extends string, Classes>(
  color: Color,
  variant: Variant,
  classes: Classes
) {
  return { color, variant, class: classes }
}

const statusStyles = [
  [
    'info',
    'bg-(--ui-info-bg) ring-(color:--ui-info-border)',
    'text-info',
    'hover:bg-(--ui-info-bg) active:bg-(--ui-info-bg) disabled:bg-(--ui-info-bg) aria-disabled:bg-(--ui-info-bg)'
  ],
  [
    'success',
    'bg-(--ui-success-bg) ring-(color:--ui-success-border)',
    'text-success',
    'hover:bg-(--ui-success-bg) active:bg-(--ui-success-bg) ' +
      'disabled:bg-(--ui-success-bg) aria-disabled:bg-(--ui-success-bg)'
  ],
  [
    'warning',
    'bg-(--ui-warning-bg) ring-(color:--ui-warning-border)',
    'text-warning',
    'hover:bg-(--ui-warning-bg) active:bg-(--ui-warning-bg) ' +
      'disabled:bg-(--ui-warning-bg) aria-disabled:bg-(--ui-warning-bg)'
  ],
  [
    'error',
    'bg-(--ui-error-bg) ring-(color:--ui-error-border)',
    'text-error',
    'hover:bg-(--ui-error-bg) active:bg-(--ui-error-bg) disabled:bg-(--ui-error-bg) aria-disabled:bg-(--ui-error-bg)'
  ]
] as const

const choiceBase = 'size-(--cb-size)'
const choiceHeight = 'h-(--cb-size)'
const choiceLabel = 'min-h-(--tap-min) flex items-center'
const navigationLink = 'min-h-(--row-menu) px-(--px-field) py-0'
const neutralButtonStates = 'hover:bg-elevated active:bg-accented disabled:bg-muted aria-disabled:bg-muted'
const primaryButtonSolid = 'text-(color:--ui-on-primary) hover:bg-(--focus-ring) active:bg-(--ui-primary)'
const primaryButtonOutline = 'bg-transparent ring-(--ui-primary) hover:bg-transparent active:bg-transparent'

export default defineAppConfig({
  ui: {
    colors: { primary: 'action', info: 'blue', success: 'green', warning: 'yellow', error: 'red', neutral: 'ink' },

    button: {
      slots: {
        base:
          'rounded-full font-normal transition-transform active:scale-95 ' +
          'focus-visible:outline-2 focus-visible:outline-(--focus-ring)'
      },
      variants: {
        size: {
          xs: buttonSize('min-h-(--ctl-default) px-(--px-tight) py-0 text-xs gap-(--gap-ctl)', 'size-(--icon-sm)'),
          sm: buttonSize('min-h-(--ctl-field-sm) px-[0.9375rem] py-0 text-sm gap-(--gap-ctl)'),
          md: buttonSize('min-h-(--ctl-large) px-(--px-normal) py-0 text-(length:--body-size) gap-(--gap-ctl)'),
          lg: buttonSize('min-h-(--ctl-touch) px-7 py-0 text-lg gap-(--gap-ctl)'),
          xl: buttonSize('min-h-(--ctl-touch) px-7 py-0 text-lg gap-2')
        }
      },
      compoundVariants: [
        { size: 'xs', square: true, class: 'min-h-(--ctl-default) min-w-(--ctl-default) p-0 justify-center' },
        { size: 'sm', square: true, class: 'min-h-(--ctl-field-sm) min-w-(--ctl-field-sm) p-0 justify-center' },
        { size: 'md', square: true, class: 'min-h-(--ctl-large) min-w-(--ctl-large) p-0 justify-center' },
        { size: 'lg', square: true, class: 'min-h-(--ctl-touch) min-w-(--ctl-touch) p-0 justify-center' },
        { size: 'xl', square: true, class: 'min-h-(--ctl-touch) min-w-(--ctl-touch) p-0 justify-center' },
        colorVariant('neutral', 'soft', `bg-muted ${neutralButtonStates}`),
        colorVariant('neutral', 'solid', `bg-muted text-default ${neutralButtonStates}`),
        { color: 'neutral', variant: 'ghost', class: 'active:bg-accented' },
        colorVariant(
          'neutral',
          'outline',
          'bg-transparent ring-default hover:ring-accented hover:bg-elevated active:bg-accented ' +
            'disabled:bg-transparent aria-disabled:bg-transparent'
        ),
        { color: 'primary', variant: 'subtle', class: 'text-default' },
        ...statusStyles.map(([color, surface, , states]) =>
          colorVariant(color, 'subtle', `text-default ${surface} ${states}`)
        ),
        colorVariant('primary', 'solid', primaryButtonSolid),
        colorVariant('primary', 'outline', primaryButtonOutline)
      ],
      defaultVariants: { size: 'md' }
    },

    input: {
      slots: { base: 'rounded-full' },
      variants: { size: field, variant: { outline: fieldOutline } },
      compoundVariants: [
        ...fieldPadding,
        { fixed: false, size: 'xs', class: 'md:text-(length:--field-text)' },
        { fixed: false, size: 'sm', class: 'md:text-(length:--field-text)' }
      ],
      defaultVariants: { size: 'md' }
    },
    select: selectConfig(),
    selectMenu: selectConfig(),

    checkbox: {
      slots: { root: 'items-center', base: 'rounded-xs', indicator: 'text-primary', label: choiceLabel },
      variants: {
        color: { primary: { indicator: 'bg-muted' }, neutral: { indicator: 'bg-muted' } },
        size: { md: { base: choiceBase, icon: 'size-(--cb-icon)', container: choiceHeight } }
      }
    },
    radioGroup: {
      slots: { item: 'items-center', label: choiceLabel },
      variants: { size: { md: { base: choiceBase, container: choiceHeight, indicator: 'after:size-(--rd-dot)' } } }
    },
    switch: {
      slots: {
        root: 'items-center',
        base: 'data-[state=unchecked]:bg-muted ring ring-inset ring-accented',
        thumb: 'bg-(--ui-text) shadow-none data-[state=unchecked]:opacity-50',
        label: choiceLabel
      },
      variants: {
        color: { primary: { base: 'data-[state=checked]:bg-primary/40 data-[state=checked]:ring-primary/20' } },
        size: {
          md: {
            base: 'w-(--sw-w) h-(--sw-h)',
            container: 'h-(--sw-h)',
            thumb:
              'size-(--sw-thumb) ms-0.5 data-[state=checked]:translate-x-(--sw-shift) ' +
              'data-[state=checked]:rtl:-translate-x-(--sw-shift)'
          }
        }
      }
    },

    tabs: {
      slots: { trigger: 'rounded-full hover:data-[state=inactive]:not-disabled:bg-elevated' },
      variants: {
        variant: {
          pill: {
            list: 'bg-muted rounded-full p-0 ring ring-default overflow-hidden',
            indicator: 'rounded-full shadow-none',
            trigger: 'rounded-full'
          }
        },
        size: {
          xs: { trigger: 'min-h-(--ctl-default) px-2 py-0 text-xs gap-1', leadingIcon: 'size-(--icon-sm)' },
          sm: { trigger: 'min-h-(--ctl-medium) px-(--px-tab) py-0 text-xs gap-1', leadingIcon: iconSize },
          md: { trigger: 'min-h-(--ctl-large) px-(--px-tab) py-0 text-sm gap-1', leadingIcon: iconSize },
          lg: { trigger: 'min-h-(--ctl-touch) px-(--px-tab) py-0 text-sm gap-2', leadingIcon: iconSize }
        }
      },
      compoundVariants: [
        {
          color: 'neutral',
          variant: 'pill',
          class: {
            indicator: 'bg-default',
            trigger:
              'data-[state=active]:text-default ' +
              'in-[[data-slot=list]:not(:has([data-slot=indicator]))]:data-[state=active]:before:bg-default ' +
              'in-[[data-slot=list]:not(:has([data-slot=indicator]))]:data-[state=active]:before:rounded-full ' +
              'in-[[data-slot=list]:not(:has([data-slot=indicator]))]:data-[state=active]:before:shadow-none'
          }
        },
        { orientation: 'horizontal', variant: 'pill', class: { indicator: 'inset-y-0' } }
      ],
      defaultVariants: { color: 'neutral' }
    },

    alert: {
      slots: { root: 'rounded-md px-(--pad-alert-x) py-(--pad-alert-y) gap-2', icon: 'size-(--icon-ui) mt-0.5' },
      compoundVariants: statusStyles.map(([color, surface, icon]) =>
        colorVariant(color, 'subtle', { root: `text-default ${surface}`, icon })
      ),
      defaultVariants: { variant: 'subtle' }
    },
    badge: {
      variants: {
        size: {
          xs: {
            base:
              'min-h-(--badge-h) min-w-(--badge-h) justify-center px-1 py-0 ' +
              'text-(length:--badge-text) leading-none rounded-full'
          },
          md: { base: 'px-2.5 py-0.5 rounded-full' }
        }
      },
      compoundVariants: statusStyles.map(([color, surface]) => colorVariant(color, 'subtle', surface)),
      defaultVariants: { variant: 'subtle' }
    },

    card: {
      slots: {
        root: 'rounded-lg',
        header: 'p-(--pad-card) sm:px-(--pad-card)',
        body: 'p-(--pad-card) sm:p-(--pad-card)',
        footer: 'p-(--pad-card) sm:px-(--pad-card)'
      },
      variants: { variant: { outline: { root: 'bg-default ring-default' } } }
    },
    table: withSlots({
      thead: 'border-b border-accented',
      th: 'h-(--row-head) px-(--px-field) py-0 text-xs bg-muted',
      td: 'h-(--row) p-0 px-(--px-field) text-sm text-default',
      tr: 'data-[selected=true]:bg-accented'
    }),
    dropdownMenu: {
      slots: { content: floating, item: 'before:rounded-sm' },
      variants: {
        active: { false: { item: 'data-highlighted:before:bg-elevated data-[state=open]:before:bg-elevated' } },
        size: allSizes(menuRow)
      }
    },
    header: withSlots({
      root: 'bg-default backdrop-blur-none border-b border-default',
      left: 'min-w-0',
      right: 'shrink-0 gap-1',
      title: 'text-base font-semibold'
    }),
    popover: withSlots({ content: floating }),
    tooltip: withSlots({ content: 'bg-muted rounded-lg shadow-(--shadow-elev) px-2' }),
    toast: withSlots({ root: 'bg-muted shadow-(--shadow-elev) p-1.5 ps-3 items-center', icon: iconSize }),

    modal: {
      slots: {
        content: 'bg-muted',
        header: 'p-(--pad-modal) sm:px-4 min-h-0',
        body: 'p-(--pad-modal) sm:p-4',
        footer: 'p-(--pad-modal) sm:px-4'
      },
      variants: { fullscreen: { false: { content: 'shadow-(--shadow-modal)' } } }
    },
    progress: withSlots({ base: 'bg-muted rounded-full' }),
    kbd: {
      base: 'rounded-xs font-medium',
      variants: {
        size: { sm: 'h-3.5 min-w-3.5 text-[9px]', md: 'h-4 min-w-4 text-[10px]', lg: 'h-5 min-w-5 text-[11px]' }
      }
    },

    container: { base: 'px-3 sm:px-4 lg:px-6' },
    page: withSlots({ root: 'lg:gap-6' }),
    pageBody: { base: 'mt-4 pb-12 space-y-6' },
    pageAside: withSlots({ root: 'py-4 lg:pe-4' }),
    pageHeader: {
      slots: {
        root: 'py-4',
        headline: 'mb-1 text-xs',
        title: 'text-[2rem]/[1.1] sm:text-[2.5rem]/[1.1] font-semibold tracking-tight',
        description: 'text-lg'
      },
      variants: { title: { true: { description: 'mt-2' } } }
    },
    pageHero: withSlots({
      container: 'py-12 sm:py-16 lg:py-20 gap-8 sm:gap-y-12',
      title: 'text-3xl sm:text-5xl font-semibold',
      description: 'text-base sm:text-lg',
      body: 'mt-6',
      footer: 'mt-6',
      links: 'gap-x-3 gap-y-2 items-center'
    }),
    pageSection: withSlots({
      container: 'py-10 sm:py-14 lg:py-16 gap-6 sm:gap-10',
      leading: 'mb-3',
      leadingIcon: 'size-6',
      title: 'text-2xl sm:text-3xl lg:text-3xl font-semibold',
      description: 'text-sm sm:text-base',
      body: 'mt-6',
      links: 'gap-x-3 gap-y-2 items-center'
    }),
    pageCard: withSlots({
      root: 'rounded-lg',
      container: 'p-(--pad-card) sm:p-(--pad-card) gap-y-2',
      header: 'mb-2',
      leading: 'mb-1.5',
      leadingIcon: iconSize,
      title: 'text-(length:--body-size)',
      description: 'text-sm'
    }),
    pageFeature: withSlots({ title: 'text-sm', description: 'text-sm', leadingIcon: iconSize }),
    pageLinks: withSlots({ list: 'gap-1', title: 'text-xs', link: 'gap-2', linkLeadingIcon: iconSize }),
    pageAnchors: withSlots({ link: 'py-0.5 gap-2', linkLeading: 'rounded-sm p-0.5', linkLeadingIcon: iconSize }),
    footer: withSlots({
      root: 'bg-muted border-t-0',
      top: 'py-4 lg:py-6',
      bottom: 'py-4 lg:py-6',
      container: 'py-4 lg:py-2'
    }),
    navigationMenu: {
      slots: { link: 'text-sm before:rounded-sm', linkLeadingIcon: iconSize },
      variants: { orientation: { horizontal: { link: navigationLink }, vertical: { link: navigationLink } } }
    },
    contentNavigation: withSlots({
      list: '-mx-2 mt-0',
      listWithChildren: 'ms-2.5',
      itemWithChildren: 'data-[state=open]:mb-0.5',
      link: 'min-h-(--row-menu) px-(--px-field) py-0 gap-2 before:inset-y-0 before:rounded-sm',
      linkLeadingIcon: iconSize,
      linkTrailingIcon: iconSize
    }),
    contentToc: withSlots({
      root: 'bg-default backdrop-blur-none',
      container: 'lg:py-4',
      trigger: 'text-xs',
      listWithChildren: 'ms-2.5',
      link: 'py-0.5'
    }),
    contentSurround: withSlots({
      root: 'gap-3',
      link: 'px-(--pad-card) py-(--pad-card) rounded-md',
      linkLeading: 'p-1 mb-2',
      linkLeadingIcon: iconSize,
      linkTitle: 'text-sm'
    }),
    commandPalette: { variants: { size: allSizes(paletteRow) } },
    contentSearch: { variants: { fullscreen: { false: { modal: 'sm:max-w-xl sm:h-[24rem]' } } } },
    prose
  }
})
