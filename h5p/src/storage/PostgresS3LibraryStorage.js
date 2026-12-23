import { Readable } from "node:stream";
import {
  H5pError,
  InstalledLibrary,
  LibraryName
} from "@lumieducation/h5p-server";
import { MongoS3LibraryStorage } from "@lumieducation/h5p-mongos3";
import { deletePrefix } from "./s3.js";

const DEPENDENCIES = [
  "preloadedDependencies",
  "editorDependencies",
  "dynamicDependencies"
];

const notFound = library =>
  new H5pError(
    "mongo-s3-library-storage:library-not-found",
    { ubername: LibraryName.toUberName(library) },
    404
  );

const installed = row =>
  InstalledLibrary.fromMetadata({
    ...row.metadata,
    ...row.additional_metadata
  });

/**
 * Content types and their code: metadata in Postgres, files in S3. As with
 * PostgresS3ContentStorage, file handling is inherited and every method that
 * would query MongoDB is overridden.
 */
export default class PostgresS3LibraryStorage extends MongoS3LibraryStorage {
  #pool;

  #s3;

  #bucket;

  constructor(s3, pool, options) {
    super(s3, undefined, options);
    this.#s3 = s3;
    this.#pool = pool;
    this.#bucket = options.s3Bucket;
  }

  async #find(library) {
    const { rows } = await this.#pool.query(
      `SELECT metadata, additional_metadata FROM h5p.libraries WHERE ubername = $1`,
      [LibraryName.toUberName(library)]
    );
    if (rows.length === 0) throw notFound(library);
    return rows[0];
  }

  async addLibrary(metadata, restricted) {
    const ubername = LibraryName.toUberName(metadata);
    const additional = { restricted };
    const { rowCount } = await this.#pool.query(
      `INSERT INTO h5p.libraries (ubername, machine_name, metadata, additional_metadata)
       VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING`,
      [
        ubername,
        metadata.machineName,
        JSON.stringify(metadata),
        JSON.stringify(additional)
      ]
    );
    if (rowCount === 0)
      throw new H5pError(
        "mongo-library-storage:install-library-already-installed",
        { ubername }
      );
    return installed({ metadata, additional_metadata: additional });
  }

  async updateLibrary(metadata) {
    const { rows } = await this.#pool.query(
      `UPDATE h5p.libraries SET metadata = $2, updated_at = now()
       WHERE ubername = $1 RETURNING metadata, additional_metadata`,
      [LibraryName.toUberName(metadata), JSON.stringify(metadata)]
    );
    if (rows.length === 0) throw notFound(metadata);
    return installed(rows[0]);
  }

  /** @returns whether anything changed */
  async updateAdditionalMetadata(library, additionalMetadata) {
    await this.#find(library);
    const { rowCount } = await this.#pool.query(
      `UPDATE h5p.libraries
       SET additional_metadata = additional_metadata || $2, updated_at = now()
       WHERE ubername = $1 AND NOT additional_metadata @> $2`,
      [LibraryName.toUberName(library), JSON.stringify(additionalMetadata)]
    );
    return rowCount === 1;
  }

  async clearFiles(library) {
    await this.#find(library);
    await deletePrefix(
      this.#s3,
      this.#bucket,
      `${LibraryName.toUberName(library)}/`
    );
  }

  async deleteLibrary(library) {
    await this.clearFiles(library);
    await this.#pool.query("DELETE FROM h5p.libraries WHERE ubername = $1", [
      LibraryName.toUberName(library)
    ]);
  }

  async isInstalled(library) {
    const { rowCount } = await this.#pool.query(
      "SELECT 1 FROM h5p.libraries WHERE ubername = $1",
      [LibraryName.toUberName(library)]
    );
    return rowCount === 1;
  }

  async getLibrary(library) {
    return installed(await this.#find(library));
  }

  async getInstalledLibraryNames(machineName) {
    const { rows } = await this.#pool.query(
      `SELECT ubername FROM h5p.libraries
       WHERE $1::text IS NULL OR machine_name = $1 ORDER BY created_at, ubername`,
      [machineName ?? null]
    );
    return rows.map(row => LibraryName.fromUberName(row.ubername));
  }

  async listAddons() {
    const { rows } = await this.#pool.query(
      "SELECT metadata FROM h5p.libraries WHERE metadata ? 'addTo'"
    );
    return rows.map(row => row.metadata);
  }

  async getDependentsCount(library) {
    const { machineName, majorVersion, minorVersion } = library;
    const { rows } = await this.#pool.query(
      `SELECT count(*)::int AS count FROM h5p.libraries WHERE metadata @> $1`,
      [
        JSON.stringify({
          preloadedDependencies: [{ machineName, majorVersion, minorVersion }]
        })
      ]
    );
    return rows[0].count;
  }

  async getAllDependentsCount() {
    const { rows } = await this.#pool.query(
      "SELECT ubername, metadata FROM h5p.libraries"
    );
    const editorDependencies = new Map(
      rows.map(({ ubername, metadata }) => [
        ubername,
        new Set(
          (metadata.editorDependencies ?? []).map(d => LibraryName.toUberName(d))
        )
      ])
    );
    const counts = {};
    for (const { ubername, metadata } of rows) {
      for (const type of DEPENDENCIES) {
        for (const dependency of metadata[type] ?? []) {
          const name = LibraryName.toUberName(dependency);
          // Editor widgets often preload the content type that they edit.
          // Counting that would make the pair impossible to delete.
          const circular =
            type === "preloadedDependencies" &&
            editorDependencies.get(name)?.has(ubername);
          if (!circular) counts[name] = (counts[name] ?? 0) + 1;
        }
      }
    }
    return counts;
  }

  // library.json is generated from the database rather than kept in S3.
  async getFileStats(library, file) {
    if (file !== "library.json") return super.getFileStats(library, file);
    const { metadata } = await this.#find(library);
    return {
      size: Buffer.byteLength(JSON.stringify(metadata)),
      birthtime: new Date()
    };
  }

  async getFileStream(library, file) {
    if (file !== "library.json") return super.getFileStream(library, file);
    const { metadata } = await this.#find(library);
    return Readable.from([Buffer.from(JSON.stringify(metadata))]);
  }
}
