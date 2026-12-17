/**
 * Client entry contract tests: verify that dsh-keepalive/client registers its
 * settings page into the 0.3.0-rc.1 `settings.section` slot (not the removed
 * `settings.plugins.tab` slot) and cleans up its poll loop on disposal.
 */
import { describe, expect, it, vi } from 'vitest'
import { apply } from '../src/client/index.tsx'

describe('client entry', () => {
  it('registers keepalive page under settings.section with expected metadata', () => {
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
      expect(injectedSlots).toEqual(['settings.section'])
      expect(registered).toHaveLength(1)
      const entry = registered[0]!
      expect(entry.options.name).toBe('settings.section')
      expect(entry.options.id).toBe('keepalive')
      expect(entry.options.order).toBe(20)
      expect(typeof entry.options.label).toBe('function')
      expect((entry.options.label as () => string)()).toBe('提供商保活')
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
