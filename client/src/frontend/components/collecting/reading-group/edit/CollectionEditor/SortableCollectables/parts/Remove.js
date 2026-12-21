import React from "react";
import PropTypes from "prop-types";
import { Trans, useTranslation } from "react-i18next";
import withConfirmation from "hoc/withConfirmation";
import * as Styled from "./styles";

function Remove({ id, type, onRemove, confirm }) {
  const { t } = useTranslation();

  function handleClick() {
    const heading = t("modals.remove_collectable");
    const message = t("modals.confirm_body");
    confirm(heading, message, () => onRemove({ id, type }));
  }

  return (
    <Styled.ActionPadded onClick={handleClick}>
      <span>
        <Trans
          i18nKey="actions.remove_item"
          components={[<span className="screen-reader-text" />]}
        />
      </span>
    </Styled.ActionPadded>
  );
}

Remove.displayName =
  "ReadingGroup.Collecting.CollectionEditor.Collectable.Remove";

Remove.propTypes = {
  id: PropTypes.string.isRequired,
  type: PropTypes.string.isRequired,
  onRemove: PropTypes.func.isRequired,
  confirm: PropTypes.func.isRequired
};

export default withConfirmation(Remove);
