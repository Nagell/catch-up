import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

export { default as Toggle } from './Toggle.vue'

/*
 * Same scale as Button (see button/index.ts): heights 32 px and 24 px, 8 px radius, 1 px border,
 * the shared focus ring, hover and pressed steps behind `enabled:` (so touch never sticks on hover).
 * `outline` is the plain toggle; `bar` is for the guide bar: white at rest, orange while on.
 * The on state keeps its own hover colours, so a pressed Step mode stays readable.
 */
export const toggleVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-sm border text-sm leading-[1.4] font-semibold whitespace-nowrap transition-[color,background-color,border-color,translate] duration-(--duration-fast) ease-standard focus-ring enabled:active:translate-y-px disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        outline:
          'border-input bg-card text-heading enabled:hover:bg-[color-mix(in_oklab,var(--card),var(--foreground)_12%)] enabled:active:bg-[color-mix(in_oklab,var(--card),var(--foreground)_22%)] data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:enabled:hover:bg-primary-hover data-[state=on]:enabled:active:bg-[color-mix(in_oklab,var(--primary),black_25%)]',
        bar: 'border-bar-button-border bg-bar-button text-bar-button-text enabled:hover:bg-[color-mix(in_oklab,var(--bar-button),var(--bar-button-text)_12%)] enabled:active:bg-[color-mix(in_oklab,var(--bar-button),var(--bar-button-text)_22%)] data-[state=on]:border-bar-button-on data-[state=on]:bg-bar-button-on data-[state=on]:text-on-orange data-[state=on]:enabled:hover:border-bar-button-on data-[state=on]:enabled:hover:bg-[color-mix(in_oklab,var(--bar-button-on),black_8%)] data-[state=on]:enabled:hover:text-on-orange data-[state=on]:enabled:active:bg-[color-mix(in_oklab,var(--bar-button-on),black_18%)]',
      },
      size: {
        default: 'h-8 px-3',
        sm: 'h-6 gap-1 px-2 text-xs',
      },
    },
    defaultVariants: {
      variant: 'outline',
      size: 'default',
    },
  },
)

export type ToggleVariants = VariantProps<typeof toggleVariants>
