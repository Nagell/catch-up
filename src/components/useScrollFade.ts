import { useEventListener, useMutationObserver, useResizeObserver } from '@vueuse/core'
import { onMounted, ref } from 'vue'
import type { Ref } from 'vue'

/**
 * True while a scroll region has more content below its visible part. Bind it to
 * `data-visible` on a `scroll-fade` element that follows the scroller. A region that
 * does not scroll (a phone's full-height list) never reports more below.
 */
export function useScrollFade(scroller: Ref<HTMLElement | null>): { moreBelow: Ref<boolean> } {
  const moreBelow = ref(false)
  function measure(): void {
    const el = scroller.value
    moreBelow.value = el !== null && el.scrollHeight - el.scrollTop - el.clientHeight > 4
  }
  useEventListener(scroller, 'scroll', measure, { passive: true })
  useResizeObserver(scroller, measure)
  // Content that grows or changes inside the scroller (a hint opens, a slide swaps) moves the end.
  useMutationObserver(scroller, measure, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['style', 'class', 'hidden'],
  })
  onMounted(measure)
  return { moreBelow }
}
