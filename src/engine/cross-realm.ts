/**
 * The virtual screen reader (through html-aria) tests `element instanceof Element`
 * against the app's global `Element`. Elements inside a runner iframe belong to
 * another realm, so that test fails and every `<input>` is read as "textbox".
 * This side-effect module makes the app's DOM constructors also accept
 * same-origin iframe elements, which is what `instanceof` means here anyway.
 */
const NAMES = [
  'Node',
  'Element',
  'HTMLElement',
  'SVGElement',
  'Text',
  'HTMLInputElement',
  'HTMLTextAreaElement',
  'HTMLSelectElement',
  'HTMLOptionElement',
  'HTMLButtonElement',
  'HTMLAnchorElement',
  'HTMLImageElement',
  'HTMLLabelElement',
  'HTMLFieldSetElement',
  'HTMLTableElement',
] as const

type Constructor = abstract new (...args: never[]) => unknown

const nativeHasInstance = Function.prototype[Symbol.hasInstance]

for (const name of NAMES) {
  const ctor = (globalThis as unknown as Record<string, Constructor | undefined>)[name]
  if (!ctor || Object.hasOwn(ctor, Symbol.hasInstance)) continue
  Object.defineProperty(ctor, Symbol.hasInstance, {
    configurable: true,
    value(this: Constructor, value: unknown): boolean {
      if (nativeHasInstance.call(this, value) as boolean) return true
      // Subclasses without their own patch (MathMLElement, HTMLDivElement...) inherit this
      // function through the constructor chain and must keep the native answer.
      if (this !== ctor) return false
      const node = value as { ownerDocument?: Document | null; nodeType?: unknown } | null
      const view = node && typeof node === 'object' ? node.ownerDocument?.defaultView : undefined
      const other = (
        view as unknown as Record<string, Constructor | undefined> | null | undefined
      )?.[name]
      return !!other && other !== ctor && (nativeHasInstance.call(other, value) as boolean)
    },
  })
}
