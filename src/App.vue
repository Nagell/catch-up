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
  <a class="skip-link" href="#code-editor" @click.prevent="skipToEditor">Skip to the code editor</a>
  <header class="app-header">
    <p class="app-title">ARIA training</p>
    <div v-if="safe" class="banner" role="group" aria-label="Safe mode">
      <p>
        Safe mode is on: your JavaScript does not run, so a frozen page can be fixed. HTML and CSS
        still work.
        <a :href="leaveSafeHref">Leave safe mode</a>
      </p>
    </div>
  </header>
  <div class="layout">
    <LessonNav />
    <main id="main" ref="main" tabindex="-1">
      <RouterView />
    </main>
  </div>
</template>
