import path from "node:path";
import * as H5P from "@lumieducation/h5p-server";
import { S3TemporaryFileStorage } from "@lumieducation/h5p-mongos3";
import svgSanitizer from "@lumieducation/h5p-svg-sanitizer";
import { prefixedS3 } from "./storage/s3.js";
import PostgresS3ContentStorage from "./storage/PostgresS3ContentStorage.js";
import PostgresS3LibraryStorage from "./storage/PostgresS3LibraryStorage.js";
import {
  PostgresKeyValueStorage,
  PostgresLockProvider
} from "./storage/postgres.js";

// The package is CommonJS, so its default export is one level down.
const SvgSanitizer = svgSanitizer.default;

const ROOT = path.resolve(import.meta.dirname, "..");
export const CORE_PATH = path.join(ROOT, "assets/core");
export const EDITOR_PATH = path.join(ROOT, "assets/editor");
export const CLIENT_PATH = path.join(ROOT, "public");

/**
 * Lumi's library has no setting that stops it from calling the H5P Hub:
 * `fetchingDisabled` is only a flag it sends *to* the Hub. So when the Hub is
 * off, replace the methods that make the requests.
 */
function disconnectHub(editor) {
  Object.assign(editor.contentTypeCache, {
    get: async () => [],
    isOutdated: async () => false,
    updateIfNecessary: async () => false,
    forceUpdate: async () => undefined
  });
  // The editor throws if any of these lists is missing.
  editor.contentHub.getMetadata = async () => ({
    disciplines: [],
    languages: [],
    levels: [],
    licenses: []
  });
}

export async function createH5P({ config, pool, permissionSystem }) {
  const keyValues = new PostgresKeyValueStorage(pool);
  const h5pConfig = new H5P.H5PConfig(keyValues, {
    baseUrl: "/h5p",
    sendUsageStatistics: false,
    contentUserStateSaveInterval: false,
    setFinishedEnabled: false,
    // Libraries are hundreds of small files, which take longer over S3.
    installLibraryLockTimeout: 60_000,
    installLibraryLockMaxOccupationTime: 60_000
  });

  const s3Options = { s3Bucket: config.bucket };
  const libraryStorage = new PostgresS3LibraryStorage(
    prefixedS3(config.s3, "libraries/"),
    pool,
    s3Options
  );
  const contentStorage = new PostgresS3ContentStorage(
    prefixedS3(config.s3, "content/"),
    pool,
    { ...s3Options, newId: user => user.newContentId }
  );
  const temporaryStorage = new S3TemporaryFileStorage(
    prefixedS3(config.s3, "tmp/"),
    s3Options
  );
  const lockProvider = new PostgresLockProvider(config.databaseUrl);

  const urlGenerator = new H5P.UrlGenerator(h5pConfig, {
    queryParamGenerator: user =>
      user.token
        ? { name: "t", value: user.token }
        : { name: "", value: "" },
    protectAjax: true,
    protectContentUserData: true,
    protectSetFinished: true
  });

  const editor = new H5P.H5PEditor(
    keyValues,
    h5pConfig,
    libraryStorage,
    contentStorage,
    temporaryStorage,
    undefined,
    urlGenerator,
    { permissionSystem, lockProvider, fileSanitizers: [new SvgSanitizer()] }
  );
  const player = new H5P.H5PPlayer(
    libraryStorage,
    contentStorage,
    h5pConfig,
    undefined,
    urlGenerator,
    undefined,
    { permissionSystem, lockProvider }
  );
  // Off unless asked for: it registers this site with an outside service.
  if (!config.hubEnabled) disconnectHub(editor);
  editor.setRenderer(model => model);
  player.setRenderer(model => model);
  return { editor, player, contentStorage, libraryStorage, lockProvider };
}
