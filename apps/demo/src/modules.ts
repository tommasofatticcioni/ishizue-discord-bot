import type { BotModule } from '@ishizue/core';
import { createStatusModule } from '@ishizue/module-status';

/**
 * Public modules only.
 * No pingDatabase: the demo has no database, so /status leaves out the Database line.
 */
export const modules: BotModule[] = [
    createStatusModule(),
];
