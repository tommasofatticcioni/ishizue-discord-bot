import type { BotModule } from '@ishizue/core';
import { createStatusCommand, type StatusOptions } from './commands/status.ts';

export type StatusModuleOptions = StatusOptions;

export function createStatusModule(options: StatusModuleOptions = {}): BotModule {
    return {
        name: 'status',
        commands: [createStatusCommand(options)],
    };
}