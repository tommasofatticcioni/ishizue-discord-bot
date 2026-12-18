import { MessageFlags, type RepliableInteraction } from 'discord.js';
import type { Logger } from './logger.ts';

const DEFAULT_ERROR_MESSAGE = 'Something went wrong. Please contact an administrator.';

/**
 * Sends an ephemeral error message, whatever state the interaction is in.
 */
export async function replyWithError(interaction: RepliableInteraction, logger: Logger, content: string = DEFAULT_ERROR_MESSAGE): Promise<void> {

    try {

        if (!interaction.deferred && !interaction.replied) {
            await interaction.reply({ content, flags: MessageFlags.Ephemeral });
            return;
        }

        if (interaction.deferred && !interaction.replied && interaction.isCommand()) {
            await interaction.editReply({ content });
            return;
        }

        await interaction.followUp({ content, flags: MessageFlags.Ephemeral });
    } catch (error) {
        logger.error('I could not send the error reply.', { error });
    }
}