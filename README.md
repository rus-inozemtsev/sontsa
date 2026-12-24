# Sontsa

Website of the [Sontsa app](https://github.com/rus-inozemtsev/sontsa-desktop) that takes screenshots, marks them up and shares them, available at <https://sontsa.plotno.by>. It has the landing page, the editor for the browser, the pages of shared pictures and the API that stores them.

## Services

| Service      | Folder | Purpose                                                                                                           | Knows only                                                          |
| ------------ | ------ | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `sontsa-web` | `web`  | Next.js pages: the landing page, the editor, the legal documents, the pictures. Forwards `/api/*` to the API      | `SONTSA_API_URL`, `PUBLIC_URL`                                      |
| `sontsa-api` | `api`  | Elysia. Stores the pictures, applies migrations and creates the bucket on startup, deletes the expired pictures   | `DATABASE_URL`, `S3_*`, `AUTH_API_URL`, `AUTH_ISSUER`, `PUBLIC_URL` |
| `sontsa-pg`  | none   | Postgres with the type, the size, the upload time and the expiration of each picture. Only the API connects to it | nothing                                                             |
| `sontsa-s3`  | none   | RustFS with the pictures. Only the API connects to it                                                             | nothing                                                             |

Only `sontsa-web` has a public domain. The services share no files, so each of them can move to another server: run it there and change the address in the variable. The variables are described in `.env.example`.

`PUBLIC_URL` is used during the build: it gets into canonical links, `robots.txt` and `sitemap.xml`. Build the website again after a change of the address.

## Pages

| Language   | Home  | Shared picture  | Legal documents                        |
| ---------- | ----- | --------------- | -------------------------------------- |
| English    | `/`   | `/view/<id>`    | `/legal/privacy`, `/legal/terms`       |
| Belarusian | `/be` | `/be/view/<id>` | `/be/legal/privacy`, `/be/legal/terms` |
| Russian    | `/ru` | `/ru/view/<id>` | `/ru/legal/privacy`, `/ru/legal/terms` |

- `/en` redirects to the address without a prefix.
- The main page is `web/components/Landing.tsx`, its texts are in `web/content/`.
- The documentation is on [plotno.by](https://plotno.by/docs/sontsa). The old addresses in `/docs` redirect there.
- The pictures of the features are cross-stitch patterns in `web/lib/illustrations.ts`.
- The legal documents are built with [Fumadocs](https://www.fumadocs.dev) from the MDX files in `web/content/legal/`. The language is a part of the file name: `page.mdx` is English, `page.be.mdx` is Belarusian and `page.ru.mdx` is Russian. Update them and their dates when the products start to handle data in another way.

## Editor

The browser has two interfaces over the same canvas, storage and links:

| Address   | For                                  | Code                                                                             |
| --------- | ------------------------------------ | -------------------------------------------------------------------------------- |
| `/app`    | Computers and tablets                | `web/editor/Editor.tsx`, `web/editor/web/WebApp.tsx`                             |
| `/mobile` | iPhone and Android phones            | `web/editor/mobile/`                                                             |
| Both      | The canvas, the pictures, the output | `web/editor/useEditor.ts`, `web/editor/EditorCanvas.tsx`, `web/editor/output.ts` |

- A phone that opens `/app` gets `/mobile`: the server redirects it in `web/next.config.ts`, and the page does it itself without a connection with `web/lib/phone.ts`. A computer can open both.
- In a window that is too narrow `/app` covers the editor with a message and keeps it running.

The code of the editor is in `web/editor/`, and the [Mac app](https://github.com/rus-inozemtsev/sontsa-desktop) contains the same code: `bun run build:desktop` in `web` writes its static export to `web/desktop`.

| Function         | In the app                             | In the browser                                                                             |
| ---------------- | -------------------------------------- | ------------------------------------------------------------------------------------------ |
| New pictures     | Global shortcuts, files, the extension | A paste, a drop, **Open** or `Cmd+O` / `Ctrl+O`; on a phone **Paste** or **Open an image** |
| Recent pictures  | Folders on the computer                | IndexedDB of the browser, database `sontsa`                                                |
| Copy and save    | System clipboard, the save dialog      | Clipboard API, a download                                                                  |
| Share            | A link, Telegram, WhatsApp, Claude     | A link, Telegram and WhatsApp through their pages                                          |
| New canvas       | `Cmd+N` / `Ctrl+N`                     | `N`, in a text `Ctrl+Option+N` / `Ctrl+Alt+N`                                              |
| Updates          | `plotno-updater`                       | A service worker: a message offers to start the new version                                |
| Chat and account | Yes                                    | No                                                                                         |

- The editor needs no sign-in and works without a connection after the first visit. `web/pwa/sw.js` keeps the page of each interface, its scripts, styles and fonts, but no pictures.
- Chrome and Edge install it as an app, also on Windows: `web/app/manifest.ts` describes it.

## API

All paths start with `/api`. Its full description is at `/api/openapi`.

| Request                        | Action                                                                                                 |
| ------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `POST /files`                  | Uploads a PNG picture of up to 50 MB from the `file` field of a form, returns its `id` and `expiresAt` |
| `GET /files/:id`               | Returns the picture                                                                                    |
| `GET /files/:id?download=true` | Returns it as an attachment named after the upload time in UTC                                         |
| `…&timeZone=Europe/Minsk`      | Uses the given time zone in the name                                                                   |

A sign-in is optional and changes only the lifetime of a picture:

- without a sign-in the picture is deleted after 90 days: `expiresAt` contains this time
- with a session cookie of the website or an access token in the `Authorization` header the picture has no time limit: `expiresAt` is `null`
- the API does not save who uploaded the picture

Limits of the uploads:

| Limit                                          | Status |
| ---------------------------------------------- | ------ |
| 200 pictures and 200 MB a day from one address | `429`  |
| 5 GB for all stored pictures                   | `507`  |

The address comes from `CF-Connecting-IP`, an IPv6 address is replaced with its `/64` network. The counters exist only in memory.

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

The tests of the API need an empty Postgres database:

```bash
cd api
DATABASE_URL=postgres://user:password@localhost:5432/test bun run test
```

## Deployment

Compose `sontsa` in Dokploy, project plotno.by, branch `main`. A push to `main` starts a deployment through the GitHub webhook.

## License

[PolyForm Strict License 1.0.0](LICENSE) with [additional permissions](ADDITIONAL-PERMISSIONS.md).
