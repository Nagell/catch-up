<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import LessonNav from '@/components/LessonNav.vue'
import { useAppContext } from '@/keys'

const { safe } = useAppContext()
const route = useRoute()
const router = useRouter()
const main = ref<HTMLElement | null>(null)

/** Same page without `?safe`. */
const leaveSafeHref = computed(() => `${window.location.pathname}${router.resolve(route).href}`)

// A plain `#code-editor` link would change the route, so focus the editor directly.
function skipToEditor(): void {
  const editor = document.getElementById('code-editor')
  ;(editor ?? main.value)?.focus()
}
</script>

<template>
  <a
    class="focus-ring absolute top-[-4rem] left-2 z-10 rounded-sm bg-primary px-3 py-2 text-primary-foreground focus:top-2"
    href="#code-editor"
    @click.prevent="skipToEditor"
    >Skip to the code editor</a
  >
  <div
    class="grid h-dvh grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] max-[1099px]:block max-[1099px]:h-auto"
  >
    <div
      v-if="safe"
      class="col-span-full row-start-1 border-b border-banner-line bg-banner-bg px-4 py-2 text-banner-text"
      role="group"
      aria-label="Safe mode"
    >
      <p class="m-0 text-sm">
        Safe mode is on: your JavaScript does not run, so a frozen page can be fixed. HTML and CSS
        still work.
        <a
          class="focus-ring font-semibold text-inherit underline underline-offset-[0.2em]"
          :href="leaveSafeHref"
          >Leave safe mode</a
        >
      </p>
    </div>
    <LessonNav />
    <main
      id="main"
      ref="main"
      class="col-start-2 row-start-2 min-h-0 min-w-0 overflow-hidden max-[1099px]:overflow-visible"
      tabindex="-1"
    >
      <RouterView />
    </main>
  </div>
</template>
