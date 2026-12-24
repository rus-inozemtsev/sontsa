# Sontsa

Website of the [Sontsa app](https://github.com/rus-inozemtsev/sontsa-desktop) that takes screenshots, marks them up and shares them, available at <https://sontsa.plotno.by>. It has the documentation, the pages of shared pictures and the API that stores them.

## Services

| Service      | Folder | Purpose                                                                                        | Knows only                     |
| ------------ | ------ | ---------------------------------------------------------------------------------------------- | ------------------------------ |
| `sontsa-web` | `web`  | Next.js pages: the landing page, the documentation, the pictures. Forwards `/api/*` to the API | `SONTSA_API_URL`, `PUBLIC_URL` |
| `sontsa-api` | `api`  | Elysia. Stores the pictures, applies migrations and creates the bucket on startup              | `DATABASE_URL`, `S3_*`         |
| `sontsa-pg`  | none   | Postgres with the type and the upload time of each picture. Only the API connects to it        | nothing                        |
| `sontsa-s3`  | none   | RustFS with the pictures. Only the API connects to it                                          | nothing                        |

Only `sontsa-web` has a public domain. The services share no files, so each of them can move to another server: run it there and change the address in the variable. The variables are described in `.env.example`.

`PUBLIC_URL` is used during the build: it gets into canonical links, `robots.txt` and `sitemap.xml`. Build the website again after a change of the address.

## Pages

| Language   | Home  | Documentation | Shared picture  | Legal documents                        |
| ---------- | ----- | ------------- | --------------- | -------------------------------------- |
| English    | `/`   | `/docs/chat`  | `/view/<id>`    | `/legal/privacy`, `/legal/terms`       |
| Belarusian | `/be` | `/be/docs/chat`| `/be/view/<id>` | `/be/legal/privacy`, `/be/legal/terms` |
| Russian    | `/ru` | `/ru/docs/chat`| `/ru/view/<id>` | `/ru/legal/privacy`, `/ru/legal/terms` |

- `/en` redirects to the address without a prefix.
- The main page is `web/components/Landing.tsx`, its texts are in `web/content/`.
- The documentation is built with [Fumadocs](https://www.fumadocs.dev) from the MDX files in `web/content/docs/`. The language is a part of the file name: `page.mdx` is English, `page.be.mdx` is Belarusian and `page.ru.mdx` is Russian. The texts of its interface are in `web/lib/i18n.ts`.
- The legal documents are in `web/content/legal/` and use the same file names. Update them and their dates when the products start to handle data in another way.

## API

All paths start with `/api`. The API needs no sign-in, and its full description is at `/api/openapi`.

| Request                        | Action                                                                                 |
| ------------------------------ | -------------------------------------------------------------------------------------- |
| `POST /files`                  | Uploads a PNG picture of up to 50 MB from the `file` field of a form, returns its `id` |
| `GET /files/:id`               | Returns the picture                                                                    |
| `GET /files/:id?download=true` | Returns it as an attachment named after the upload time in UTC                         |
| `…&timeZone=Europe/Minsk`      | Uses the given time zone in the name                                                   |

The tables are described with [Drizzle](https://orm.drizzle.team), one table per file in `api/src/db/schema/`. After a change in the tables, create a migration in `api` and commit it:

```bash
bunx drizzle-kit generate
```

## Run locally

1. Copy `.env.example` to `.env`.
2. Start the services and open <http://localhost:3350>:

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up --build
```

## Checks

Install the pre-commit hook once. It runs the linter, the formatter and the type checker of Bun in `api` and in `web`:

```bash
bun install
```

Run the same checks by hand:

```bash
bun run check
```

## Deployment

Compose `sontsa` in Dokploy, project plotno.by, branch `main`. A push to `main` starts a deployment through the GitHub webhook.

## License

The code is available under the [Apache License 2.0](LICENSE). You may read, change and distribute it if you keep the license and the [NOTICE](NOTICE) file with the link to the original source.
