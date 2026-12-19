<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { useResizeObserver } from '@vueuse/core'
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import type { Source } from '@/content/types'

const props = defineProps<{
  slides: string[]
  sources: Source[]
  /** Zero-based index of the slide that is shown. */
  slide: number
}>()
const emit = defineEmits<{ 'update:slide': [index: number] }>()

const scroller = ref<HTMLElement | null>(null)
const slideElement = ref<HTMLElement | null>(null)
const slideBody = ref<HTMLElement | null>(null)

/** True while the slide has more text below the visible part: the fade at the bottom shows it. */
const moreBelow = ref(false)
function measure(): void {
  const el = scroller.value
  moreBelow.value = el !== null && el.scrollHeight - el.scrollTop - el.clientHeight > 4
}
useResizeObserver(scroller, measure)
useResizeObserver(slideElement, measure)
watch(
  () => props.slide,
  () => nextTick(measure),
  { flush: 'post' },
)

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
  // A plain focus() let the phone layout jump to the page top; scroll only as
  // far as needed to show the new slide's start.
  target?.focus({ preventScroll: true })
  target?.scrollIntoView({ block: 'nearest' })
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
  glueChips()
}

/** Keep punctuation next to a code chip on its line: "(" and ":" must not detach from the token. */
function glueChips(): void {
  slideBody.value?.querySelectorAll('code').forEach((code) => {
    if (code.closest('pre') || code.parentElement?.classList.contains('chip')) return
    const before = code.previousSibling
    const after = code.nextSibling
    const open =
      before?.nodeType === Node.TEXT_NODE ? /[(["'“]$/.exec(before.textContent ?? '') : null
    const close =
      after?.nodeType === Node.TEXT_NODE ? /^[)\]"'”.,:;!?]+/.exec(after.textContent ?? '') : null
    if (!open && !close) return
    const wrap = document.createElement('span')
    wrap.className = 'chip'
    code.replaceWith(wrap)
    if (open && before) {
      before.textContent = (before.textContent ?? '').slice(0, -open[0].length)
      wrap.append(open[0])
    }
    wrap.append(code)
    if (close && after) {
      after.textContent = (after.textContent ?? '').slice(close[0].length)
      wrap.append(close[0])
    }
  })
}

// The slide fades in when the learner changes slides, not on the first render.
const swapped = ref(false)
watch(
  () => props.slide,
  () => (swapped.value = true),
)

watch(() => props.slide, decorateCode, { flush: 'post' })
onMounted(decorateCode)

// Only slide changes move focus; the first render must not steal it.
watch(() => props.slide, focusSlide, { flush: 'post' })
onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <section
    class="@container flex min-h-0 flex-1 basis-0 flex-col max-[1099px]:flex-none"
    aria-labelledby="theory-heading"
  >
    <h2 id="theory-heading" class="pane-head">Theory</h2>
    <!-- The slide text is the only scrolling part, so the pager below stays in view. The fade says there is more. -->
    <div class="relative flex min-h-0 flex-1 basis-0 flex-col max-[1099px]:flex-none">
      <div
        ref="scroller"
        class="focus-ring-inset min-h-0 flex-1 overflow-auto p-4 max-[1099px]:flex-none max-[1099px]:overflow-visible"
        role="group"
        tabindex="0"
        aria-label="Lesson text"
        @scroll.passive="measure"
      >
        <div
          ref="slideElement"
          role="group"
          tabindex="-1"
          :aria-label="`Slide ${slide + 1} of ${slides.length}`"
        >
          <!-- eslint-disable vue/no-v-html -- lesson content is trusted repo code -->
          <div
            :key="slide"
            ref="slideBody"
            class="slide"
            :class="swapped && 'animate-in fade-in-0 duration-(--duration) ease-standard'"
            v-html="slides[slide]"
          />
          <!-- eslint-enable vue/no-v-html -->
        </div>
        <div v-if="sources.length" class="mt-4 pb-2">
          <h3 class="mt-3.5 mb-1 text-sm font-bold text-heading">Sources</h3>
          <ul class="m-0 list-disc ps-5 text-sm">
            <li v-for="source in sources" :key="source.url">
              <a :href="source.url" target="_blank" rel="noopener noreferrer"
                >{{ source.title }}<span class="sr-only"> (opens in a new tab)</span></a
              >
            </li>
          </ul>
        </div>
      </div>
      <div
        class="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-card to-transparent opacity-0 transition-opacity duration-(--duration) ease-standard data-[visible]:opacity-100"
        :data-visible="moreBelow || undefined"
        aria-hidden="true"
      />
    </div>
    <div class="flex flex-none items-center justify-between gap-3 border-t border-border px-4 py-2">
      <Button
        variant="outline"
        class="@max-[300px]:w-8 @max-[300px]:px-0"
        aria-keyshortcuts="Alt+ArrowLeft"
        title="Previous slide (Alt+Left arrow)"
        :disabled="slide === 0"
        @click="previous"
      >
        <ChevronLeft aria-hidden="true" />
        <span class="@max-[300px]:sr-only">Previous</span>
      </Button>
      <p class="m-0 text-sm whitespace-nowrap text-muted-foreground tabular-nums">
        {{ slide + 1 }} of {{ slides.length }}
      </p>
      <Button
        variant="outline"
        class="@max-[300px]:w-8 @max-[300px]:px-0"
        aria-keyshortcuts="Alt+ArrowRight"
        title="Next slide (Alt+Right arrow)"
        :disabled="slide >= slides.length - 1"
        @click="next"
      >
        <span class="@max-[300px]:sr-only">Next</span>
        <ChevronRight aria-hidden="true" />
      </Button>
    </div>
  </section>
</template>
