# Ishizue

A modular Discord bot framework in TypeScript. Features ship as self-contained
modules; the core wires them together, routes interactions and gates premium
modules behind an access check.

This repository is the open part of the project, published from a private
monorepo on every release. The production bot, its database layer and its
premium modules stay private; the core, a public module and a runnable demo
live here.

## Structure

```
packages/core     The framework: module loading, command and component routing,
                  events, access checks, command deployment (Apache-2.0)
modules/status    An example module: /status with Components V2
apps/demo         A runnable bot that loads the public modules
```

A module is a plain object (or a factory returning one) with commands,
components and events. The core never imports a module: the app passes the
list in, so the same core runs the demo here and the production bot privately.

## Running the demo

Requirements: Node.js 24+, pnpm.

1. Create an application in the Discord Developer Portal and add its bot to a test server.
2. Copy `.env.example` to `.env` and fill in `BOT_TOKEN`, `CLIENT_ID` and `GUILD_ID`.
3. Install, deploy the commands and start:

```
pnpm install
pnpm commands:deploy
pnpm dev
```

Then run `/status` in your server.

## License

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
