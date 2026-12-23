# Sontsa Website

The site of the Sontsa app with its documentation and the pages of shared pictures. It is built with [Next.js](https://nextjs.org).

## Development

```bash
bun install
bun dev
```

Open http://localhost:3000 to see the site. The main page is `components/Landing.tsx`, its texts are in `content/`.

## Languages

The main language is English, its pages have no prefix. Belarusian pages start with `/be` and Russian pages start with `/ru`. Old addresses that start with `/en` redirect to the pages without the prefix.

## Documentation

The documentation is built with [Fumadocs](https://www.fumadocs.dev) and opens at `/docs`, `/be/docs` and `/ru/docs`.

Its pages are MDX files in `content/docs/`. The language is a part of the file name: `page.mdx` is English, `page.be.mdx` is Belarusian and `page.ru.mdx` is Russian. The texts of the interface are in `lib/i18n.ts`.

## Legal Pages

The Terms of Use and the Privacy Policy are MDX files in `content/legal/` and open at `/legal/terms` and `/legal/privacy`. The languages work in the same way as in the documentation. Update these pages and their dates when the products start to handle data in another way.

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

## Site Address

Set the `SITE_URL` environment variable to the public address of the site when you build it. The canonical link, the Open Graph image, `robots.txt` and `sitemap.xml` use this address.

## Shared Pictures

`/view/<id>`, `/be/view/<id>` and `/ru/view/<id>` show a picture that is uploaded from the desktop app. The pictures come from the API. Set the `API_URL` environment variable to use another API, for example a local one.

## License

The code is available under the [Apache License 2.0](LICENSE). You may read, change and distribute it if you keep the license and the [NOTICE](NOTICE) file with the link to the original source.
