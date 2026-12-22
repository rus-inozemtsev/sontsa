# Sontsa API

The API that stores the pictures shared from the Sontsa app. It is built with [Elysia](https://elysiajs.com) and runs on Bun.

## Development
Install the dependencies and start the development server:

```bash
bun install
bun run dev
```

The description of the API opens at http://localhost:3000/openapi.

## Environment Variables

| Variable               | Purpose                              |
| ---------------------- | ------------------------------------ |
| `DATABASE_URL`         | Address of the Postgres database     |
| `S3_ENDPOINT`          | Address of the S3 storage            |
| `S3_BUCKET`            | Bucket that stores the uploaded files |
| `S3_REGION`            | Region of the S3 storage             |
| `S3_ACCESS_KEY_ID`     | Access key of the S3 storage         |
| `S3_SECRET_ACCESS_KEY` | Secret key of the S3 storage         |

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
