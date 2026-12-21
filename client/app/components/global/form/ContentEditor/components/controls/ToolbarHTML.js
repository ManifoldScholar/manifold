import { useTranslation } from "react-i18next";
import { FunctionButton } from "./buttons";
import { Toolbar, ToolbarItem, useToolbarStore } from "@ariakit/react";
import * as Styled from "./styles";

export default function ToolbarHTML({
  onClickUndo,
  onClickRedo,
  toggleStyles,
  cssVisible,
  controlsRef
}) {
  const { t } = useTranslation();
  const menu = useToolbarStore({
    orientation: "horizontal",
    focusLoop: true
  });
  return (
    <Toolbar
      render={<Styled.Toolbar />}
      aria-label={t("editor.controls.labels.toolbar_html")}
      store={menu}
    >
      <ToolbarItem
        ref={controlsRef}
        render={<FunctionButton />}
        icon="undo24"
        onClick={onClickUndo}
        isFirst
        store={menu}
      />
      <ToolbarItem
        render={<FunctionButton />}
        icon="redo24"
        onClick={onClickRedo}
        store={menu}
      />
      <ToolbarItem
        render={<FunctionButton />}
        label={
          cssVisible
            ? t("editor.controls.labels.hide_styles")
            : t("editor.controls.labels.show_styles")
        }
        icon={cssVisible ? "eyeClosed32" : "eyeOpen32"}
        onClick={toggleStyles}
        store={menu}
      />
    </Toolbar>
  );
}
