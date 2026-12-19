export { default as Tabs } from './Tabs.vue'
export { default as TabsContent } from './TabsContent.vue'
export { default as TabsList } from './TabsList.vue'
export { default as TabsTrigger } from './TabsTrigger.vue'

/*
 * One look for "which one is selected" in a row of siblings (critique F14, F20): an underline tab.
 * It fills its bar's height, shows the current one with a 3 px orange line, and uses the shared
 * hover, pressed and focus states. TabsTrigger (HTML/JavaScript) and the part links in the lesson
 * header (aria-current) both use it, so the two cannot drift apart.
 */
export const tabClass =
  'relative inline-flex h-full cursor-pointer items-center min-h-0 rounded-t-sm rounded-b-none border-0 border-b-3 border-transparent bg-transparent px-3 text-sm leading-[1.4] font-semibold whitespace-nowrap text-muted-foreground no-underline transition-[color,background-color,translate] duration-(--duration-fast) ease-standard focus-ring-inset hover:bg-foreground/12 hover:text-heading active:bg-foreground/22 active:translate-y-px data-[state=active]:border-orange data-[state=active]:text-heading aria-[current=true]:border-orange aria-[current=true]:text-heading'
