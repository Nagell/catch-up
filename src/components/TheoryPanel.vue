<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Source } from '@/content/types'

const props = defineProps<{
  slides: string[]
  sources: Source[]
  /** Zero-based index of the slide that is shown. */
  slide: number
}>()
const emit = defineEmits<{ 'update:slide': [index: number] }>()

const slideElement = ref<HTMLElement | null>(null)

function go(index: number): void {
  if (index < 0 || index >= props.slides.length) return
  emit('update:slide', index)
}

/** Move focus to the slide's first heading, or to the slide itself when it has none. */
async function focusSlide(): Promise<void> {
  await nextTick()
  const heading = slideElement.value?.querySelector<HTMLElement>('h1, h2, h3, h4, h5, h6')
  const target = heading ?? slideElement.value
  if (heading && !heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
  target?.focus()
}

function next(): void {
  go(props.slide + 1)
}

function previous(): void {
  go(props.slide - 1)
}

function onKeydown(event: KeyboardEvent): void {
  if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  if (event.target instanceof Element && event.target.closest('.cm-editor')) return
  event.preventDefault()
  if (event.key === 'ArrowRight') next()
  else previous()
}

// Only slide changes move focus; the first render must not steal it.
watch(() => props.slide, focusSlide, { flush: 'post' })
onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <section class="theory" aria-label="Theory">
    <!-- eslint-disable vue/no-v-html -- lesson content is trusted repo code -->
    <div
      ref="slideElement"
      class="slide"
      role="group"
      tabindex="-1"
      :aria-label="`Slide ${slide + 1} of ${slides.length}`"
      v-html="slides[slide]"
    />
    <!-- eslint-enable vue/no-v-html -->
    <div class="slide-controls">
      <button
        type="button"
        aria-keyshortcuts="Alt+ArrowLeft"
        :disabled="slide === 0"
        @click="previous"
      >
        Previous
      </button>
      <p class="position">{{ slide + 1 }} of {{ slides.length }}</p>
      <button
        type="button"
        aria-keyshortcuts="Alt+ArrowRight"
        :disabled="slide >= slides.length - 1"
        @click="next"
      >
        Next
      </button>
    </div>
    <p class="note">
      Shortcuts: Alt+Left arrow and Alt+Right arrow change the slide when focus is outside the
      editor.
    </p>
    <div v-if="sources.length" class="sources">
      <h3>Sources</h3>
      <ul>
        <li v-for="source in sources" :key="source.url">
          <a :href="source.url" target="_blank" rel="noopener noreferrer"
            >{{ source.title }}<span class="visually-hidden"> (opens in a new tab)</span></a
          >
        </li>
      </ul>
    </div>
  </section>
</template>
