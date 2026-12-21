import { requests, meAPI } from "api";
import { entityStoreActions } from "actions";

const { request } = entityStoreActions;

export default function updatePersistentUi(store) {
  let currentState = store.getState();
  let lastState;
  const initialReader = currentState.ui.persistent.reader;

  return () => {
    lastState = currentState;
    currentState = store.getState();
    const { authentication, ui } = currentState;

    if (ui.persistent === lastState.ui.persistent) return;
    if (!authentication.authenticated) return;
    // A change that arrives along with the user was loaded from their account.
    if (authentication.currentUser !== lastState.authentication.currentUser)
      return;

    // The API replaces everything that's saved, so reader settings that haven't been
    // changed on this visit need to be sent as they were saved, not as the defaults.
    const { reader } = ui.persistent;
    const savedReader =
      authentication.currentUser?.attributes?.persistentUi?.reader;
    const persistentUi = {
      ...ui.persistent,
      reader: reader === initialReader ? savedReader ?? reader : reader
    };

    store.dispatch(
      request(
        meAPI.update({ persistent_ui: persistentUi }),
        requests.gAuthenticatedUserUpdate
      )
    );
  };
}
