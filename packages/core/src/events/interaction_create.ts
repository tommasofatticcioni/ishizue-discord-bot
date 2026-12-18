import { Events, type AutocompleteInteraction, type ChatInputCommandInteraction, type Interaction } from 'discord.js';
import type { AccessCheck, BotModule, ComponentInteraction, EventHandler } from '../types.ts';
import type { CommandRegistry } from '../handlers/commands.ts';
import { findComponent, type ComponentRegistry } from '../handlers/components.ts';
import type { Logger } from '../utils/logger.ts';
import { replyWithError } from '../utils/reply.ts';

const NO_ACCESS_MESSAGE = 'This feature requires a subscription for this server.';

export interface InteractionContext {
    commands: CommandRegistry;
    components: ComponentRegistry;
    checkAccess: AccessCheck;
    logger: Logger;
}

export function createInteractionCreateEvent(context: InteractionContext): EventHandler<typeof Events.InteractionCreate> {

    const logger = context.logger.child('InteractionCreate');

    return {
        name: Events.InteractionCreate,
        async execute(interaction) {

            if (interaction.isAutocomplete())
                return handleAutocomplete(interaction, context, logger);

            if (interaction.isChatInputCommand())
                return handleCommand(interaction, context, logger);

            if (interaction.isButton() || interaction.isAnySelectMenu() || interaction.isModalSubmit())
                return handleComponent(interaction, context, logger);

        }
    };
}

/**
 * Free modules always pass, without calling the check.
 * If the check itself fails (database down, ...), access is denied: a paid feature
 * must never become free because of an outage.
 */
async function hasAccess(module: BotModule, interaction: Interaction, checkAccess: AccessCheck, logger: Logger): Promise<boolean> {

    if (!module.premium) return true;

    try {
        return await checkAccess({ guildId: interaction.guildId, module, interaction });
    } catch (error) {
        logger.error('Access check failed, denying access.', { module: module.name, guildId: interaction.guildId, error });
        return false;
    }
}

async function handleAutocomplete(interaction: AutocompleteInteraction, context: InteractionContext, logger: Logger): Promise<void> {

    const { commandName, guildId } = interaction;
    const entry = context.commands.get(commandName);

    if (!entry?.command.autocomplete) {
        logger.warning('There is no autocomplete handler for this command.', { commandName, guildId });
        return;
    }

    try {
        if (!(await hasAccess(entry.module, interaction, context.checkAccess, logger))) {
            await interaction.respond([]);
            return;
        }

        await entry.command.autocomplete(interaction);
    } catch (error) {
        logger.warning('Autocomplete handler failed.', { commandName, guildId, error });
    }
}

async function handleCommand(interaction: ChatInputCommandInteraction, context: InteractionContext, logger: Logger): Promise<void> {

    const { commandName, guildId } = interaction;
    const entry = context.commands.get(commandName);

    if (!entry) {
        logger.warning('Unknown command.', { commandName, guildId });
        await replyWithError(interaction, logger, 'This command is not available.');
        return;
    }

    try {
        if (!(await hasAccess(entry.module, interaction, context.checkAccess, logger))) {
            await replyWithError(interaction, logger, NO_ACCESS_MESSAGE);
            return;
        }

        await entry.command.execute(interaction);
    } catch (error) {
        logger.error('Command failed.', { commandName, guildId, error });
        await replyWithError(interaction, logger);
    }
}

async function handleComponent(interaction: ComponentInteraction, context: InteractionContext, logger: Logger): Promise<void> {

    const { customId, guildId } = interaction;
    const entry = findComponent(context.components, customId);

    if (!entry) {
        logger.warning('No module owns this component.', { customId, guildId });
        await replyWithError(interaction, logger, 'This action is no longer available.');
        return;
    }

    try {
        if (!(await hasAccess(entry.module, interaction, context.checkAccess, logger))) {
            await replyWithError(interaction, logger, NO_ACCESS_MESSAGE);
            return;
        }

        const handled = await entry.component.handle(interaction);

        if (!handled) {
            logger.warning('Component not handled by its module.', { customId, guildId, module: entry.module.name });
            await replyWithError(interaction, logger, 'This action is no longer available.');
        }
    } catch (error) {
        logger.error('Component handler failed.', { customId, guildId, error });
        await replyWithError(interaction, logger);
    }
}