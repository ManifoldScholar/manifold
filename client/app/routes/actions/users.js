import { usersAPI, passwordsAPI, emailConfirmationsAPI } from "api";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction(
  {
    // An administrator's password tools
    generatePassword: ({ data }) => passwordsAPI.admin_reset_password(data.id),
    setPassword: ({ data }) =>
      usersAPI.update(data.id, {
        type: "users",
        id: data.id,
        attributes: { password: data.password }
      }),
    resendEmailConfirmation: ({ data }) => emailConfirmationsAPI.update(data.id)
  },
  { requireAuth: true }
);
