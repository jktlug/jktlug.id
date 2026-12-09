JKTLUG.id: Jakarta Linux Users Group Website
=============================================

This is the website for the [Jakarta Linux Users Group](https://jktlug.id).
Astro builds the static site, and NGINX serves it on port 8080 in k3s.

This repository was originally forked from the [Tokyo Linux Users Group](tlug.jp) website and is being migrated for Jakarta/Indonesia use.

Current design: https://design.penpot.app/?screen=viewer&file-id=42288968-6e5e-808d-8008-f70b0efa03cb&page-id=a9dfceca-5c35-8041-8008-a5e42ed328a2&section=interactions&index=0&share-id=4be159f9-a5ea-4fba-8d00-22888890a17b

## Local development

From the repository root, start the Astro development server with Docker Compose Watch.

```sh
docker compose up --build --watch jktlug-dev
```

Open [http://127.0.0.1:4321/](http://127.0.0.1:4321/). The browser refreshes as you edit event Markdown, templates, and styles. Press `Ctrl+C` to stop the development server.

## Building

Use Node.js 24 and npm to build from the repository root.

```sh
npm ci --prefix astro-preview
npm run build --prefix astro-preview
python3 astro-preview/verify.py --artifact-only
```

The build writes to `astro-preview/dist/`. See the [local NGINX instructions](astro-preview/README.md) to browse the site and test its redirects. `docker compose up --build` also builds and serves the site locally on port 80.

## Deployment

The [Tekton build task](tekton/README.md) builds the Astro artifact and verifies its legacy URLs through NGINX. The release pipeline can package the verified artifact with `Dockerfile.runtime`, publish the image to a registry, and roll it out to k3s.

## Project Structure

- `astro-preview/` — Astro templates, bilingual Markdown, and the build and verification commands
- `nginx-legacy.map` — Inventory and redirects for public wiki URLs, language variants, categories, and templates
- `docroot/` — Source for legacy media, CSS, JavaScript, and event data served at their original URLs
- `wiki/` — Original MediaWiki sources for attribution and legacy route verification

## Documentation

- [k3s deployment](k3s/README.md)
- [Current development workflow](doc/development-log.md)

[Tokyo Linux Users Group]: https://JKTLUG.jp
