# MayScreen

Mayday teleprompter.

![MayScreen](./screenshot.png)

[screen.mayday.blue](https://screen.mayday.blue)

## Features

- PWA Support
- Setlists with full lyrics cached on every connected screen
- Font size, line height, safe margin and next-line preview, with long lines shrunk to fit
- Keeps the screen awake where the browser supports it
- WebRTC communication based on [PeerJS](https://peerjs.com/)
- Powered by [React Router](https://reactrouter.com/) in SPA mode & [shadcn/ui](https://ui.shadcn.com/) on [UI SDK](https://ui-sdk.dev/)

## Development

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm typecheck
pnpm build      # static files in build/client
```

Keep the dev server on port 3000: the song library only allows cross-origin
requests from `localhost:3000` and the production domain.

UI components in `app/components/ui` come from the shadcn CLI. Add more with
`pnpm dlx shadcn@latest add <component>`.

## Amp Orbs

`.agents/setup` uses the orb's preinstalled Node.js, ensures the pnpm version
specified in `package.json` and installs all dependencies from `pnpm-lock.yaml`. It copies `.env.example` to `.env` only if `.env` is missing;
the default development setup needs no secrets or database.

Amp can cache the prepared environment in a project snapshot once these files
reach the default branch. When setup runs again, pnpm reuses installed packages
and its package store. `.agents/resume` only checks that the tools and dependencies
are available; it never reinstalls them on wake.

Run `pnpm dev` to start development or `pnpm build` to build the site. Neither
lifecycle script starts a server automatically.

## License

MIT
