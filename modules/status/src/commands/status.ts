import { ContainerBuilder, MessageFlags, SeparatorSpacingSize, SlashCommandBuilder, type Client } from 'discord.js';
import type { Command } from '@ishizue/core';

export interface StatusOptions {
    /** Database roundtrip in ms. Omitted when the app has no database. */
    pingDatabase?: () => Promise<number>;
}

interface StatusMetrics {
    roundtrip: number;
    database: string | null;
}

const ACCENT_COLOR = 0x591EE3;

export function createStatusCommand(options: StatusOptions): Command {
    return {
        data: new SlashCommandBuilder()
            .setName('status')
            .setDescription('Get a detailed application status.'),

        async execute(interaction) {

            const response = await interaction.reply({
                components: [new ContainerBuilder().addTextDisplayComponents((text) => text.setContent('Collecting the statistics...'))],
                flags: MessageFlags.IsComponentsV2,
                withResponse: true,
            });

            const sentAt = response.resource?.message?.createdTimestamp ?? Date.now();
            const roundtrip = sentAt - interaction.createdTimestamp;
            const database = await measureDatabase(options.pingDatabase);

            // No flags needed: the message keeps IsComponentsV2 from the first reply.
            await interaction.editReply({ components: [buildStatusContainer(interaction.client, { roundtrip, database })] });
        },
    };
}

/** A failing database is reported in the panel instead of failing the whole command. */
async function measureDatabase(ping?: () => Promise<number>): Promise<string | null> {
    if (!ping) return null;
    try {
        return `${await ping()}ms`;
    } catch {
        return 'Unreachable';
    }
}

function buildStatusContainer(client: Client<true>, metrics: StatusMetrics): ContainerBuilder {

    const latency = [
        `**Roundtrip:** ${metrics.roundtrip}ms`,
        `**Gateway:** ${client.ws.ping}ms`,
        ...(metrics.database === null ? [] : [`**Database:** ${metrics.database}`]),
    ];

    const onlineSince = Math.floor(client.readyTimestamp / 1000);

    const system = [
        `**Online since:** <t:${onlineSince}:R>`,
        `**Servers:** ${client.guilds.cache.size}`,
    ];

    return new ContainerBuilder()
        .setAccentColor(ACCENT_COLOR)
        .addTextDisplayComponents((text) => text.setContent('# System status'))
        .addTextDisplayComponents((text) => text.setContent('Status of the application; Soon also modules and packages status.'))
        .addSeparatorComponents((separator) => separator.setSpacing(SeparatorSpacingSize.Small))
        .addTextDisplayComponents((text) => text.setContent(latency.join('\n')))
        .addSeparatorComponents((separator) => separator.setSpacing(SeparatorSpacingSize.Small))
        .addTextDisplayComponents((text) => text.setContent(system.join('\n')))
        .addTextDisplayComponents((text) => text.setContent(`-# Made by tommu | [tommasofatticcioni](https://github.com/tommasofatticcioni)`));
}