<script setup lang="ts">
import { Monitor, Moon, Sun } from '@lucide/vue'
import { useColorMode } from '@vueuse/core'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAppContext } from '@/keys'
import { THEME_STORAGE_KEY } from '@/theme'

const { storage } = useAppContext()

// `store` is the learner's choice ('auto' follows the system); the `<html>` class (light or dark) is set from it.
// The inline script in index.html also sets `color-scheme` on <html> before the first paint, so keep it in step.
const { store } = useColorMode({
  storage,
  storageKey: THEME_STORAGE_KEY,
  onChanged(mode, defaultHandler) {
    defaultHandler(mode)
    document.documentElement.style.colorScheme = mode
  },
})

const CHOICES = [
  { value: 'auto', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
] as const

function current(): (typeof CHOICES)[number] {
  return CHOICES.find((choice) => choice.value === store.value) ?? CHOICES[0]
}

function choose(value: unknown): void {
  const choice = CHOICES.find((c) => c.value === value)
  if (choice) store.value = choice.value
}
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button
        variant="ghost"
        size="icon"
        class="text-rail-text enabled:hover:bg-rail-hover enabled:active:bg-rail-current"
        :aria-label="`Theme: ${current().label}`"
      >
        <component :is="current().icon" class="size-5" aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" aria-label="Theme">
      <DropdownMenuRadioGroup :model-value="store" @update:model-value="choose">
        <DropdownMenuRadioItem v-for="choice in CHOICES" :key="choice.value" :value="choice.value">
          {{ choice.label }}
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
