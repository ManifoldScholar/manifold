import { readingGroupMembershipsAPI } from "api";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction(
  {
    join: ({ data: { userId, readingGroupId } }) => {
      if (!userId || !readingGroupId)
        throw new Error("Missing userId or readingGroupId");
      return readingGroupMembershipsAPI.create({ userId, readingGroupId });
    },
    "join-via-link": ({ data: { endpoint, method } }) => {
      if (!endpoint?.startsWith("/api/v1/"))
        throw new Error("Invalid endpoint");
      return { endpoint, method, options: {} };
    },
    leave: ({ data: { membershipId } }) => {
      if (!membershipId) throw new Error("Missing membershipId");
      return readingGroupMembershipsAPI.destroy(membershipId);
    }
  },
  { requireAuth: true }
);
