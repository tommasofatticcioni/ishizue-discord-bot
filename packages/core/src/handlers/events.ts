import type { Client } from 'discord.js';
import type { BotModule } from '../types.ts';
import type { Logger } from '../utils/logger.ts';

/**
 * Attaches every module's event handlers to the client.
 * Several modules may listen to the same event.
 */
export function attachModuleEvents(client: Client, modules: readonly BotModule[], logger: Logger): void {

    for (const module of modules) {
        for (const event of module.events ?? []) {

            const listener = async (...args: unknown[]): Promise<void> => {
                try {
                    await (event as { execute(...args: unknown[]): unknown }).execute(...args);
                } catch (error) {
                    logger.error('Event handler failed.', { module: module.name, event: event.name, error });
                }
            };

            event.once
                ? client.once(event.name, listener)
                : client.on(event.name, listener);

        }
    }

}