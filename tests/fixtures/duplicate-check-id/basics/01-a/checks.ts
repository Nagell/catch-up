import { defineChecks } from '@/engine/contract'

export default defineChecks({
  'fix-it': [
    { id: 'same', label: 'Label same', hint: 'Hint same', run: async () => ({ passed: true }) },
    { id: 'same', label: 'Label same', hint: 'Hint same', run: async () => ({ passed: true }) },
  ],
})
