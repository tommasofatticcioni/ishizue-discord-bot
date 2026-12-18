import { Client, Events, GatewayIntentBits, type ClientOptions } from 'discord.js';
import type { AccessCheck, BotModule } from './types.ts';
import { createCommandRegistry } from './handlers/commands.ts';
import { createComponentRegistry } from './handlers/components.ts';
import { attachModuleEvents } from './handlers/events.ts';
import { createReadyEvent } from './events/ready.ts';
import { createInteractionCreateEvent } from './events/interaction_create.ts';
import { createConsoleLogger, type Logger } from './utils/logger.ts';

export interface BotOptions {
    token: string;
    modules: BotModule[];
    intents?: ClientOptions['intents'];
    logger?: Logger;
    checkAccess?: AccessCheck;
    onShutdown?: () => Promise<void>;
}

const denyAll: AccessCheck = async () => false;

export async function createBot(options: BotOptions): Promise<Client> {

    const { token, modules } = options;
    const logger = options.logger ?? createConsoleLogger('Core');

    const commands = createCommandRegistry(modules);
    const components = createComponentRegistry(modules);

    const client = new Client({ intents: options.intents ?? [GatewayIntentBits.Guilds] });

    const coreModule: BotModule = {
        name: 'core',
        events: [
            createReadyEvent({ logger, moduleNames: modules.map((module) => module.name), commandCount: commands.size }),
            createInteractionCreateEvent({ commands, components, checkAccess: options.checkAccess ?? denyAll, logger }),
        ]
    };

    attachModuleEvents(client, [coreModule, ...modules], logger);
    registerErrorListeners(client, logger);
    registerShutdown(client, logger, options.onShutdown);
    

    logger.information('Application logging in.', { modules: modules.length, premium: modules.filter((module) => module.premium).map((module) => module.name), commands: commands.size, components: components.size });
    await client.login(token);

    return client;
}

function registerErrorListeners(client: Client, logger: Logger): void {

    // Handle discord side errors.
    client.on(Events.Error, (error) => logger.error('Client error.', { error }));

    // Handle generic errors inside the application.
    process.on('unhandledRejection', (error) => logger.error('Unhandled rejection.', { error }));
    process.on('uncaughtException', (error) => logger.error('Uncaught exception.', { error }));
}

function registerShutdown(client: Client, logger: Logger, onShutdown?: () => Promise<void>): void {

    let shuttingDown = false;
    const shutdown = async (signal: NodeJS.Signals): Promise<void> => {

        if (shuttingDown) return;
        shuttingDown = true;

        logger.information('Shutting down.', { signal });
        await client.destroy();

        let exitCode = 0;
        try {
            await onShutdown?.();
        } catch (error) {
            logger.error('Shutdown hook failed.', { error });
            exitCode = 1;
        }

        process.exit(exitCode);
    };

    process.once('SIGINT', () => void shutdown('SIGINT'));
    process.once('SIGTERM', () => void shutdown('SIGTERM'));
}