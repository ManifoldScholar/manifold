export default {
  update(_id, settings) {
    return {
      endpoint: `/api/v1/settings`,
      method: "PUT",
      options: {
        body: JSON.stringify({ type: "settings", data: settings })
      }
    };
  },

  show(options = {}) {
    return {
      endpoint: `/api/v1/settings`,
      method: "GET",
      options
    };
  }
};
