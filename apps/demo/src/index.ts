import { createBot, type AccessCheck } from '@ishizue/core';
import { modules } from './modules.ts';

const token = process.env.BOT_TOKEN;
if (!token)
    throw new Error('Unset `BOT_TOKEN` inside environment variables.');

/**
 * The demo has no subscriptions: every module is open.
 * The core denies premium modules by default; this opts out explicitly.
 */
const allowAll: AccessCheck = async () => true;

await createBot({ token, modules, checkAccess: allowAll });
