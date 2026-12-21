import { analyticEventsAPI } from "api";
import intentAction from "lib/react-router/helpers/intentAction";

// Open to visitors who aren't logged in: they're counted too.
export const action = intentAction({
  create: ({ data }) =>
    analyticEventsAPI.create(data.visitorToken, data.visitToken, data.event)
});
