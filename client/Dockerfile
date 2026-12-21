# syntax=docker/dockerfile:1

# Stage 1: Get the mise release pinned in the repository's mise.toml
FROM debian:bookworm-slim AS mise

ARG TARGETARCH

RUN --mount=type=bind,from=root,source=mise.toml,target=/tmp/mise/mise.toml <<EOF
    set -ex
    apt-get update -qq
    apt-get install -y -qq --no-install-recommends ca-certificates curl
    version="$(sed -nE 's/^mise_version = "([^"]+)"$/\1/p' /tmp/mise/mise.toml)"
    test -n "$version"
    case "$TARGETARCH" in
        amd64) arch=x64 ;;
        arm64) arch=arm64 ;;
        *) echo "Unsupported architecture: $TARGETARCH" >&2; exit 1 ;;
    esac
    tarball="mise-v${version}-linux-${arch}.tar.gz"
    release="https://github.com/jdx/mise/releases/download/v${version}"
    cd /tmp
    curl -fsSLO "$release/$tarball"
    curl -fsSLO "$release/SHASUMS256.txt"
    grep "  ./${tarball}\$" SHASUMS256.txt | sha256sum --check -
    tar -xzf "$tarball" mise/bin/mise
    install -m 0755 mise/bin/mise /usr/local/bin/mise
EOF

# Stage 2: Set up Debian with node and pnpm versions defined in mise.toml.
FROM debian:bookworm-slim AS node

ENV DEBIAN_FRONTEND=noninteractive \
    LANG=C.UTF-8

# Node 26 links against libatomic, which the slim image doesn't include.
RUN apt-get update -qq \
    && apt-get install -y -qq --no-install-recommends ca-certificates libatomic1 \
    && rm -rf /var/lib/apt/lists/*

COPY --from=mise /usr/local/bin/mise /usr/local/bin/mise

ENV MISE_DATA_DIR=/usr/local/share/mise \
    PATH="/usr/local/share/mise/shims:$PATH"

# mise's download cache goes in a cache mount, so it stays out of the image.
RUN --mount=type=bind,from=root,source=mise.toml,target=/tmp/mise/mise.toml \
    --mount=type=cache,id=mise,target=/root/.cache/mise <<EOF
    set -ex
    node_version="$(mise config get --file /tmp/mise/mise.toml vars.node_version)"
    pnpm_version="$(mise config get --file /tmp/mise/mise.toml vars.pnpm_version)"
    mise use --path /etc/mise/config.toml "node@${node_version}" "pnpm@${pnpm_version}"
EOF

# Stage 3: Install dependencies and copy source
FROM node AS base

WORKDIR /srv/app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

ENV BROWSERSLIST_IGNORE_OLD_DATA=beQuiet

# pnpm skips devDependencies when NODE_ENV=production; the build needs them.
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --prod=false --store-dir=/pnpm/store

COPY ./ /srv/app

# Stage 4: Development server
FROM base AS development

LABEL service=manifold-client

EXPOSE 13100

CMD ["pnpm", "dev"]

# Stage 5: Production build
FROM base AS build

RUN pnpm build

# Stage 6: Install Node on its own, at a fixed path, for the production image.
FROM node AS node-runtime

RUN cp -a "$(mise where node)" /opt/node

# Stage 7: Production server. The build is the same for every deployment; the
# server reads its configuration from the environment.
FROM debian:bookworm-slim AS production

LABEL service=manifold-client

ENV LANG=C.UTF-8 \
    PATH="/opt/node/bin:$PATH"

# Node 26 links against libatomic, which the slim image doesn't include.
RUN apt-get update -qq \
    && apt-get install -y -qq --no-install-recommends ca-certificates libatomic1 \
    && rm -rf /var/lib/apt/lists/*

COPY --from=node-runtime /opt/node /opt/node

WORKDIR /srv/app

ENV NODE_ENV=production

COPY --from=build /srv/app /srv/app

# Run node directly so that it receives signals from Docker.
CMD ["node", "--enable-source-maps", "--max-old-space-size=512", "server.js"]
