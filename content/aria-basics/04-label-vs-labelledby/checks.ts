import { defineChecks } from '@/engine/contract'
import { check, hasRole, noAxeViolations } from '@/engine/check-builders'

export default defineChecks({
  'fix-the-names': [
    check(
      {
        id: 'shipping-region-named',
        label: 'The shipping card is a region named "Shipping address"',
        hint: 'A name on a plain div is ignored. Use an element that can be a landmark, and point to the visible heading.',
      },
      hasRole('region', { name: 'Shipping address' }),
    ),
    check(
      {
        id: 'delete-12-named',
        label: 'The first Delete button tells you which invoice it deletes',
        hint: 'The invoice title is already on the page. Can the button take its name from there as well as from its own text?',
      },
      hasRole('button', { name: /^(?=.*Delete)(?=.*Invoice 12)/ }),
    ),
    check(
      {
        id: 'delete-13-named',
        label: 'The second Delete button names invoice 13',
        hint: 'Same idea as the first button, with the other invoice.',
      },
      hasRole('button', { name: /^(?=.*Delete)(?=.*Invoice 13)/ }),
    ),
    check(
      {
        id: 'search-name-matches-text',
        label: 'The Search button is announced as "Search"',
        hint: 'Compare what the button shows with the name the screen reader gets. Which attribute overrides the text?',
      },
      hasRole('button', { name: 'Search' }),
    ),
    check(
      {
        id: 'no-axe-violations',
        label: 'The automated audit finds no problems',
        hint: 'Fix the checks above first, then run the audit again.',
      },
      noAxeViolations(),
    ),
  ],
})
