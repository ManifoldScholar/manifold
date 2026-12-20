import { useState, useRef } from "react";
import PropTypes from "prop-types";
import { useSignInUpOverlay } from "components/global/sign-in-up/Overlay/context";
import useActionSubmit from "hooks/useActionSubmit";
import useResourceLoader, { resourcePath } from "hooks/useResourceLoader";
import ThreadContext from "./Context";

const perPage = 10;

export default function CommentProvider({
  subject,
  condition = true,
  children
}) {
  const { toggle: showLogin } = useSignInUpOverlay();

  // Comments load as one growing page, so the whole thread is a single request
  // that React Router reloads after each write. Posting adds one to the size so
  // the new comment shows even when older ones haven't all loaded.
  const [pages, setPages] = useState(1);
  const [posted, setPosted] = useState(0);
  // Changes shown before the API confirms them, by comment id
  const [pending, setPending] = useState({});

  const activatedRef = useRef(condition);
  if (condition) activatedRef.current = true;

  const { data, meta } = useResourceLoader(
    subject &&
      resourcePath("/data/comments", {
        subject: { type: subject.type, id: subject.id },
        pagination: { number: 1, size: perPage * pages + posted }
      }),
    { enabled: activatedRef.current }
  );

  const { submit } = useActionSubmit("/actions/comments");

  const comments = (data ?? [])
    .filter(c => pending[c.id] !== "destroyed")
    .map(c =>
      typeof pending[c.id] === "boolean"
        ? { ...c, attributes: { ...c.attributes, deleted: pending[c.id] } }
        : c
    );

  const optimistically = async (comment, change, intent, payload) => {
    setPending(prev => ({ ...prev, [comment.id]: change }));
    try {
      await submit(intent, { id: comment.id, ...payload });
    } catch {
      // The reloaded thread shows the comment as it was
    } finally {
      setPending(({ [comment.id]: _done, ...rest }) => rest);
    }
  };

  const ctx = {
    comments,
    subject,
    showLogin,
    submit,
    onPosted: () => setPosted(prev => prev + 1),
    handleDelete: comment =>
      optimistically(comment, true, "update", {
        attributes: { deleted: true }
      }),
    handleRestore: comment =>
      optimistically(comment, false, "update", {
        attributes: { deleted: false }
      }),
    handleDestroy: comment => optimistically(comment, "destroyed", "destroy"),
    pagination: meta?.pagination,
    loadedCount: data?.length ?? 0,
    loadNextPage: () => setPages(prev => prev + 1)
  };

  return (
    <ThreadContext.Provider value={ctx}>{children}</ThreadContext.Provider>
  );
}

CommentProvider.displayName = "Comment.Provider";

CommentProvider.propTypes = {
  subject: PropTypes.object,
  condition: PropTypes.bool,
  children: PropTypes.node
};
