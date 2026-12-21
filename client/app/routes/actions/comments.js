import { commentsAPI } from "api";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction(
  {
    create: ({ data }) => commentsAPI.create(data.subject, data.attributes),
    update: ({ data }) => commentsAPI.update(data.id, data.attributes),
    destroy: ({ data }) => commentsAPI.destroy(data.id),
    flag: ({ data }) => commentsAPI.flag(data.id),
    unflag: ({ data }) => commentsAPI.unflag(data.id),
    resolveFlags: ({ data }) => commentsAPI.resolveAllFlags(data.id)
  },
  { requireAuth: true }
);
