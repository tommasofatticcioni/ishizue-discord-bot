/**
 * Logger metadata.
 */
export type LogMetadata = Record<string, unknown>;

/**
 * Logger scope interface.
 */
export interface Logger {
    error(message: string, metadata?: LogMetadata): void;
    warning(message: string, metadata?: LogMetadata): void;
    information(message: string, metadata?: LogMetadata): void;
    debug(message: string, metadata?: LogMetadata): void;
    child(scope: string): Logger;
}

type Level = 'error' | 'warning' | 'information' | 'debug';

const WRITERS: Record<Level, (...data: unknown[]) => void> = {
    error: (...data) => console.error(...data),
    warning: (...data) => console.warn(...data),
    information: (...data) => console.info(...data),
    debug: (...data) => console.debug(...data),
};

function formatPrefix(level: Level, scope?: string): string {
    const time = new Date().toISOString();
    const tag = scope ? ` [${scope}]` : '';
    return `${time} ${level.toUpperCase()}${tag}`;
}

/**
 * Return a new type of logger with its own scope if present.
 * @param scope The scope of the logger, eg. 'InteractionCreate', '...'
 */
export function createConsoleLogger(scope?: string): Logger {

    const write = (level: Level) => (message: string, metadata?: LogMetadata): void => {
        const prefix = formatPrefix(level, scope);
        metadata 
            ? WRITERS[level](prefix, message, metadata)
            : WRITERS[level](prefix, message);
    };

    return {
        error: write('error'),
        warning: write('warning'),
        information: write('information'),
        debug: write('debug'),
        child: (childScope) => createConsoleLogger(scope ? `${scope} | ${childScope}` : childScope),
    };

}