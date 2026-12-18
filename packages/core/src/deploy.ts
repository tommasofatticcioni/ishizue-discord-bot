import { REST, Routes } from 'discord.js';
import type { BotModule } from './types.ts';
import { createCommandRegistry } from './handlers/commands.ts';

export interface DeployOptions {
    token: string;
    clientId: string;
    modules: BotModule[];
    guildId?: string;
}

/**
 * Replaces the whole command list on Discord with the commands of the given modules.
 * Commands not in the list are deleted, so deploying an empty list clears everything.
 * @returns the number of commands Discord now has registered.
 * @throws {Error} If two modules define the same command, or Discord rejects the request.
 */
export async function deployCommands(options: DeployOptions): Promise<number> {

    const { token, clientId, modules, guildId } = options;

    const commands = createCommandRegistry(modules);
    const body = [...commands.values()].map(({ command }) => command.data.toJSON());

    const route = guildId
        ? Routes.applicationGuildCommands(clientId, guildId)
        : Routes.applicationCommands(clientId);

    const result = await new REST().setToken(token).put(route, { body });
    return Array.isArray(result) ? result.length : 0;
}