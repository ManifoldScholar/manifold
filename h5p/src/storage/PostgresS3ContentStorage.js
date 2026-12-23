import { randomUUID } from "node:crypto";
import { H5pError } from "@lumieducation/h5p-server";
import { MongoS3ContentStorage } from "@lumieducation/h5p-mongos3";
import { deletePrefix } from "./s3.js";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const isContentId = id => typeof id === "string" && UUID.test(id);

const notFound = () =>
  new H5pError("mongo-s3-content-storage:content-not-found", {}, 404);

/**
 * Activities: metadata and parameters in Postgres, media files in S3.
 *
 * Everything to do with files is inherited from Lumi's class, which only uses
 * S3 for it. Every method that would query MongoDB is overridden here, and the
 * parent gets no collection, so a missed one fails loudly.
 */
export default class PostgresS3ContentStorage extends MongoS3ContentStorage {
  #pool;

  #s3;

  #bucket;

  #newId;

  /**
   * @param {object} options
   * @param {(user) => string} [options.newId] picks the id of new content, so
   *   that Rails can reserve one before the activity exists
   */
  constructor(s3, pool, { newId = () => randomUUID(), ...options }) {
    super(s3, undefined, options);
    this.#s3 = s3;
    this.#pool = pool;
    this.#bucket = options.s3Bucket;
    this.#newId = newId;
  }

  async addContent(metadata, content, user, contentId) {
    const values = [
      JSON.stringify(metadata),
      JSON.stringify(content),
      user?.id ?? null
    ];
    if (contentId) {
      if (!isContentId(contentId)) throw notFound();
      const { rowCount } = await this.#pool.query(
        `UPDATE h5p.contents SET metadata = $1, parameters = $2, updated_at = now()
         WHERE id = $3`,
        [values[0], values[1], contentId]
      );
      if (rowCount === 0) throw notFound();
      return contentId;
    }

    const id = this.#newId(user);
    try {
      await this.#pool.query(
        `INSERT INTO h5p.contents (metadata, parameters, creator_id, id)
         VALUES ($1, $2, $3, $4)`,
        [...values, id]
      );
    } catch (error) {
      if (error.code === "23505")
        throw new H5pError("h5p-content-already-exists", {}, 409);
      throw error;
    }
    return id;
  }

  async contentExists(contentId) {
    if (!isContentId(contentId)) return false;
    const { rowCount } = await this.#pool.query(
      "SELECT 1 FROM h5p.contents WHERE id = $1",
      [contentId]
    );
    return rowCount === 1;
  }

  async deleteContent(contentId) {
    if (!(await this.contentExists(contentId))) throw notFound();
    // Files first: if S3 fails, the row survives and the delete can be retried.
    await deletePrefix(this.#s3, this.#bucket, `${contentId}/`);
    await this.#pool.query("DELETE FROM h5p.contents WHERE id = $1", [
      contentId
    ]);
  }

  async #column(column, contentId) {
    if (!isContentId(contentId)) throw notFound();
    const { rows } = await this.#pool.query(
      `SELECT ${column} AS value FROM h5p.contents WHERE id = $1`,
      [contentId]
    );
    if (rows.length === 0) throw notFound();
    return rows[0].value;
  }

  getMetadata(contentId) {
    return this.#column("metadata", contentId);
  }

  getParameters(contentId) {
    return this.#column("parameters", contentId);
  }

  async getUsage({ machineName, majorVersion, minorVersion }) {
    const uses = key =>
      JSON.stringify({ [key]: [{ machineName, majorVersion, minorVersion }] });
    const { rows } = await this.#pool.query(
      `SELECT
         count(*) FILTER (
           WHERE metadata->>'mainLibrary' = $1 AND metadata @> $2
         )::int AS "asMainLibrary",
         count(*) FILTER (
           WHERE metadata->>'mainLibrary' IS DISTINCT FROM $1
         )::int AS "asDependency"
       FROM h5p.contents
       WHERE metadata @> $2 OR metadata @> $3 OR metadata @> $4`,
      [
        machineName,
        uses("preloadedDependencies"),
        uses("dynamicDependencies"),
        uses("editorDependencies")
      ]
    );
    return rows[0];
  }

  async listContent() {
    const { rows } = await this.#pool.query(
      "SELECT id FROM h5p.contents ORDER BY created_at, id"
    );
    return rows.map(row => row.id);
  }
}
