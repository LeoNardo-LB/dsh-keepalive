/**
 * dsh-keepalive browser half: one shared polling store surfaced as the
 * bundle's own configuration on the Plugins page (`plugins.bundle.config`,
 * keyed by the package name and rendered between the bundle's description
 * and its rows). No conversation-flow seats and no Settings tab: DSH renders
 * a plugin's own configuration on its Plugins page, not in Settings.
 *
 * @module dsh-keepalive/client
 */
import * as React from 'react';
export { countdownMs, createInitialUiState, formatCountdown } from './store.ts';
export { createStore } from './store-instance.ts';
export { SettingsTab } from './SettingsTab.tsx';
export type { KeepaliveStore, KeepaliveUiState } from './store.ts';
export type { SettingsTabProps } from './SettingsTab.tsx';
/** Required client services: the slot registry. */
export declare const inject: string[];
/**
 * Owner props the Plugins page renders a `plugins.bundle.config` entry with
 * (`PluginConfigViewProps` in dsh-client-ui-plugin-manager's slot contract).
 * The slot requests `view: 'page'` only, and `form` stays undefined for bundle
 * configuration because a bundle page may hold several entries; the console
 * reads and writes through its own HTTP face, so neither prop is used.
 */
export interface BundleConfigProps {
    readonly view: 'summary' | 'page';
    readonly form?: unknown;
}
/** Minimal structural view of the Cordis client context we touch. */
interface ClientContext {
    effect(setup: () => (() => void) | void, label?: string): void;
    inject(deps: string[], callback: (scope: {
        slots: SlotsPort;
    }) => void): void;
}
interface SlotsPort {
    inject(ownerKey: string, register: () => void): void;
    register(options: {
        name: 'plugins.bundle.config';
        key: string;
    }, component: (props: BundleConfigProps) => React.ReactNode): () => void;
}
/**
 * Client plugin body: start polling and register the console as the bundle's
 * configuration. `slots.inject` waits for the Plugins page to declare the slot
 * and rolls the registration back with it.
 * @param ctx - client root context.
 */
export declare function apply(ctx: ClientContext): void;
//# sourceMappingURL=index.d.ts.map