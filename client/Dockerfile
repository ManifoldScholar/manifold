# Stage 1: Install dependencies and copy source
# The Node version is managed from mise.toml; `mise install` rewrites this line.
FROM node:22.23.5 AS base

WORKDIR /srv/app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

ENV BROWSERSLIST_IGNORE_OLD_DATA=beQuiet

# pnpm is provided by Corepack, which reads package.json's "packageManager".
# pnpm skips devDependencies when NODE_ENV=production; the build needs them.
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    corepack enable && pnpm install --frozen-lockfile --prod=false --store-dir=/pnpm/store

COPY ./ /srv/app

# Stage 2: Development build
FROM base AS development

LABEL service=manifold-client

EXPOSE 3010 3011 3012

ENV BROWSERSLIST_IGNORE_OLD_DATA=beQuiet

CMD ["pnpm", "run", "watch"]

# Stage 3: Production build on slim image
FROM base AS build

ENV BROWSERSLIST_IGNORE_OLD_DATA=beQuiet
ENV BUILD_IN=""

RUN pnpm build:prod

# The Node version is managed from mise.toml; `mise install` rewrites this line.
FROM node:22.23.5-slim AS production

LABEL service=manifold-client

WORKDIR /srv/app

ENV BROWSERSLIST_IGNORE_OLD_DATA=beQuiet

RUN corepack enable

COPY --from=build /srv/app /srv/app

CMD ["./node_modules/.bin/npm-run-all", "_build:browser-config", "_serve:ssr"]
