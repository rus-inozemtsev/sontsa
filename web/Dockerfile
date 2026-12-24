FROM oven/bun:1.5.0-slim AS bun

FROM node:24-slim AS build
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile
COPY . .
# PUBLIC_URL is baked into canonical links, robots.txt and sitemap.xml.
ARG PUBLIC_URL
ENV PUBLIC_URL=$PUBLIC_URL NEXT_TELEMETRY_DISABLED=1
# Each image gets its own ID, which Next.js adds to the addresses of scripts and styles. `next start` reads it from the same file.
RUN echo "NEXT_DEPLOYMENT_ID=$(date +%s)" > .env.production && bun run build

FROM node:24-slim
WORKDIR /app
# next-rspack makes `next start` exit unless NEXT_RSPACK is set. Set it only here: the build turns it on by itself.
ENV NODE_ENV=production NEXT_RSPACK=true NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app ./
USER node
EXPOSE 3000
CMD ["node_modules/.bin/next", "start", "-H", "0.0.0.0", "-p", "3000"]
