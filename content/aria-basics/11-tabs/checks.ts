import { defineChecks } from '@/engine/contract'
import type { Assertion } from '@/engine/contract'
import { afterKeys, check, focusIs, hasRole, noAxeViolations, spoken } from '@/engine/check-builders'

/** Every tab points with aria-controls at an element that has role tabpanel. */
const tabsControlPanels: Assertion = (ctx) => {
  const tabs = ctx.tree.filter((n) => n.role === 'tab')
  if (tabs.length === 0) return { passed: false, message: 'There are no tabs yet.' }
  for (const tab of tabs) {
    const id = tab.element.getAttribute('aria-controls')
    const panel = id ? tab.element.ownerDocument.getElementById(id) : null
    if (panel?.getAttribute('role') !== 'tabpanel') {
      return { passed: false, message: `The tab "${tab.name}" has no aria-controls pointing at a tabpanel.` }
    }
  }
  return { passed: true }
}

const tabs = (selected: string, panel: string) => [
  hasRole('tab', { name: selected, states: { selected: true } }),
  hasRole('tabpanel', { name: panel }),
]

export default defineChecks({
  'part-1-fix-the-markup': [
    check(
      {
        id: 'tablist-named',
        label: 'The tabs sit in a tab list named "Sections"',
        hint: 'Put role="tablist" and aria-label="Sections" on the element around the buttons.',
      },
      hasRole('tablist', { name: 'Sections' }),
    ),
    check(
      {
        id: 'three-tabs',
        label: 'There are three tabs: One, Two, Three',
        hint: 'Add role="tab" to each button.',
      },
      hasRole('tab', { name: 'One' }),
      hasRole('tab', { name: 'Two' }),
      hasRole('tab', { name: 'Three' }),
    ),
    check(
      {
        id: 'selected-states',
        label: 'Tab One is selected, Two and Three are not',
        hint: 'Set aria-selected="true" on the first tab and aria-selected="false" on the others.',
      },
      hasRole('tab', { name: 'One', states: { selected: true } }),
      hasRole('tab', { name: 'Two', states: { selected: false } }),
      hasRole('tab', { name: 'Three', states: { selected: false } }),
    ),
    check(
      {
        id: 'panel-named-by-tab',
        label: 'The visible panel is a tabpanel named by its tab ("One")',
        hint: 'Add role="tabpanel" and aria-labelledby="tab-one" (the id of its tab) to the panel.',
      },
      hasRole('tabpanel', { name: 'One' }),
    ),
    check(
      {
        id: 'controls',
        label: 'Each tab controls its panel',
        hint: 'Add aria-controls with the id of the panel to every tab, and make sure the panel has role="tabpanel".',
      },
      tabsControlPanels,
    ),
    check(
      {
        id: 'audit',
        label: 'The automated audit finds no violations',
        hint: 'Read the rule names in the failure message: tabs need a tablist parent, and a tablist needs tabs.',
      },
      noAxeViolations(),
    ),
    check(
      {
        id: 'arrow-keys-update-states',
        label: 'ArrowRight moves focus to tab Two, selects it and shows its panel',
        hint: 'The JavaScript already does this once the roles and aria-selected exist. Check that tab Two is a tab named "Two".',
      },
      afterKeys(
        { focus: { role: 'tab', name: 'One' }, keys: ['ArrowRight'] },
        focusIs('tab', { name: 'Two' }),
        ...tabs('Two', 'Two'),
        hasRole('tab', { name: 'One', states: { selected: false } }),
      ),
    ),
    check(
      {
        id: 'spoken',
        label: 'A screen reader announces the tab list and the selected tab',
        hint: 'It should say "tablist, Sections" and "tab, One, selected".',
      },
      spoken('tablist, Sections'),
      spoken('tab, One, selected'),
    ),
  ],

  'part-2-add-keyboard-support': [
    check(
      {
        id: 'arrow-right',
        label: 'ArrowRight moves focus to the next tab and selects it',
        hint: 'On keydown, find the next tab, call select() for it and focus it. Use event.key === "ArrowRight".',
      },
      afterKeys(
        { focus: { role: 'tab', name: 'One' }, keys: ['ArrowRight'] },
        focusIs('tab', { name: 'Two' }),
        ...tabs('Two', 'Two'),
        hasRole('tab', { name: 'One', states: { selected: false } }),
      ),
    ),
    check(
      {
        id: 'arrow-left',
        label: 'ArrowLeft moves focus to the previous tab and selects it',
        hint: 'Mirror ArrowRight: the previous index is i - 1.',
      },
      afterKeys(
        { focus: { role: 'tab', name: 'Two' }, keys: ['ArrowLeft'] },
        focusIs('tab', { name: 'One' }),
        ...tabs('One', 'One'),
      ),
    ),
    check(
      {
        id: 'wrap-forward',
        label: 'ArrowRight on the last tab wraps to the first',
        hint: 'When the index is the last one, the next index is 0.',
      },
      afterKeys(
        { focus: { role: 'tab', name: 'Three' }, keys: ['ArrowRight'] },
        focusIs('tab', { name: 'One' }),
        ...tabs('One', 'One'),
      ),
    ),
    check(
      {
        id: 'wrap-backward',
        label: 'ArrowLeft on the first tab wraps to the last',
        hint: 'When the index is 0, the previous index is the last one.',
      },
      afterKeys(
        { focus: { role: 'tab', name: 'One' }, keys: ['ArrowLeft'] },
        focusIs('tab', { name: 'Three' }),
        ...tabs('Three', 'Three'),
      ),
    ),
    check(
      {
        id: 'home-end',
        label: 'Home selects the first tab, End the last',
        hint: 'Handle event.key === "Home" (index 0) and "End" (last index).',
      },
      afterKeys(
        { focus: { role: 'tab', name: 'Two' }, keys: ['End'] },
        focusIs('tab', { name: 'Three' }),
        ...tabs('Three', 'Three'),
      ),
      afterKeys(
        { focus: { role: 'tab', name: 'Three' }, keys: ['Home'] },
        focusIs('tab', { name: 'One' }),
        ...tabs('One', 'One'),
      ),
    ),
    check(
      {
        id: 'roving-tabindex',
        label: 'After selecting a tab, Tab moves from it to its panel (only the selected tab is in the Tab order)',
        hint: 'Set tabIndex = 0 on the selected tab and -1 on the others every time the selection changes.',
      },
      afterKeys(
        { focus: { role: 'tab', name: 'One' }, keys: ['ArrowRight', 'Tab'] },
        focusIs('tabpanel', { name: 'Two' }),
      ),
      afterKeys(
        { focus: { role: 'tab', name: 'One' }, keys: ['ArrowRight'] },
        (ctx) => {
          const open = ctx.tree.filter((n) => n.role === 'tab' && (n.element as HTMLElement).tabIndex === 0)
          const names = open.map((n) => n.name).join(', ') || 'none'
          return open.length === 1 && open[0]?.name === 'Two'
            ? { passed: true }
            : { passed: false, message: `Only the selected tab (Two) should have tabindex 0. Tabs in the Tab order: ${names}.` }
        },
      ),
    ),
    check(
      {
        id: 'no-errors-audit',
        label: 'The widget still passes the automated audit after keyboard use',
        hint: 'Keep aria-selected as the strings "true" and "false".',
      },
      afterKeys({ focus: { role: 'tab', name: 'One' }, keys: ['ArrowRight', 'End', 'Home'] }, noAxeViolations()),
    ),
  ],
})
