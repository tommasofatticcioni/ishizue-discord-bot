import type { BotModule, Command } from '../types.ts';

export interface RegisteredCommand {
    command: Command;
    module: BotModule;
}

export type CommandRegistry = ReadonlyMap<string, RegisteredCommand>;

/**
 * @throws {Error} If two commands share a name.
 */
export function createCommandRegistry(modules: readonly BotModule[]): CommandRegistry {

    const registry = new Map<string, RegisteredCommand>();

    for (const module of modules) {
        for (const command of module.commands ?? []) {

            const { name } = command.data;
            const existing = registry.get(name);

            if (existing)
                throw new Error(`Duplicate command "${name}" in modules "${existing.module.name}" and "${module.name}".`);

            registry.set(name, { command, module });

        }
    }

    return registry;

}