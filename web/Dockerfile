FROM oven/bun:1.5.0-slim AS bun

FROM node:24-slim AS build
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile
COPY . .
# SITE_URL is baked into canonical links, robots.txt and sitemap.xml.
ENV SITE_URL=https://sontsa.plotno.by NEXT_TELEMETRY_DISABLED=1
RUN bun run build

FROM node:24-slim
WORKDIR /app
# next-rspack makes `next start` exit unless NEXT_RSPACK is set. Set it only here: the build turns it on by itself.
ENV NODE_ENV=production NEXT_RSPACK=true SITE_URL=https://sontsa.plotno.by NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app ./
USER node
EXPOSE 3000
CMD ["node_modules/.bin/next", "start", "-H", "0.0.0.0", "-p", "3000"]
