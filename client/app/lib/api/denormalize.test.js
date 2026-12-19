import { describe, expect, it } from "vitest";
import denormalize from "./denormalize";

describe("denormalize", () => {
  const text = {
    id: "t",
    type: "texts",
    attributes: { title: "Text" },
    relationships: { project: { data: { id: "p", type: "projects" } } }
  };
  const project = {
    id: "p",
    type: "projects",
    attributes: { title: "Project" },
    relationships: {
      texts: { data: [{ id: "t", type: "texts" }] },
      journal: { data: null }
    }
  };

  it("replaces references with the included records", () => {
    const { data } = denormalize({ data: project, included: [text] });
    expect(data.relationships.texts[0].attributes.title).toBe("Text");
    expect(data.relationships.journal).toBeNull();
  });

  it("stops at circular references", () => {
    const { data } = denormalize({ data: project, included: [text, project] });
    const parent = data.relationships.texts[0].relationships.project;
    expect(parent.id).toBe("p");
    expect(() => JSON.stringify(data)).not.toThrow();
  });

  it("keeps references to records that weren't included", () => {
    const { data } = denormalize({ data: [project] });
    expect(data[0].relationships.texts).toEqual([{ id: "t", type: "texts" }]);
  });

  it("keeps meta and links", () => {
    const meta = { pagination: { totalPages: 2 } };
    const result = denormalize({ data: [], meta, links: { next: "/2" } });
    expect(result).toEqual({ data: [], meta, links: { next: "/2" } });
  });
});
