# Sontsa API

The API that stores the pictures shared from the Sontsa app. It is built with [Elysia](https://elysiajs.com) and runs on Bun.

## Development

Install the dependencies and start the development server:

```bash
bun install
bun run dev
```

The description of the API opens at http://localhost:3000/openapi.

## Code Checks

The linter, the formatter and the type checker are built into [Bun](https://bun.sh/blog/bun-v1.5), so there is nothing else to install. They need Bun 1.5 or later: run `bun upgrade` to update it.

| Command           | Action                                                      |
| ----------------- | ----------------------------------------------------------- |
| `bun lint`        | Finds problems in the code                                  |
| `bun lint --fix`  | Finds problems and applies the safe fixes                   |
| `bun fmt`         | Formats all files                                           |
| `bun fmt --check` | Lists files that are not formatted and does not change them |
| `bun check`       | Checks the types                                            |

Run all checks:

```bash
bun lint && bun fmt --check && bun check
```

[Husky](https://typicode.github.io/husky/) runs the same checks before each commit and stops the commit if one of them fails. `bun install` turns the hook on, and the checks themselves are in `.husky/pre-commit`.

The rules and the ignored files are set in `bunfig.toml`.

## Environment Variables

| Variable               | Purpose                               |
| ---------------------- | ------------------------------------- |
| `DATABASE_URL`         | Address of the Postgres database      |
| `S3_ENDPOINT`          | Address of the S3 storage             |
| `S3_BUCKET`            | Bucket that stores the uploaded files |
| `S3_REGION`            | Region of the S3 storage              |
| `S3_ACCESS_KEY_ID`     | Access key of the S3 storage          |
| `S3_SECRET_ACCESS_KEY` | Secret key of the S3 storage          |

## Database

The tables are described with [Drizzle](https://orm.drizzle.team), one table per file in `src/db/schema/`. `drizzle.config.ts` finds these files by a pattern, so a new table needs only a new file.

After a change in the tables, create a migration and commit it:

```bash
bunx drizzle-kit generate
```

The server applies new migrations when it starts.

## Files

- `POST /files` uploads a PNG picture from the `file` field of a form and returns its `id`
- `GET /files/<id>` returns the picture, `GET /files/<id>?download=true` returns it as an attachment named after the upload time in UTC
- `GET /files/<id>?download=true&timeZone=Europe/Minsk` uses the given time zone in the name

The full description of the API is at `/openapi`.

## License

The code is available under the [Apache License 2.0](LICENSE). You may read, change and distribute it if you keep the license and the [NOTICE](NOTICE) file with the link to the original source.
