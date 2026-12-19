import { describe, expect, it } from "vitest";
import { formatTOCData, formatTreeData, keyboardMove } from "./treeHelpers";

const entry = (uid, children) => ({
  uid,
  id: `section-${uid}`,
  label: uid.toUpperCase(),
  anchor: null,
  children
});
// a, b > (c, d)
const toc = [entry("a"), entry("b", [entry("c"), entry("d")])];

const outline = tree => {
  const list = ids =>
    ids.map(id => {
      const { children } = tree.items[id];
      return children.length ? { [id]: list(children) } : id;
    });
  return list(tree.items.root.children);
};

describe("table of contents tree", () => {
  it("converts to a tree and back without losing anything", () => {
    const tree = formatTreeData(toc);
    expect(outline(tree)).toEqual(["a", { b: ["c", "d"] }]);
    expect(formatTOCData(tree)).toEqual(toc);
  });

  it.each([
    ["d", "up", ["a", { b: ["d", "c"] }]],
    ["a", "down", [{ b: ["c", "d"] }, "a"]],
    ["b", "indent", [{ a: [{ b: ["c", "d"] }] }]],
    ["c", "outdent", ["a", { b: ["d"] }, "c"]]
  ])("moves %s %s", (id, action, expected) => {
    const { tree } = keyboardMove(formatTreeData(toc), id, action);
    expect(outline(tree)).toEqual(expected);
  });

  it.each([
    ["a", "up"],
    ["b", "down"],
    ["a", "indent"],
    ["a", "outdent"]
  ])("can't move %s %s", (id, action) => {
    expect(keyboardMove(formatTreeData(toc), id, action)).toBeNull();
  });
});
