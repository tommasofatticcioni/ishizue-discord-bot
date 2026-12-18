// Discord chat limit for customIds.
const MAX_LENGTH = 100;
const SEPARATOR = ':';

export interface ParsedCustomId {
    namespace: string;
    action: string;
    args: string[];
}

/**
 * Builds the customId with the given data.
 * @throws {Error} If a part contains the separator, or the result is too long.
 */
export function buildCustomId(namespace: string, action: string, ...args: string[]): string {

    const parts = [namespace, action, ...args];

    if (parts.some((part) => part.includes(SEPARATOR)))
        throw new Error(`customId parts cannot contain "${SEPARATOR}": ${parts.join(', ')}`);

    const customId = parts.join(SEPARATOR);

    if (customId.length > MAX_LENGTH)
        throw new Error(`customId exceeds ${MAX_LENGTH} characters: ${customId} [${customId.length}]`);

    return customId;

}

/**
 * Parse a customId and return it's data.
 * Never throws: missing parts become empty strings, so routing simply finds no match.
 */
export function parseCustomId(customId: string): ParsedCustomId {
    const [namespace = '', action = '', ...args] = customId.split(SEPARATOR);
    return { namespace, action, args };
}