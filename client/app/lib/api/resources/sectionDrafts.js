const endpoint = sectionId =>
  `/api/v1/text_sections/${sectionId}/relationships/draft`;

// The current user's own unsaved text for a section
export default {
  show(sectionId) {
    return { endpoint: endpoint(sectionId), method: "GET", options: {} };
  },

  update(sectionId, attributes) {
    return {
      endpoint: endpoint(sectionId),
      method: "PUT",
      options: { body: JSON.stringify({ data: { attributes } }) }
    };
  },

  destroy(sectionId) {
    return { endpoint: endpoint(sectionId), method: "DELETE", options: {} };
  }
};
