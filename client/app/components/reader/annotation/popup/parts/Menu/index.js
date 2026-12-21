import { useEffect } from "react";
import PropTypes from "prop-types";
import * as Styled from "./styles";

function Menu({
  menu,
  visible,
  activeMenu,
  lastActiveMenu,
  onKeyDown,
  direction,
  children,
  ...menuProps
}) {
  // Focus on first interactive el when menu becomes visible.
  // Or on last interactive el if moving from RG menu to main menu.
  useEffect(() => {
    if (!visible) return;
    const fromRGtoMain =
      activeMenu === "main" && lastActiveMenu?.current === "readingGroup";
    menu.move(fromRGtoMain ? menu.last() : menu.first());
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps -- move focus only when the menu opens

  return (
    <Styled.Menu
      store={menu}
      role="menu"
      aria-orientation="vertical"
      {...menuProps}
      // Hidden menus stay rendered so they can fade, but can't be reached.
      inert={!visible}
      onKeyDown={onKeyDown}
      data-active={visible}
      data-direction={direction}
    >
      <div>{children}</div>
    </Styled.Menu>
  );
}

Menu.displayName = "Annotation.Popup.Menu.Menu";

Menu.propTypes = {
  children: PropTypes.oneOfType([PropTypes.string, PropTypes.node]).isRequired,
  menu: PropTypes.object.isRequired,
  onKeyDown: PropTypes.func,
  activeMenu: PropTypes.string,
  lastActiveMenu: PropTypes.shape({
    current: PropTypes.string
  }),
  visible: PropTypes.bool,
  submenu: PropTypes.bool
};

export default Menu;
