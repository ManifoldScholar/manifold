import PropTypes from "prop-types";
import { CompositeItem } from "@ariakit/react";
import * as Styled from "./styles";

function RGMenuItem({ menu, label, onClick, selected, value, privateGroup }) {
  // Outside a menu (the annotation editor's picker), this is a plain button.
  const as = menu ? CompositeItem : "button";
  const itemProps = menu
    ? {
        store: menu,
        role: "menuitemradio",
        "aria-checked": !!selected,
        onClick,
        value
      }
    : {
        onClick,
        type: "button"
      };

  return (
    <Styled.RGMenuItem as={as} {...itemProps}>
      <Styled.Inner>
        {selected && <Styled.SelectedIcon icon="checkmark16" size={20} />}
        <Styled.Label>{label}</Styled.Label>
        {privateGroup && <Styled.PrivateIcon icon="lock16" size={20} />}
      </Styled.Inner>
    </Styled.RGMenuItem>
  );
}

RGMenuItem.displayName = "Annotation.Popup.RGMenuItem";

RGMenuItem.propTypes = {
  label: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
  value: PropTypes.string,
  menu: PropTypes.object,
  selected: PropTypes.bool,
  privateGroup: PropTypes.bool
};

export default RGMenuItem;
