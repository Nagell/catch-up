/**
 * A tiny FIFO async mutex. The virtual screen reader is a single module-level
 * instance, so every use of it goes through {@link screenReaderMutex}.
 */
export class Mutex {
  private tail: Promise<void> = Promise.resolve()

  /** Wait for the lock; resolves with a `release` function. Call it exactly once. */
  acquire(): Promise<() => void> {
    let release!: () => void
    const held = new Promise<void>((resolve) => {
      release = resolve
    })
    const ready = this.tail.then(() => release)
    this.tail = this.tail.then(() => held)
    return ready
  }

  /** Run `fn` while holding the lock; always releases, also when `fn` throws. */
  async runExclusive<T>(fn: () => Promise<T>): Promise<T> {
    const release = await this.acquire()
    try {
      return await fn()
    } finally {
      release()
    }
  }
}

/** The one lock shared by everything that touches the virtual screen reader. */
export const screenReaderMutex = new Mutex()
