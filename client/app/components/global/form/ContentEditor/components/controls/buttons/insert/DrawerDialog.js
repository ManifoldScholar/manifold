import { useContext, useId, useLayoutEffect, useRef } from "react";
import ReactDOM from "react-dom";
import PropTypes from "prop-types";
import Modal from "components/global/dialog/Modal";
import { DrawerContext } from "app/contexts";

export default function DrawerDialog({
  onClose,
  labelledBy,
  maxWidth,
  focusFirstInput = false,
  className,
  children
}) {
  const { portalTarget } = useContext(DrawerContext) ?? {};
  const id = useId();
  const dialogRef = useRef(null);

  // A layout effect so that close() runs before React removes the element,
  // which lets the browser return focus to where it was before the dialog
  // opened.
  useLayoutEffect(() => {
    const el = dialogRef.current;
    if (el && !el.open) el.showModal();

    if (focusFirstInput && el) {
      const input = el.querySelector("input, select, textarea");
      if (input) input.focus();
    }
    return () => {
      if (el?.open) el.close();
    };
    // Runs once: mounting opens the dialog and unmounting closes it.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- open on mount and close on unmount
  }, []);

  const dialog = { dialogRef, open: true, onCloseClick: onClose };

  // The editor sits inside the drawer's form, and forms cannot nest, so the
  // dialog is portaled out of it. The drawer's portal target keeps the dialog
  // inside the drawer's focus trap.
  return ReactDOM.createPortal(
    <Modal
      id={id}
      dialog={dialog}
      labelledBy={labelledBy}
      maxWidth={maxWidth}
      className={className}
    >
      {children}
    </Modal>,
    portalTarget ?? document.getElementById("global-overlay-container")
  );
}

DrawerDialog.displayName = "ContentEditor.Insert.DrawerDialog";

DrawerDialog.propTypes = {
  onClose: PropTypes.func.isRequired,
  labelledBy: PropTypes.string,
  maxWidth: PropTypes.number,
  focusFirstInput: PropTypes.bool,
  className: PropTypes.string,
  children: PropTypes.node
};
