<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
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
const slideBody = ref<HTMLElement | null>(null)

function go(index: number): void {
  if (index < 0 || index >= props.slides.length) return
  emit('update:slide', index)
}

/** Move focus to the slide's first heading, or to the slide itself when it has none. */
async function focusSlide(): Promise<void> {
  await nextTick()
  const heading = slideBody.value?.querySelector<HTMLElement>('h1, h2, h3, h4, h5, h6')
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

/** Code samples can be wider than the column: make each one a labelled, keyboard-scrollable region. */
async function decorateCode(): Promise<void> {
  await nextTick()
  slideBody.value?.querySelectorAll('pre').forEach((pre) => {
    pre.setAttribute('tabindex', '0')
    pre.setAttribute('role', 'region')
    pre.setAttribute('aria-label', 'Code example')
  })
}

watch(() => props.slide, decorateCode, { flush: 'post' })
onMounted(decorateCode)

// Only slide changes move focus; the first render must not steal it.
watch(() => props.slide, focusSlide, { flush: 'post' })
onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <section class="theory" aria-label="Theory">
    <!-- The slide text is the only scrolling part, so the pager below stays in view. -->
    <div class="slide-scroll" role="group" tabindex="0" aria-label="Lesson text">
      <div
        ref="slideElement"
        role="group"
        tabindex="-1"
        :aria-label="`Slide ${slide + 1} of ${slides.length}`"
      >
        <!-- eslint-disable-next-line vue/no-v-html -- lesson content is trusted repo code -->
        <div ref="slideBody" class="slide" v-html="slides[slide]" />
      </div>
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
    </div>
    <div class="slide-controls">
      <button
        type="button"
        aria-keyshortcuts="Alt+ArrowLeft"
        :disabled="slide === 0"
        @click="previous"
      >
        <ChevronLeft :size="16" aria-hidden="true" />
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
        <ChevronRight :size="16" aria-hidden="true" />
      </button>
    </div>
    <p class="note">
      Alt+Left arrow and Alt+Right arrow change the slide when focus is outside the editor.
    </p>
  </section>
</template>
