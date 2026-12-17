# Electron desktop build

This Electron app packages the Next.js frontend only. It starts the frontend locally on `127.0.0.1:4317`; API calls continue to use the configured hosted backend in `config/axios.ts`.

## Run in desktop development mode

From this directory, install dependencies and launch the Electron window:

```sh
npm install
npm run desktop:dev
```

The development launch starts `next dev` automatically.

## Build the Windows installer

On a Windows build machine, run:

```sh
npm install
npm run desktop:build
```

The script builds Next.js in standalone mode, copies its static/public assets into the standalone output, and creates a Windows x64 NSIS installer under `release/`. The installer creates a desktop shortcut and can be copied to another compatible Windows x64 computer.

The target computer does not need Node.js installed. It does need network access to the configured hosted API and its database services. If changing the backend host, update the API base URL in `config/axios.ts` and rebuild the installer.
