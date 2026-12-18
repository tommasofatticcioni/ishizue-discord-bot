import { parseArgs } from 'node:util';
import { createConsoleLogger, deployCommands } from '@ishizue/core';
import { modules } from './modules.ts';

const logger = createConsoleLogger('Deploy');

// Guild deploy by default; --global is an explicit, separate choice.
const { values } = parseArgs({ options: { global: { type: 'boolean', default: false } } });

const token = process.env.BOT_TOKEN;
if (!token)
    throw new Error('Unset `BOT_TOKEN` inside environment variables.');

const clientId = process.env.CLIENT_ID;
if (!clientId)
    throw new Error('Unset `CLIENT_ID` inside environment variables.');

const guildId = values.global ? undefined : process.env.GUILD_ID;
if (!values.global && !guildId)
    throw new Error('Unset `GUILD_ID`: set it for a guild deploy, or pass --global.');

const count = await deployCommands({ token, clientId, modules, guildId });

logger.information('Commands deployed.', { scope: guildId ? 'guild' : 'global', guildId, count });
