import { reactive } from 'vue'
import { useAppContext } from '@/keys'
import type { PaneLayout } from '@/progress'

/** Sizes before the learner has chosen any, in percent of the pane's container. */
export const DEFAULT_LAYOUT: PaneLayout = {
  theory: 20,
  preview: 29,
  checks: 48,
  stage: 38,
  tree: 20,
  treeOpen: true,
}

/**
 * The learner's pane sizes: the saved ones, else the defaults. Every change is
 * kept in the progress record, so the sizes come back on the next visit.
 */
export function usePaneSizes() {
  const { progress } = useAppContext()
  const layout = reactive<PaneLayout>({ ...DEFAULT_LAYOUT, ...progress.getLayout() })

  function set<K extends keyof PaneLayout>(key: K, value: PaneLayout[K]): void {
    layout[key] = value
    progress.setLayout({ [key]: value })
  }

  return { layout, set }
}
