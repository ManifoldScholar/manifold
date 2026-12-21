import { useTranslation } from "react-i18next";
import { Menu, MenuItem } from "@ariakit/react";
import { useSlate, ReactEditor } from "slate-react";
import { Range, Node } from "slate";
import Utility from "components/global/utility";
import { setBlockClassName } from "../../../../utils/slate/transforms";
import {
  getClassNameWithAlign,
  getSelectionIndices,
  maybeApplyNestedBlockClassName
} from "./helpers";
import * as Styled from "./styles";

export default function Submenu({ menu, activeAlignment, block, path }) {
  const editor = useSlate();
  const { selection } = editor ?? {};

  const onClick = style => e => {
    e.preventDefault();

    if (!block) return;

    const hasInlineChildren = Object.hasOwn(block.children?.[0], "text");

    if (
      (Range.isCollapsed(selection) || hasInlineChildren) &&
      !block.slateOnly
    ) {
      setBlockClassName({
        editor,
        block,
        path,
        className: getClassNameWithAlign(block, style)
      });
    } else {
      const selectionRange = getSelectionIndices(selection, path);

      for (let i = selectionRange[0]; i <= selectionRange[1]; i++) {
        const childPath = [...path, i];
        const childBlock = Node.getIf(editor, childPath);
        maybeApplyNestedBlockClassName(editor, childBlock, childPath, style);
      }

      if (block.type === "li") {
        setBlockClassName({
          editor,
          block,
          path,
          className: getClassNameWithAlign(block, style)
        });
      }

      menu.hide();
      ReactEditor.focus(editor);
    }
  };

  const { t } = useTranslation();

  return (
    <Menu
      store={menu}
      gutter={7}
      render={<Styled.Content />}
      aria-label={t("editor.controls.labels.alignment")}
    >
      <MenuItem
        render={<Styled.InnerButton />}
        aria-label={t("editor.controls.labels.alignment_left")}
        onClick={onClick("left")}
        data-active={activeAlignment === "manifold-rte-left"}
      >
        <Utility.IconComposer icon="RTEAlignLeft32" size={24} />
      </MenuItem>
      <MenuItem
        render={<Styled.InnerButton />}
        aria-label={t("editor.controls.labels.alignment_center")}
        onClick={onClick("center")}
        data-active={activeAlignment === "manifold-rte-center"}
      >
        <Utility.IconComposer icon="RTEAlignCenter32" size={24} />
      </MenuItem>
      <MenuItem
        render={<Styled.InnerButton />}
        aria-label={t("editor.controls.labels.alignment_right")}
        onClick={onClick("right")}
        data-active={activeAlignment === "manifold-rte-right"}
      >
        <Utility.IconComposer icon="RTEAlignRight32" size={24} />
      </MenuItem>
      <MenuItem
        render={<Styled.InnerButton />}
        aria-label={t("editor.controls.labels.alignment_justify")}
        onClick={onClick("justify")}
        data-active={activeAlignment === "manifold-rte-justify"}
      >
        <Utility.IconComposer icon="RTEAlignJustify32" size={24} />
      </MenuItem>
    </Menu>
  );
}
