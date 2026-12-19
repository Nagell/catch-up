<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ errors: string[] }>()

const iframe = ref<HTMLIFrameElement | null>(null)
defineExpose({ iframe })
</script>

<template>
  <section class="flex min-h-0 flex-1 flex-col" aria-labelledby="preview-heading">
    <h2 id="preview-heading" class="pane-head">Live preview</h2>
    <!-- The learner's page keeps its own white background: an inset, rounded surface inside the pane padding. -->
    <div class="flex min-h-0 flex-1 p-4 max-[1099px]:flex-none">
      <iframe
        ref="iframe"
        class="block min-h-0 w-full flex-1 [color-scheme:light] rounded-sm border border-border bg-white max-[1099px]:h-56 max-[1099px]:flex-none"
        title="Preview of your code"
      />
    </div>
    <div
      role="status"
      class="flex-none bg-removed-bg text-sm text-removed-text not-empty:px-4 not-empty:py-2"
    >
      <template v-if="errors.length">
        <h3 class="m-0 mb-1 text-sm">Errors in your JavaScript</h3>
        <ul class="m-0 ps-5">
          <li v-for="message in errors" :key="message">
            <code>{{ message }}</code>
          </li>
        </ul>
      </template>
    </div>
  </section>
</template>
