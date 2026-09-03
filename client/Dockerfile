# Stage 1: Install dependencies and copy source
FROM node:22.17.1 AS base

WORKDIR /srv/app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

ENV BROWSERSLIST_IGNORE_OLD_DATA=beQuiet

# pnpm skips devDependencies when NODE_ENV=production; the build needs them.
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --prod=false --store-dir=/pnpm/store

COPY ./ /srv/app

# Stage 4: Development build
FROM base AS development

LABEL service=manifold-client

EXPOSE 3010 3011 3012

ENV BROWSERSLIST_IGNORE_OLD_DATA=beQuiet

CMD ["pnpm", "run", "watch"]

# Stage 5: Production build
FROM base AS build

ENV BROWSERSLIST_IGNORE_OLD_DATA=beQuiet
ENV BUILD_IN=""

RUN pnpm build:prod

FROM node:22.17.1-slim AS production

LABEL service=manifold-client

ENV LANG=C.UTF-8 \
    PATH="/opt/node/bin:$PATH"

RUN apt-get update -qq \
    && apt-get install -y -qq --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY --from=node-runtime /opt/node /opt/node

WORKDIR /srv/app

ENV BROWSERSLIST_IGNORE_OLD_DATA=beQuiet

COPY --from=build /srv/app /srv/app

CMD ["./node_modules/.bin/npm-run-all", "_build:browser-config", "_serve:ssr"]
