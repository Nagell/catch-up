import './cross-realm'
import { virtual } from '@guidepup/virtual-screen-reader'
import { screenReaderMutex } from './mutex'

const END = 'end of document'
/**
 * An open modal dialog traps the reader: it wraps inside the dialog and never
 * says "end of document", so "end of dialog, ..., modal" ends the read-through too.
 */
const END_OF_MODAL = /^end of .*, modal$/
/** Safety stop for pathological documents. */
const MAX_STEPS = 500

function isEnd(phrase: string): boolean {
  return phrase === END || END_OF_MODAL.test(phrase)
}

/**
 * Read a document top to bottom with the virtual screen reader and return the
 * spoken phrases, ending with "end of document" (or "end of ..., modal" when an open modal dialog traps the reader). Runs under the shared mutex
 * and always stops the reader.
 */
export async function readThrough(doc: Document, win: Window): Promise<string[]> {
  return screenReaderMutex.runExclusive(async () => {
    try {
      await virtual.start({ container: doc.body, window: win })
      for (let i = 0; i < MAX_STEPS; i++) {
        await virtual.next()
        if (isEnd(await virtual.lastSpokenPhrase())) break
      }
      const log = await virtual.spokenPhraseLog()
      const end = log.findIndex(isEnd)
      return end === -1 ? log : log.slice(0, end + 1)
    } finally {
      await virtual.stop()
    }
  })
}
