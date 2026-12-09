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

// Record where the editor's scroll container (usually the drawer) is scrolled
// to. `restore` scrolls it back there; `hold` keeps it there for `ms` by
// undoing any scroll as it happens (scroll events fire before paint, so the
// user doesn't see the jump).
const captureScroll = editor => {
  let scroller;
  try {
    scroller = getScrollParent(ReactEditor.toDOMNode(editor, editor));
  } catch {
    return { restore: () => {}, hold: () => {} };
  }
  const top = scroller?.scrollTop;
  const restore = () => {
    if (scroller && scroller.scrollTop !== top) scroller.scrollTop = top;
  };
  const hold = ms => {
    if (!scroller) return;
    const target = scroller === document.scrollingElement ? document : scroller;
    target.addEventListener("scroll", restore);
    setTimeout(() => target.removeEventListener("scroll", restore), ms);
  };
  return { restore, hold };
};

// Handlers for the editor's insert modals (link, image, iframe). Call when
// opening a modal and spread the result into confirm().
//
// When an insert modal closes, its focus trap deactivates and resumes the
// drawer's focus trap, which then focuses the first tabbable element in the
// drawer (scrolling it to the top) unless focus is already inside the drawer.
// onDeactivate runs synchronously at that point, so we try to put focus back
// in the editor (without scrolling) before the drawer's trap moves it. The
// microtask lets React finish committing any changes from the action.
//
// That can lose a race: after an insert, Slate defers focus while it has
// pending operations. So we also hold the drawer's scroll position from the
// moment the modal closes until after the delayed restore below, which is the
// fallback for focus (see https://github.com/ianstormtaylor/slate/issues/2097).
const RESTORE_DELAY = 200;
const HOLD_SCROLL_FOR = 500;

export const insertModalHandlers = (editor, selection) => {
  const scroll = captureScroll(editor);

  const restore = () => {
    try {
      const target = editor.selection ?? selection;
      if (target) Transforms.select(editor, target);
      ReactEditor.focus(editor);
    } catch {
      // The editor DOM may not be ready; the fallback below will retry.
    }
    scroll.restore();
  };

  const closeAndRestore = close => {
    scroll.hold(HOLD_SCROLL_FOR);
    close();
    setTimeout(restore, RESTORE_DELAY);
  };

  return {
    onDeactivate: () => queueMicrotask(restore),
    // cancel, close button, escape
    closeCallback: closeAndRestore,
    // Wraps an action that receives `close` and calls it only when it proceeds.
    resolveWith: action => close => action(() => closeAndRestore(close))
  };
};
