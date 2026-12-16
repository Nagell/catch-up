import { defineChecks } from '@/engine/contract'
import { check, hasRole, noAxeViolations } from '@/engine/check-builders'

export default defineChecks({
  'give-the-page-structure': [
    check(
      {
        id: 'banner-and-main',
        label: 'The page has a banner and a main landmark',
        hint: 'HTML has elements for the top of the page and for its main content.',
      },
      hasRole('banner'),
      hasRole('main'),
    ),
    check(
      {
        id: 'contentinfo',
        label: 'The page has a footer landmark (contentinfo)',
        hint: 'There is an element for the information at the bottom of the page.',
      },
      hasRole('contentinfo'),
    ),
    check(
      {
        id: 'named-navigations',
        label: 'Two navigation landmarks named "Main" and "Footer"',
        hint: 'Two landmarks of the same kind need different names. Which attribute gives a name?',
      },
      hasRole('navigation', { name: 'Main' }),
      hasRole('navigation', { name: 'Footer' }),
    ),
    check(
      {
        id: 'heading-outline',
        label: '"Installation" is a level 1 heading and "Requirements" a level 2 heading',
        hint: 'One h1 for the page topic, then h2 for a section below it.',
      },
      hasRole('heading', { name: 'Installation', states: { level: 1 } }),
      hasRole('heading', { name: 'Requirements', states: { level: 2 } }),
    ),
    check(
      {
        id: 'no-axe-violations',
        label: 'The audit, including page-level rules, finds no problems',
        hint: 'Is all content inside a landmark, and is there exactly one main?',
      },
      noAxeViolations({ pageRules: true }),
    ),
  ],
})
