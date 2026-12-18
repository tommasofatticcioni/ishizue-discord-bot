import { Events } from 'discord.js';
import type { EventHandler } from '../types.ts';
import type { Logger } from '../utils/logger.ts';

export interface ReadyContext {
    logger: Logger;
    moduleNames: string[];
    commandCount: number;
}

export function createReadyEvent(context: ReadyContext): EventHandler<typeof Events.ClientReady> {

    const logger = context.logger.child(Events.ClientReady);
    return {
        name: Events.ClientReady,
        once: true,
        execute(client) {

            const { tag, id } = client.user;
            logger.information('The application is online.', { tag, id, guilds: client.guilds.cache.size, modules: context.moduleNames, commands: context.commandCount });

        }
    }
}