JKTLUG.id: Jakarta Linux Users Group Website
=============================================

This is the website for the [Jakarta Linux Users Group](https://jktlug.id).
Astro builds the static site, and NGINX serves it on port 8080 in k3s.

This repository was originally forked from the [Tokyo Linux Users Group](tlug.jp) website and is being migrated for Jakarta/Indonesia use.

Current design: https://design.penpot.app/?screen=viewer&file-id=42288968-6e5e-808d-8008-f70b0efa03cb&page-id=a9dfceca-5c35-8041-8008-a5e42ed328a2&section=interactions&index=0&share-id=4be159f9-a5ea-4fba-8d00-22888890a17b

## Building

Use Node.js 24 and npm to build from the repository root.

```sh
npm ci --prefix astro-preview
npm run build --prefix astro-preview
python3 astro-preview/verify.py --artifact-only
```

The build writes to `astro-preview/dist/`. See the [local NGINX instructions](astro-preview/README.md) to browse the site and test its redirects. `docker compose up --build` also builds and serves the site locally on port 80.

## Deployment

GitHub Actions builds the Astro artifact and tests it in `Dockerfile.runtime`. A push to `main` packages the verified artifact in an NGINX image, pushes it to Docker Hub, and updates the k3s Deployment. The GitLab workflow builds the same artifact for its container jobs and builds GitLab Pages with its own URL prefix.

Tekton can build and verify the same artifact with the [site build Task](tekton/README.md).

## Project Structure

- `astro-preview/` — Astro templates, bilingual Markdown, and the build and verification commands
- `nginx-legacy.map` — Inventory and redirects for public wiki URLs, language variants, categories, and templates
- `docroot/` — Source for legacy media, CSS, JavaScript, and event data served at their original URLs
- `wiki/` — Original MediaWiki sources for attribution and legacy route verification

## Documentation

- [k3s deployment](k3s/README.md)
- [Historical development log](doc/development-log.md)

[Tokyo Linux Users Group]: https://JKTLUG.jp
