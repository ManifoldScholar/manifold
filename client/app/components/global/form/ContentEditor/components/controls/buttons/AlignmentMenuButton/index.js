import { forwardRef } from "react";
import { useSlate } from "slate-react";
import { useTranslation } from "react-i18next";
import Utility from "components/global/utility";
import { MenuButton, useMenuStore, useStoreState } from "@ariakit/react";
import AlignmentSubmenu from "./Submenu";
import { getCommonBlock } from "../../../../utils/slate/getters";
import { getActiveAlignment } from "./helpers";
import { capitalize } from "lodash-es";
import * as SharedStyled from "../styles";
import * as Styled from "./styles";

const AlignmentMenuButton = ({ size, ...rest }, ref) => {
  const editor = useSlate();
  const { selection } = editor ?? {};

  const { t } = useTranslation();

  const menu = useMenuStore({ focusLoop: true });
  const open = useStoreState(menu, "open");

  const condition = node => node.type !== "list-sibling";
  const [block, path] = selection
    ? (getCommonBlock(editor, condition) ?? [])
    : [];

  const activeAlignment = getActiveAlignment(selection, block, path);

  const outerIcon = activeAlignment
    ? `RTEAlign${capitalize(activeAlignment.split("-")[2])}32`
    : "RTEAlignLeft32";

  return (
    <Styled.Wrapper>
      <MenuButton
        store={menu}
        render={<SharedStyled.Button />}
        ref={ref}
        {...rest}
        aria-label={t("editor.controls.labels.alignment")}
        data-active={open || !!activeAlignment}
      >
        <Utility.IconComposer icon={outerIcon} size={24} />
      </MenuButton>
      <AlignmentSubmenu
        menu={menu}
        activeAlignment={activeAlignment}
        block={block}
        path={path}
      />
    </Styled.Wrapper>
  );
};

export default forwardRef(AlignmentMenuButton);
