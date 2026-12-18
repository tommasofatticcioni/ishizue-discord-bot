import type { AnySelectMenuInteraction, AutocompleteInteraction, ButtonInteraction, ChatInputCommandInteraction, ClientEvents, Interaction, ModalSubmitInteraction, RESTPostAPIChatInputApplicationCommandsJSONBody } from "discord.js";

/**
 * Command definition for the client.
 */
export interface Command {
    data: {
        readonly name: string;
        toJSON(): RESTPostAPIChatInputApplicationCommandsJSONBody;
    };
    execute(interaction: ChatInputCommandInteraction): Promise<void>;
    autocomplete?(interaction: AutocompleteInteraction): Promise<void>;
}

/**
 * Interaction type for the components.
 */
export type ComponentInteraction =
    | ButtonInteraction
    | AnySelectMenuInteraction
    | ModalSubmitInteraction;

/**
 * Component definition for the client.
 */
export interface Component {
    namespace: string;
    handle(interaction: ComponentInteraction): Promise<boolean>;
}

/**
 * `E` is the event name.
 * `ClientEvents[E]` gives the arguments of that event.
 */
export interface EventHandler<E extends keyof ClientEvents = keyof ClientEvents> {
    name: E;
    once?: boolean;
    execute(...args: ClientEvents[E]): Promise<void> | void;
}

// It lets a list hold handler for different events and keeps each one correctly typed.
export type AnyEventHandler = { [E in keyof ClientEvents]: EventHandler<E> }[keyof ClientEvents];

/**
 * Module definition for the client.
 */
export interface BotModule {
    name: string;
    premium?: boolean;
    commands?: Command[];
    components?: Component[];
    events?: AnyEventHandler[];
}

export interface AccessContext {
    guildId: string | null; // The null value is for DMs
    module: BotModule;
    /** Lets the check read interaction.entitlements if you use Discord's built-in subscriptions. */
    interaction: Interaction;
}

/**
 * Decides whether a premium module can be used.
 * The core calls it only for modules with `premium: true`, so free modules never pay the cost of a database lookup.
 */
export type AccessCheck = (context: AccessContext) => Promise<boolean>;