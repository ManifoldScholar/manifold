<div align="right">
    <a href="https://travis-ci.org/ManifoldScholar/manifold"><img src="https://travis-ci.org/ManifoldScholar/manifold.svg?branch=master" /></a>
    <a href="https://houndci.com"><img src="https://img.shields.io/badge/Reviewed_by-Hound-8E64B0.svg" alt="Reviewed by Hound" /></a>
</div>
<div align="center">
    <img src="https://storage.googleapis.com/manifold-assets/readme-art.gif" width="400" /><br />
    <h1>
        Manifold Scholarship
    </h1>
</div>

<p align="center">
    Manifold is an intuitive, collaborative platform for scholarly publishing. With iterative texts, powerful annotation tools, rich media support, and robust community dialogue, Manifold transforms scholarly publications into living digital works.
</p>

<p align="center">
    Learn more at <a href="https://manifoldapp.org">manifoldapp.org</a>.<br />
    See it in action at <a href="https://manifold.umn.edu">manifold.umn.edu</a>.<br />
    Join our <a href="https://join.slack.com/t/manifold-community/shared_invite/zt-3u7lmti9w-AsT2O4XCoraN~3xvZ7PG7Q/">Slack Channel</a><br />
    Participate in <a href="https://github.com/ManifoldScholar/manifold/discussions">discussions about Manifold on GitHub</a>.
</p>

## Watch the Video

