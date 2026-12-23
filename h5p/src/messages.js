import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The library's own messages. They use i18next's format, of which this supports
// what the English ones need: namespaces, {{placeholders}} and plurals.
const FOLDER = path.resolve(
  path.dirname(fileURLToPath(import.meta.resolve("@lumieducation/h5p-server"))),
  "../assets/translations"
);
const messages = Object.fromEntries(
  readdirSync(FOLDER).flatMap(namespace => {
    const file = path.join(FOLDER, namespace, "en.json");
    try {
      return [[namespace, JSON.parse(readFileSync(file, "utf8"))]];
    } catch (error) {
      if (error.code === "ENOENT") return [];
      throw error;
    }
  })
);

/** Turns an error id from the library, like "ns:some-error", into English. */
export function translate(id, replacements = {}) {
  const [key, namespace = "server"] = String(id).split(":").reverse();
  const plural = replacements.count === 1 ? "one" : "other";
  const message =
    messages[namespace]?.[key] ?? messages[namespace]?.[`${key}_${plural}`];
  if (typeof message !== "string") return id;
  return message.replace(/{{\s*(\w+)\s*}}/g, (placeholder, name) =>
    name in replacements ? String(replacements[name]) : placeholder
  );
}
