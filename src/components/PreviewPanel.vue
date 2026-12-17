<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ errors: string[] }>()

const iframe = ref<HTMLIFrameElement | null>(null)
defineExpose({ iframe })
</script>

<template>
  <section class="preview" aria-labelledby="preview-heading">
    <h2 id="preview-heading" class="pane-head">Live preview</h2>
    <iframe ref="iframe" class="preview-frame" title="Preview of your code" />
    <div role="status" class="errors">
      <template v-if="errors.length">
        <h3>Errors in your JavaScript</h3>
        <ul>
          <li v-for="message in errors" :key="message">
            <code>{{ message }}</code>
          </li>
        </ul>
      </template>
    </div>
  </section>
</template>
