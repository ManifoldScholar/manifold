# Manifold H5P service

An optional service for creating, editing and showing [H5P](https://h5p.org) activities. It is built on
[Lumi's H5P library](https://github.com/Lumieducation/H5P-Nodejs-library). Rails stays in charge of users, permissions and
publication; this service only handles H5P.

| What | Where |
|---|---|
| Activities, installed content types, cache | Postgres, in this service's own `h5p` schema |
| Media, content type code, unsaved uploads | S3: `content/`, `libraries/` and `tmp/` in one private bucket |

**Run it on its own domain or subdomain, never on Manifold's origin.** H5P content types are JavaScript that runs for every
reader. Run one service per Manifold instance, because content types are shared by everything in it.

## Running it

    docker compose --profile h5p up

Settings are described in `docker/h5p/h5p.env`. The service creates its own tables when it starts. For Rails, set `H5P_URL` and
`H5P_TOKEN_SECRET` (see `docker/api/api.env`). Without them, Manifold doesn't offer H5P at all.

A new install has no content types. Activities can't be created until an administrator adds some, in either of these ways:

- Upload an `.h5p` file that contains them, in the H5P editor on any H5P resource. Other editors can upload files too, but
  only if the content types in them are already installed: content types are code that runs for every reader.
- Send the file to the service:

      TOKEN=$(docker compose exec web bin/rails manifold:h5p:admin_token)
      curl -F h5p=@file.h5p -H "Authorization: Bearer $TOKEN" http://localhost:13130/libraries

Without Docker: `pnpm install && pnpm run setup && pnpm start`. `mise install` gets the right Node and pnpm.

Tests need Postgres and S3, and **erase the `h5p` schema and the `h5p-test` bucket** that they use. Set `TEST_DATABASE_URL`,
`S3_ENDPOINT` and the S3 credentials, then run `pnpm test`.
`client/bin/e2e` tests the service together with Manifold, in a browser.

## How Rails uses it

An activity belongs to a resource whose kind is `interactive` and sub-kind is `h5p`, and **has the same id as that resource**. API
clients can't choose a resource's id, so nobody can claim another resource's activity. See `api/app/services/h5p_service.rb`.

**Issue tokens.** HS256 JWTs signed with `H5P_TOKEN_SECRET`, with `aud: "manifold-h5p"` and these claims:

| Claim | Value |
|---|---|
| `sub` | User id |
| `name` | Display name |
| `scope` | `edit` or `view` for one activity; `admin` to manage content types |
| `cid` | Activity UUID, for `edit` and `view` |
| `libraries` | `true` in an `edit` token lets its uploads install content types. Only for administrators |
| `exp` | Long enough for an editing session: a save after it expires is refused |

The first save with an `edit` token creates the activity under that id.

**Answer the view check.** `GET H5P_VIEW_CHECK_URL`, with `:id` replaced, must return 200 only if anyone may see the activity.
Any other answer, or none, hides it. Answers are cached for 15 seconds.

**Delete activities.** `DELETE /activities/:id` with an `edit` or `admin` token. A background job does this after a resource is
deleted.

## Frames

- `/edit/:id?t=TOKEN` can only be framed by `H5P_MANIFOLD_ORIGIN`. Send it `{ type: "h5p:save" }` to save.
- `/embed/:id` can be framed anywhere. Add `?t=TOKEN` with a `view` token to preview a draft.

Both send messages to the page around them, each with the `activity` id. Check `event.origin` before trusting one.

| `type` | Also contains | Sent |
|---|---|---|
| `h5p:ready` | | Player started, or the editor has a content type open |
| `h5p:resize` | `height` in pixels | Content changed height |
| `h5p:changed` | | Someone changed something in the editor |
| `h5p:saved` | `title`, `library` | After a save |
| `h5p:error` | `message` | A save failed |

The page around a frame may start listening after the first `h5p:resize`. Send the frame `{ type: "h5p:measure" }` to get another.

## Production notes

- Expire objects under `tmp/` after a day or two with a bucket lifecycle rule limited to that prefix. Don't use Lumi's
  `setBucketLifecycleConfiguration`: its rule covers the whole bucket and would delete every activity's files.
- Back up Postgres and the bucket together. Neither is enough alone.
- Lumi's packages are at 11.0.15. Before 11.0.20 they let anyone download a private activity from `/h5p/download/:id`, so
  `src/app.js` checks permission first. Keep that check, and its test, when upgrading.
- `src/storage` extends Lumi's MongoDB storage classes and replaces their database methods, so the `@lumieducation` packages are
  pinned. When upgrading, check those classes for new methods, and update the commits in `scripts/fetch-h5p-assets.sh`.

## Not supported yet

Saved progress and scores, translations of the editor, and storage other than S3.
