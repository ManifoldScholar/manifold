import { describe, expect, it } from "vitest";
import { loaderArgs, thrownBy } from "app/test/loaderArgs";
import mockApi from "app/test/mockApi";
import { loader } from "./_layout";

describe("reader layout loader", () => {
  const params = { textId: "moby" };
  const text = {
    id: "1",
    type: "texts",
    attributes: { startTextSectionId: "start" }
  };

  it.each(["/read/moby", "/read/moby/"])(
    "opens %s at the text's first section",
    async path => {
      mockApi({ "GET /api/v1/texts/moby": { data: text } });
      const thrown = await thrownBy(() => loader(loaderArgs(path, { params })));
      expect(thrown.location).toBe("/read/moby/section/start");
    }
  );

  it("returns the text for any other section", async () => {
    mockApi({ "GET /api/v1/texts/moby": { data: text } });
    const args = loaderArgs("/read/moby/section/2", { params });
    expect(await loader(args)).toMatchObject({ id: "1" });
  });
});
