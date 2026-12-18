# MayScreen

Mayday teleprompter.

![MayScreen](./screenshot.png)

[screen.mayday.blue](https://screen.mayday.blue)

## Features

- PWA Support
- WebRTC communication based on [PeerJS](https://peerjs.com/)
- Powered by [Astro](https://astro.build/) & [SolidJS](https://www.solidjs.com/)

## Amp Orbs

`.agents/setup` uses the orb's preinstalled Node.js, ensures the pnpm version
specified in `package.json`, installs all dependencies from `pnpm-lock.yaml`, and
generates Astro types. It copies `.env.example` to `.env` only if `.env` is missing;
the default development setup needs no secrets or database.

Amp can cache the prepared environment in a project snapshot once these files
reach the default branch. When setup runs again, pnpm reuses installed packages
and its package store. `.agents/resume` only checks that the tools and dependencies
are available; it never reinstalls them on wake.

Run `pnpm dev` to start development or `pnpm build` to build the site. Neither
lifecycle script starts a server automatically.

## License

MIT
