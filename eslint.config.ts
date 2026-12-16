import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import vueA11y from 'eslint-plugin-vuejs-accessibility'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import prettier from 'eslint-config-prettier'
import globals from 'globals'
import oxlint from 'eslint-plugin-oxlint'

export default defineConfigWithVueTs(
  { ignores: ['dist/**', 'node_modules/**', 'openspec/**', '.vitest/**'] },
  js.configs.recommended,
  pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  ...vueA11y.configs['flat/recommended'],
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    // Node-only modules must not reach the browser bundle.
    files: ['src/components/**', 'src/views/**', 'src/engine/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '(^|/)content/(parse|vite-plugin)$',
              message: 'Node-only module: the app only sees the parsed result.',
            },
          ],
        },
      ],
    },
  },
  // After the other configs, before prettier: switches off rules oxlint already covers.
  ...(await oxlint.buildFromConfigFile('./.oxlintrc.json')),
  prettier,
)
