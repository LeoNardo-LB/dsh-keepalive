/**
 * Client entry contract tests: verify that dsh-keepalive/client registers its
 * console as the bundle's own configuration on the Plugins page (the
 * `plugins.bundle.config` slot keyed by package name, per DSH's standard
 * configuration pages; no `settings.section`, so Settings no longer lists it)
 * and cleans up its poll loop on disposal.
 */
import { describe, expect, it, vi } from 'vitest'
import { apply } from '../src/client/index.tsx'

describe('client entry', () => {
  it('registers the console under plugins.bundle.config keyed by the package name', () => {
    const effects: Array<() => void> = []
    const injectedSlots: string[] = []
    const registered: Array<{ options: Record<string, unknown>; component: unknown }> = []

    const fakeScope = {
      slots: {
        inject(slotName: string, factory: () => unknown) {
          injectedSlots.push(slotName)
          return factory()
        },
        register(options: Record<string, unknown>, component: unknown) {
          registered.push({ options, component })
          return () => {}
        }
      }
    }

    const fakeCtx = {
      effect(fn: () => () => void) {
        effects.push(fn())
      },
      inject(deps: string[], callback: (scope: typeof fakeScope) => void) {
        expect(deps).toEqual(['slots'])
        callback(fakeScope)
      }
    }

    // Provide minimal window.fetch so sharedStore() can construct cleanly in Node.
    const originalWindow = globalThis.window
    Object.defineProperty(globalThis, 'window', {
      value: {
        fetch: vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({}) })
      },
      configurable: true
    })

    try {
      apply(fakeCtx as never)
      expect(injectedSlots).toEqual(['plugins.bundle.config'])
      expect(registered).toHaveLength(1)
      const entry = registered[0]!
      expect(entry.options.name).toBe('plugins.bundle.config')
      expect(entry.options.key).toBe('dsh-keepalive')
      expect(entry.options).not.toHaveProperty('id')
      expect(entry.options).not.toHaveProperty('label')
      expect(typeof entry.component).toBe('function')
    } finally {
      for (const dispose of effects) dispose()
      if (originalWindow === undefined) {
        Reflect.deleteProperty(globalThis, 'window')
      } else {
        Object.defineProperty(globalThis, 'window', { value: originalWindow, configurable: true })
      }
    }
  })
})