[![What is Manifold](https://i.vimeocdn.com/video/674811296-13b72ba1dc098c7ebcd7a2303e10501e798e2803190cc8daea923cfee30d3581-d?mw=960&mh=540&q=70)](https://vimeo.com/249096229)

## Overview

#### Manifold is a collaboration, funded by the Andrew W. Mellon Mellon Foundation.

The [University of Minnesota Press](https://www.upress.umn.edu) in partnership with the [GC Digital Scholarship Lab](https://gcdsl.commons.gc.cuny.edu/) at the [Graduate Center](http://www.gc.cuny.edu/Home) of the [City University of New York](http://cuny.edu) has been awarded [a $732,000 grant](https://mellon.org/grants/grants-database/grants/university-of-minnesota-at-twin-cities/11500644/) from the [Andrew W. Mellon Foundation](https://mellon.org) to launch [Manifold Scholarship](http://manifold.umn.edu). The development of Manifold is performed by [Cast Iron Coding](http://castironcoding.com), a digital development agency in Portland, Oregon.

#### Manifold is Open Source

Our ultimate goal is to build an open source tool that other university presses will use. To that end, we want to hear from our prospective users throughout the design and development process. To participate in the discussion, join us through any of the supported [Manifold Community](https://manifoldapp.org/community) routes. Adopters of Manifold are encouraged to download the source code, experiment, and submit fixes and features in the form of pull requests.

## Local Development

Manifold uses Docker Compose to run all services locally. The API (Rails), background worker,
PostgreSQL, and SeaweedFS (S3-compatible storage) all run in containers. The client application can
run in Docker as well, though most frontend developers prefer to run it locally.

### Prerequisites

* [Docker](https://docs.docker.com/get-docker/) (with Docker Compose)
* [mise](https://mise.jdx.dev/getting-started.html) (used to install pinned Ruby, Node, and pnpm versions)

### Getting Started

From the project root:

```sh
docker compose up
```

This starts all services including the client. Once running:

* **Client**: http://localhost:13100
* **API**: http://localhost:13110
* **GoodJob Dashboard**: http://localhost:13110/api/good_job

#### Note on migration to SeaweedFS

Prior to Manifold v9.2.9, the default storage strategy for development was `file`, meaning that files were written directly to the disk at `public/system`. As of 9.2.9, the default file storage strategy changed to `s3` using the `seaweedfs` Docker compose service. If you hadn't explicitly set an override and have files uploaded previously in `public/system`, Manifold will no longer be able to find those files after a container rebuild.

If possible, we recommend using SeaweedFS in dev, especially if your production environment(s) use an S3-compatible service. However if you'd prefer to continue using local filesystem storage, add the following to a `docker-compose.override.yml` file in the project root:

```yaml
services:
  web:
    environment:
      MANIFOLD_SETTINGS_STORAGE_PRIMARY: file
  worker:
    environment:
      MANIFOLD_SETTINGS_STORAGE_PRIMARY: file
```

### Creating an Admin User

Once the services are running, create an admin user:

```sh
./api/bin/run bin/rake "manifold:user:create:admin[email@example.com,First,Last]"
```

You will be prompted to enter and confirm a password.

### Running the Client Locally

Frontend developers often run the client outside of Docker for a faster feedback loop. To do
this, start the backend services without the client container:

```sh
docker compose up -d --scale client=0
```

To avoid passing `--scale client=0` every time, add the following to a `docker-compose.override.yml` file in
the project root:

```yaml
services:
  client:
    deploy:
      replicas: 0
```

Then start the backend services normally:

```sh
docker compose up -d
```

With the backend running, install dependencies and start the client:

```sh
mise trust
mise install
cd client
pnpm install
pnpm dev
```

The defaults are in `client/.env.development`. To change them, create a `client/.env.development.local`
file.

The client will be available at http://localhost:13100.

### Changing the Ruby, Node or pnpm version

The Ruby, Node and pnpm versions are pinned in `mise.toml`, the single source of truth for local
development, CI and the Docker images. To change one, edit `mise.toml` and run `mise install`.
Its postinstall hook rewrites the files that repeat these versions to match: `packageManager`
and `engines.node` in `client/package.json`, `api/.ruby-version`, the Ruby version in
`api/Gemfile` and `api/Gemfile.lock`, and the `FROM` lines in `api/Dockerfile`. Commit those files
together. The `mise_version` in `mise.toml` is the mise release that CI and the client image
install. The client image installs Node and pnpm with mise straight from `mise.toml`, so building
it needs the repository root as an extra build context named `root`; `docker compose build`
passes it for you.

### Working Inside Containers

Helper scripts are provided for running commands and opening shells inside the running
containers.

Run a one-off command:

```sh
./api/bin/run bundle exec rails c
./client/bin/run pnpm lint
```

Open an interactive shell:

```sh
./api/bin/shell
./client/bin/shell
```

### Running Specs

The `spec` container is available for running the API test suite:

```sh
docker compose exec spec bin/rspec
```

### Running Client Tests

Unit and component tests run with [Vitest](https://vitest.dev) and don't need the API:

```sh
cd client
pnpm test        # or `pnpm test:watch`
```

Keep tests beside the code they cover. `*.test.js` files run in Node, for loaders, actions, and
helpers. `*.test.jsx` files run in a simulated browser, for components and hooks. The helpers in
`client/app/test` build loader arguments and answer API requests.

Browser tests run with [Playwright](https://playwright.dev) against a production build and a fresh
API, in containers of their own. They cover only the most important tasks:

```sh
cd client
pnpm exec playwright install chromium   # once
./bin/e2e
```

To use an installed copy of Chrome instead, set `E2E_CHANNEL=chrome`.

## About Manifold

#### License

Manifold is released under the Gnu Public License, version 3. See the [LICENSE.md](LICENSE.md) file for details

#### Versioning

We use [SemVer](http://semver.org/) for versioning. For the versions available, see the [releases in this repository](https://github.com/ManifoldScholar/manifold/releases).

Prerelease beta or release-candidate versions are sometimes available, and are tagged with their prerelease type (i.e. X.Y.Z-rc.N). We strongly recommend using the latest stable (i.e. untagged) release version for production use.

#### Documentation

Visit [our website](https://manifoldscholar.github.io/manifold-docusaurus/docs) for current documentation. If you plan to self-host your own Manifold instance, be sure to check out the [installation instructions](https://manifoldscholar.github.io/manifold-docusaurus/docs/administering/installation).

#### News

Read about Manifold in the News

* [The University of Minnesota Press partners with CUNY’s GC Digital Scholarship Lab to launch MANIFOLD SCHOLARSHIP](https://www.upress.umn.edu/press/press-releases/manifold-scholarship)
* [Univ of Minnesota Press Gets Interactive with Scholarly Books](http://www.publishersweekly.com/pw/by-topic/industry-news/publisher-news/article/66371-univ-of-minnesota-press-gets-interactive-with-scholarly-books.html), Publishers Weekly
* [GC Digital Scholarship Lab Awarded Shared Grant to Launch Manifold Scholarship](http://www.gc.cuny.edu/News/GC-News/Detail?id=30695#sthash.5Q1m0NQP.dpuf)
* [U. Minnesota Press, CUNY Grad Center Develop Hybrid Publishing Platform](http://lj.libraryjournal.com/2015/05/publishing/u-minnesota-press-cuny-grad-center-develop-hybrid-publishing-platform/), Library Journal
* [Manifold Uses](https://www.insidehighered.com/news/2017/04/07/hybrid-publishing-platform-manifold-enters-public-beta-phase), Inside Higher Ed
