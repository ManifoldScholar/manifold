// Checks the files that hold the client's translatable text. Reports:
//
// - keys that appear twice in a file, or in two files, where one hides the other
// - keys that the code uses but en-US doesn't have
// - languages without a date-fns locale
//
// Then lists how much of each language is translated.

/* eslint-disable no-console */
import fs from "fs";
import path from "path";
import { parseSync, traverse } from "@babel/core";
import dateLocales from "../src/config/app/locale/dateLocales";
import {
  flattenStrings,
  getCoverage,
  MINIMUM_COVERAGE
} from "../src/config/app/locale/coverage";

const SOURCE_LANGUAGE = "en-US";
const srcRoot = path.join(__dirname, "../src");
const localeRoot = path.join(srcRoot, "config/app/locale");
const errors = [];

function findFiles(directory, extension) {
  return fs
    .readdirSync(directory, { recursive: true })
    .filter(file => file.endsWith(extension))
    .map(file => path.join(directory, file));
}

// JSON.parse silently keeps the last of two duplicate keys, so look for them in the text.
function findDuplicateKeys(text) {
  const duplicates = [];
  const stack = [];
  const tokens = [...text.matchAll(/("(?:[^"\\]|\\.)*")(\s*:)?|[{}]/g)];
  tokens.forEach(([token, string, colon]) => {
    const parent = stack[stack.length - 1];
    if (token === "{") {
      stack.push({ keys: new Set(), prefix: parent ? parent.next : "" });
    } else if (token === "}") {
      stack.pop();
    } else if (colon) {
      const key = JSON.parse(string);
      if (parent.keys.has(key)) duplicates.push(`${parent.prefix}${key}`);
      parent.keys.add(key);
      parent.next = `${parent.prefix}${key}.`;
    }
  });
  return duplicates;
}

function loadLanguage(language) {
  const files = findFiles(path.join(localeRoot, language, "json"), ".json");
  const owners = {};
  return files.reduce((result, file) => {
    const name = path.relative(localeRoot, file);
    const text = fs.readFileSync(file, "utf8");
    const strings = JSON.parse(text);
    findDuplicateKeys(text).forEach(key =>
      errors.push(`${name}: "${key}" appears more than once`)
    );
    Object.keys(strings).forEach(key => {
      if (owners[key]) {
        errors.push(`${name}: "${key}" is also in ${owners[key]}`);
      }
      owners[key] = name;
    });
    return { ...result, ...strings };
  }, {});
}

const source = loadLanguage(SOURCE_LANGUAGE);
const sourceKeys = Object.keys(flattenStrings(source));

// Matches a key, a group of keys, or a key with plural forms. A "*" stands for a part
// of the key that's only known when the code runs.
function keyExists(key) {
  if (key === "date_fns") return true;
  const pattern = key
    .split("*")
    .map(part => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join(".+");
  const regex = new RegExp(
    `^${pattern}(_(zero|one|two|few|many|other))?($|\\.)`
  );
  return sourceKeys.some(sourceKey => regex.test(sourceKey));
}

function getKeys(node) {
  if (!node) return [];
  switch (node.type) {
    case "StringLiteral":
      return [node.value];
    case "TemplateLiteral":
      return [node.quasis.map(quasi => quasi.value.cooked).join("*")];
    case "ConditionalExpression":
      return [...getKeys(node.consequent), ...getKeys(node.alternate)];
    case "LogicalExpression":
      return [...getKeys(node.left), ...getKeys(node.right)];
    case "JSXExpressionContainer":
      return getKeys(node.expression);
    default:
      return [];
  }
}

function checkUsage(file) {
  const code = fs.readFileSync(file, "utf8");
  if (!/\bt\(|i18nKey|(label|heading|body)Key:/.test(code)) return;

  const check = node =>
    getKeys(node)
      // A key that starts with a variable could be anything.
      .filter(key => !key.startsWith("*") && !keyExists(key))
      .forEach(key =>
        errors.push(
          `${path.relative(srcRoot, file)}:${
            node.loc.start.line
          }: "${key}" is not in ${SOURCE_LANGUAGE}`
        )
      );

  traverse(parseSync(code, { filename: file }), {
    CallExpression({ node }) {
      const { callee } = node;
      const name = callee.property?.name ?? callee.name;
      if (name === "t") check(node.arguments[0]);
    },
    // Keys that are translated somewhere else, e.g. `labelKey: "filters.show_all"`
    ObjectProperty({ node }) {
      if (/^(label|heading|body)Key$/.test(node.key.name)) check(node.value);
    },
    JSXAttribute({ node }) {
      if (node.name.name === "i18nKey") check(node.value);
    }
  });
}

findFiles(srcRoot, ".js").forEach(checkUsage);

Object.entries(flattenStrings(source)).forEach(([key, string]) => {
  [...string.matchAll(/\$t\(([^),]+)/g)]
    .filter(
      ([, reference]) =>
        !keyExists(reference.trim().replace(/\{\{.*?\}\}/g, "*"))
    )
    .forEach(([, reference]) =>
      errors.push(
        `${SOURCE_LANGUAGE}: "${key}" refers to missing "${reference}"`
      )
    );
});

const languages = fs
  .readdirSync(localeRoot, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && entry.name !== SOURCE_LANGUAGE)
  .map(entry => entry.name);

console.log(`Coverage (languages need ${MINIMUM_COVERAGE * 100}% to appear):`);
if (!languages.length) console.log("  no translations yet");
languages.forEach(language => {
  const coverage = getCoverage(source, loadLanguage(language));
  console.log(`  ${language} ${(coverage * 100).toFixed(1)}%`);
  if (!dateLocales[language]) {
    errors.push(`${language}: add a date-fns locale to dateLocales.js`);
  }
});

if (errors.length) {
  console.error(`\n${errors.join("\n")}\n\n${errors.length} problem(s) found.`);
  process.exit(1);
}
console.log("No problems found.");
