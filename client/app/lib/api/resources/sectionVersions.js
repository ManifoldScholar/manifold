const base = sectionId =>
  `/api/v1/text_sections/${sectionId}/relationships/versions`;

export default {
  index(sectionId) {
    return { endpoint: base(sectionId), method: "GET", options: {} };
  },

  // `unsavedBody` is text in the editor that restoring will replace. The API
  // keeps it as a version of its own.
  restore(sectionId, versionId, unsavedBody) {
    return {
      endpoint: `${base(sectionId)}/${versionId}/restore`,
      method: "POST",
      options: {
        body: JSON.stringify({ data: { attributes: { unsavedBody } } })
      }
    };
  }
};
