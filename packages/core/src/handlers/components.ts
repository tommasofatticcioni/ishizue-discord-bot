import type { BotModule, Component } from '../types.ts';
import { parseCustomId } from '../utils/custom_id.ts';

export interface RegisteredComponent {
    component: Component;
    module: BotModule;
}

export type ComponentRegistry = ReadonlyMap<string, RegisteredComponent>;

/**
 * @throws {Error} If two modules claim the same namespace.
 */
export function createComponentRegistry(modules: readonly BotModule[]): ComponentRegistry {

    const registry = new Map<string, RegisteredComponent>();

    for (const module of modules) {
        for (const component of module.components ?? []) {

            const { namespace } = component;
            const existing = registry.get(namespace);

            if (existing)
                throw new Error(`Duplicate component namespace "${namespace}" in modules "${existing.module.name}" and "${module.name}".`);

            registry.set(namespace, { component, module });

        }
    }

    return registry;

}

/**
 * Finds the entry that owns the customId's namespace.
 * @returns undefined if no module owns it.
 */
export function findComponent(registry: ComponentRegistry, customId: string): RegisteredComponent | undefined {
    const { namespace } = parseCustomId(customId);
    return registry.get(namespace);
}