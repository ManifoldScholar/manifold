import { Transforms } from "slate";
import { ReactEditor } from "slate-react";

const getScrollParent = node => {
  let el = node?.parentElement;
  while (el) {
    const { overflowY } = window.getComputedStyle(el);
    if (/(auto|scroll)/.test(overflowY) && el.scrollHeight > el.clientHeight)
      return el;
    el = el.parentElement;
  }
  return document.scrollingElement;
};

// Records where the editor's scroll container (usually the drawer) is
// scrolled to and returns a function that scrolls it back there.
const captureScroll = editor => {
  let scroller;
  try {
    scroller = getScrollParent(ReactEditor.toDOMNode(editor, editor));
  } catch {
    return () => {};
  }
  const top = scroller?.scrollTop;
  return () => {
    if (scroller && scroller.scrollTop !== top) scroller.scrollTop = top;
  };
};

const RESTORE_DELAY = 200;

// Returns a function that closes an insert modal (link, image, iframe) and
// puts the selection and focus back in the editor. Call when opening the
// modal so the scroll position is captured before anything moves.
//
// Closing the native dialog returns focus to whatever had it before, but
// Slate's selection still has to be restored, and ReactEditor.focus() is
// unreliable until Slate has flushed pending operations (see
// https://github.com/ianstormtaylor/slate/issues/2097), hence the delay.
export const closeAndRestoreEditor = (editor, selection, close) => {
  const restoreScroll = captureScroll(editor);

  const restore = () => {
    try {
      const target = editor.selection ?? selection;
      if (target) Transforms.select(editor, target);
      ReactEditor.focus(editor);
    } catch {
      // The editor DOM may not be ready.
    }
    restoreScroll();
  };

  return () => {
    close();
    setTimeout(restore, RESTORE_DELAY);
  };
};
