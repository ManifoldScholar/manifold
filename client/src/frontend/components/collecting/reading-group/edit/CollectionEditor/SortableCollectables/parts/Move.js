import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import IconComposer from "global/components/utility/IconComposer";
import * as Styled from "./styles";

function Move({ onClick, direction = "up", onFocus, onBlur }) {
  const { t } = useTranslation();
  const icon = direction === "down" ? "arrowDown32" : "arrowUp32";
  return (
    <Styled.Action onClick={onClick} onFocus={onFocus} onBlur={onBlur}>
      <IconComposer icon={icon} size="default" />
      <span className="screen-reader-text">
        {t(`actions.move_item_${direction}`)}
      </span>
    </Styled.Action>
  );
}

Move.displayName = "ReadingGroup.Collecting.CollectionEditor.Collectable.Move";

Move.propTypes = {
  onClick: PropTypes.func.isRequired,
  direction: PropTypes.oneOf(["up", "down"]),
  onFocus: PropTypes.func,
  onBlur: PropTypes.func
};

export default Move;
