import { handleActions } from "redux-actions";

// null means that the visitor hasn't chosen a language
const initialState = {
  language: null
};

const setLocale = (state, action) => {
  return { ...state, ...action.payload };
};

const setPersistentUI = (state, action) => {
  return { ...state, ...action.payload.locale };
};

const setFromUser = (state, action) => {
  const language =
    action.payload?.data?.attributes?.persistentUi?.locale?.language;
  return language ? { ...state, language } : state;
};

export default handleActions(
  {
    LOGIN_SET_CURRENT_USER: setFromUser,
    SET_PERSISTENT_UI: setPersistentUI,
    SET_LOCALE: setLocale
  },
  initialState
);
