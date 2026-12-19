/**
 * dsh-keepalive browser half: one shared polling store surfaced as the
 * bundle's own configuration on the Plugins page (`plugins.bundle.config`,
 * keyed by the package name and rendered between the bundle's description
 * and its rows). No conversation-flow seats and no Settings tab: DSH renders
 * a plugin's own configuration on its Plugins page, not in Settings.
 *
 * @module dsh-keepalive/client
 */
import * as React from 'react'
import { SettingsTab } from './SettingsTab.tsx'
import { createStore } from './store-instance.ts'
import type { KeepaliveStore } from './store.ts'

export { countdownMs, createInitialUiState, formatCountdown } from './store.ts'
export { createStore } from './store-instance.ts'
export { SettingsTab } from './SettingsTab.tsx'
export type { KeepaliveStore, KeepaliveUiState } from './store.ts'
export type { SettingsTabProps } from './SettingsTab.tsx'

/** Required client services: the slot registry. */
export const inject = ['slots']

/**
 * Owner props the Plugins page renders a `plugins.bundle.config` entry with
 * (`PluginConfigViewProps` in dsh-client-ui-plugin-manager's slot contract).
 * The slot requests `view: 'page'` only, and `form` stays undefined for bundle
 * configuration because a bundle page may hold several entries; the console
 * reads and writes through its own HTTP face, so neither prop is used.
 */
export interface BundleConfigProps {
  readonly view: 'summary' | 'page'
  readonly form?: unknown
}

/** Minimal structural view of the Cordis client context we touch. */
interface ClientContext {
  effect(setup: () => (() => void) | void, label?: string): void
  inject(deps: string[], callback: (scope: { slots: SlotsPort }) => void): void
}

interface SlotsPort {
  inject(ownerKey: string, register: () => void): void
  register(options: { name: 'plugins.bundle.config'; key: string }, component: (props: BundleConfigProps) => React.ReactNode): () => void
}

/** Shared module-level store so every mount sees one state. */
let shared: KeepaliveStore | null = null

function sharedStore(): KeepaliveStore {
  if (shared === null) shared = createStore()
  return shared
}

/**
 * Client plugin body: start polling and register the console as the bundle's
 * configuration. `slots.inject` waits for the Plugins page to declare the slot
 * and rolls the registration back with it.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  const store = sharedStore()
  ctx.effect(() => {
    store.start()
    return () => store.stop()
  }, 'dsh-keepalive: poll loop')

  ctx.inject(['slots'], (scope) => {
    scope.slots.inject('plugins.bundle.config', () =>
      scope.slots.register(
        // Keyed by the bundle's package name: the page renders this entry on
        // dsh-keepalive's own detail page (row configuration uses `<pkg>#<row id>`).
        { name: 'plugins.bundle.config', key: 'dsh-keepalive' },
        function KeepaliveBundleConfig(): React.ReactNode {
          return <SettingsTabBridge store={store} />
        }
      )
    )
  })
}

/** Bridge keeps SettingsTab stable while binding the shared store. */
function SettingsTabBridge(props: { store: KeepaliveStore }): React.ReactNode {
  const [state, setState] = React.useState(props.store.getSnapshot())
  React.useEffect(() => props.store.subscribe(setState), [props.store])
  // Per-second clock tick so countdowns decrease between 5s store polls.
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  return <SettingsTab state={state} store={props.store} now={now} />
}
