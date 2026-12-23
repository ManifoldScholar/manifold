import { useId } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import Button from "components/global/atomic/Button";
import { FormContext } from "contexts";
import * as Styled from "./styles";

export default function InsertModal({
  heading,
  icon,
  form,
  resolveLabel,
  onSubmit,
  onClose
}) {
  const headingId = useId();
  const { t } = useTranslation();

  // The dialog is portaled out of the drawer, but React events still bubble
  // through the component tree, so stop the submit from reaching any form
  // that contains the editor.
  const handleSubmit = e => {
    e.preventDefault();
    e.stopPropagation();
    if (onSubmit) onSubmit();
  };

  const handleCloseClick = e => {
    e.preventDefault();
    onClose();
  };

  return (
    <Styled.Dialog
      onClose={onClose}
      labelledBy={headingId}
      maxWidth={600}
      focusFirstInput
    >
      <Styled.ModalHeader className="dialog__header">
        <Styled.Heading>
          <Styled.HeaderIcon icon={icon} />
          <h2 id={headingId}>{heading}</h2>
        </Styled.Heading>
        <Styled.CloseButton
          type="button"
          onClick={handleCloseClick}
          tabIndex={0}
        >
          <Styled.CloseText>{t("actions.close")}</Styled.CloseText>
          <Styled.CloseIcon icon="close24" size={24} />
        </Styled.CloseButton>
      </Styled.ModalHeader>
      <Styled.ModalBody className="dialog__body">
        <Styled.Form onSubmit={handleSubmit}>
          {/* These fields aren't part of the form that contains the editor */}
          <FormContext.Provider value={null}>{form}</FormContext.Provider>
          <Styled.ButtonGroup>
            {typeof onSubmit === "function" && (
              <Button
                type="submit"
                data-id="accept"
                label={resolveLabel}
                size="md"
                background="outline-accent"
              />
            )}
            <Button
              type="button"
              onClick={handleCloseClick}
              data-id="reject"
              label={t("actions.cancel")}
              size="md"
              background="outline"
            />
          </Styled.ButtonGroup>
        </Styled.Form>
      </Styled.ModalBody>
    </Styled.Dialog>
  );
}

InsertModal.displayName = "ContentEditor.Insert.Modal";

InsertModal.propTypes = {
  heading: PropTypes.string,
  icon: PropTypes.string,
  form: PropTypes.node,
  resolveLabel: PropTypes.string,
  onSubmit: PropTypes.func,
  onClose: PropTypes.func.isRequired
};
