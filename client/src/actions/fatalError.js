import { t } from "i18next";
import { createAction } from "redux-actions";

export const types = {
  api: "API",
  authorization: "AUTHORIZATION",
  page_not_found: "PAGE_NOT_FOUND"
};

export const setFatalError = createAction("SET_FATAL_ERROR", (error, type) => {
  return { error, type };
});

export const clearFatalError = createAction("CLEAR_FATAL_ERROR");

export const trigger404 = createAction("SET_FATAL_ERROR", () => {
  return {
    error: {
      status: 404,
      headingKey: "errors.page_not_found.heading",
      body: t("errors.page_not_found.body")
    },
    type: types.page_not_found
  };
});
