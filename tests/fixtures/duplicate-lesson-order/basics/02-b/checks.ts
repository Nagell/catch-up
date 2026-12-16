import { defineChecks } from '@/engine/contract'

export default defineChecks({
  'fix-it': [{ id: 'ok', label: 'Label ok', hint: 'Hint ok', run: async () => ({ passed: true }) }],
})
