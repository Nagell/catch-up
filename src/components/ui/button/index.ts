import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

export { default as Button } from './Button.vue'

/*
 * The app's one control scale (see progress.md, "Shared scale"):
 * heights 32 px (default) and 24 px (sm), radius 8 px (rounded-sm), 1 px border,
 * 3 px focus ring with a 2 px offset, hover and pressed as 12 % and 22 % steps toward
 * the foreground, disabled as the muted surface with muted text (not a fade).
 * Hover sits behind `enabled:`, and Tailwind only applies it where a pointer can hover.
 */
export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-sm border text-sm leading-[1.4] font-semibold whitespace-nowrap transition-[color,background-color,border-color,translate] duration-(--duration-fast) ease-standard focus-ring enabled:active:translate-y-px disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          'border-primary bg-primary text-primary-foreground enabled:hover:bg-primary-hover enabled:active:bg-[color-mix(in_oklab,var(--primary),black_25%)]',
        outline:
          'border-input bg-card text-heading enabled:hover:bg-[color-mix(in_oklab,var(--card),var(--foreground)_12%)] enabled:active:bg-[color-mix(in_oklab,var(--card),var(--foreground)_22%)]',
        secondary:
          'border-transparent bg-secondary text-secondary-foreground enabled:hover:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_12%)] enabled:active:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_22%)]',
        bar: 'border-bar-button-border bg-bar-button text-bar-button-text enabled:hover:bg-[color-mix(in_oklab,var(--bar-button),var(--bar-button-text)_12%)] enabled:active:bg-[color-mix(in_oklab,var(--bar-button),var(--bar-button-text)_22%)] disabled:border-bar-text/40 disabled:bg-transparent disabled:text-bar-text/50',
        ghost:
          'border-transparent bg-transparent text-foreground enabled:hover:bg-foreground/12 enabled:active:bg-foreground/22 disabled:border-transparent disabled:bg-transparent',
      },
      size: {
        default: 'h-8 px-3',
        sm: 'h-6 gap-1 px-2 text-xs [&_svg:not([class*="size-"])]:size-3',
        icon: 'size-8 p-0',
        'icon-sm': 'size-6 p-0 [&_svg:not([class*="size-"])]:size-3',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)
export type ButtonVariants = VariantProps<typeof buttonVariants>
