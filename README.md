# Learning diagrams gallery

A small static gallery for self contained learning diagrams. Cloudflare Pages can build it directly from this repository; no framework or runtime service is required.

## Add a diagram

1. Create a lowercase, URL friendly directory under `diagrams/` (for example `diagrams/example-topic/`).
2. Put the diagram entry page at `index.html`. Keep any supporting images, stylesheets, scripts, and fonts inside the same directory and use relative URLs.
3. Add a `meta.json` in the directory:

   ```json
   {
     "title": "Diagram title",
     "description": "A concise description of what the reader will learn.",
     "createdAt": "2026-12-30",
     "tags": ["topic", "fundamentals"]
   }
   ```

   Use a real creation date in `YYYY-MM-DD` format. Do not infer missing facts; ask the requester when title, description, date, or tags cannot be established from the supplied material.
4. Run `npm run build` and inspect the diagram in the gallery. The build checks required metadata and entry files and creates the deployable `dist/` directory.
5. Commit and push to `main`. The repository's Cloudflare Pages Git integration should deploy the build. Check the deployment in Cloudflare Pages and report its result and URL.

`.agents/skills/register-learning-diagram/SKILL.md` contains the full agent workflow for preparing and publishing a diagram.

## Build and preview

Requires Node.js 18 or later. There are no package dependencies.

```sh
npm run build
npm run preview
```

The preview server serves `dist/` at `http://localhost:4173`.

## Cloudflare Pages

Connect the GitHub repository to Cloudflare Pages and configure:

- Production branch: `main`
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`

Pages redeploys when a commit reaches `main`. No Cloudflare account identifiers or credentials are stored in this repository.

## Project layout

```text
diagrams/<slug>/index.html   Diagram and its local assets
diagrams/<slug>/meta.json    Shared listing metadata
scripts/build.mjs            Validates diagrams and creates dist/
```
