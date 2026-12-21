const loginNotification = {
  id: "authenticationError",
  level: 2,
  heading: "errors.access_denied.header",
  body: "errors.access_denied.authentication",
  scope: "authentication"
};

const unauthorizedNotification = {
  id: "authorizationError",
  level: 2,
  heading: "errors.access_denied.header",
  body: "errors.access_denied.restricted_page"
};

export default {
  loginNotification,
  unauthorizedNotification
};
