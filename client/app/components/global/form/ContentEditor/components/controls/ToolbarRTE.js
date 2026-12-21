import { Fragment, useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  MarkButton,
  BlockButton,
  LinkButton,
  ImageButton,
  IframeButton,
  BlockSelect,
  FunctionButton,
  SpanButton,
  AlignmentMenuButton
} from "./buttons";
import { Toolbar, ToolbarItem, useToolbarStore } from "@ariakit/react";
import { Node } from "slate";
import { useSlateStatic, useSlateSelection } from "slate-react";
import { getAncestors } from "../../utils/slate/getters";
import { useHtmlBreadcrumbs } from "../../contexts/htmlBreadcrumbsContext";
import { rteElements, inlineNodes } from "../../utils/elements";
import IconComposer from "components/global/utility/IconComposer";
import { isEmpty } from "lodash-es";
import * as Styled from "./styles";

export default function ToolbarRTE({ onClickUndo, onClickRedo, darkMode }) {
  const { t } = useTranslation();

  const menu = useToolbarStore({
    orientation: "horizontal",
    focusLoop: true
  });

  const editor = useSlateStatic();
  const selection = useSlateSelection();
  const path = selection?.anchor?.path;

  let ancestors = {};
  if (path) {
    const iterator = Node.ancestors(editor, selection?.anchor.path);
    ancestors = getAncestors(editor, iterator);
  }

  const { setSelectedCrumb, selectedCrumb, editingCrumb, setEditingCrumb } =
    useHtmlBreadcrumbs();

  /* eslint-disable react-hooks/exhaustive-deps -- reset only when the selection changes */
  useEffect(() => {
    if (editingCrumb) {
      setEditingCrumb(false);
      setSelectedCrumb(null);
    }
  }, [editor.selection]);

  const onToggleHtmlOutlines = useCallback(
    e => {
      e.preventDefault();

      const val = selectedCrumb === "all" ? null : "all";
      setSelectedCrumb(val);
    },
    [selectedCrumb, setSelectedCrumb]
  );

  const handleHoverFocus = useCallback(
    a => {
      if (!editingCrumb) setSelectedCrumb(a);
    },
    [editingCrumb]
  );

  const clearHoverFocus = useCallback(() => {
    if (!editingCrumb) setSelectedCrumb(null);
  }, [editingCrumb]);

  return (
    <>
      <Toolbar
        render={<Styled.Toolbar />}
        aria-label={t("editor.controls.labels.toolbar_rte")}
        store={menu}
      >
        <Styled.ToolGroup>
          <ToolbarItem
            render={<FunctionButton />}
            icon="undo24"
            onClick={onClickUndo}
            tooltip="undo"
            isFirst
            store={menu}
          />
          <ToolbarItem
            render={<FunctionButton />}
            icon="redo24"
            onClick={onClickRedo}
            tooltip="redo"
            store={menu}
          />
          <Styled.ToolbarSpacer />
        </Styled.ToolGroup>
        <Styled.ToolGroup>
          <ToolbarItem
            render={<BlockSelect />}
            name="container"
            ariaLabel={t("editor.controls.labels.layout_block_select")}
            options={[
              { format: "div", label: t("editor.tooltips.labels.div") },
              { format: "header", label: t("editor.tooltips.labels.header") },
              { format: "footer", label: t("editor.tooltips.labels.footer") },
              { format: "section", label: t("editor.tooltips.labels.section") },
              { format: "article", label: t("editor.tooltips.labels.article") },
              {
                format: "blockquote",
                label: t("editor.tooltips.labels.blockquote")
              },
              { format: "pre", label: t("editor.tooltips.labels.pre") },
              { format: "figure", label: t("editor.tooltips.labels.figure") },
              {
                format: "figcaption",
                label: t("editor.tooltips.labels.figcaption")
              },
              {
                format: "",
                label: t(
                  "editor.controls.labels.layout_block_select_placeholder"
                )
              }
            ]}
            color="var(--color-base-violet45)"
            store={menu}
          />
          <Styled.ToolbarSpacer />
        </Styled.ToolGroup>
        <Styled.ToolGroup>
          <ToolbarItem
            render={<BlockSelect />}
            name="textBlock"
            ariaLabel={t("editor.controls.labels.text_block_select")}
            options={[
              { format: "p", label: t("editor.tooltips.labels.p") },
              { format: "h1", label: t("editor.tooltips.labels.h1") },
              { format: "h2", label: t("editor.tooltips.labels.h2") },
              { format: "h3", label: t("editor.tooltips.labels.h3") },
              { format: "h4", label: t("editor.tooltips.labels.h4") },
              { format: "h5", label: t("editor.tooltips.labels.h5") },
              { format: "h6", label: t("editor.tooltips.labels.h6") },
              {
                format: "",
                label: t("editor.controls.labels.text_block_select_placeholder")
              }
            ]}
            store={menu}
          />
          <Styled.ToolbarSpacer />
        </Styled.ToolGroup>
        <Styled.ToolGroup>
          <ToolbarItem render={<SpanButton />} format="span" store={menu} />
          <Styled.ToolbarSpacer />
        </Styled.ToolGroup>
        <Styled.ToolGroup>
          <ToolbarItem
            render={<MarkButton />}
            icon="bold24"
            format="bold"
            store={menu}
          />
          <ToolbarItem
            render={<MarkButton />}
            icon="italic24"
            format="italic"
            store={menu}
          />
          <ToolbarItem
            render={<MarkButton />}
            icon="underline24"
            format="underline"
            store={menu}
          />
          <ToolbarItem
            render={<MarkButton />}
            icon="strikethrough24"
            format="strikethrough"
            store={menu}
          />
          <ToolbarItem
            render={<MarkButton />}
            icon="code24"
            format="code"
            store={menu}
          />
          <Styled.ToolbarSpacer />
        </Styled.ToolGroup>
        <Styled.ToolGroup>
          <ToolbarItem render={<AlignmentMenuButton />} store={menu} />
          <ToolbarItem
            render={<BlockButton />}
            icon="orderedList24"
            format="ol"
            store={menu}
          />
          <ToolbarItem
            render={<BlockButton />}
            icon="unorderedList24"
            format="ul"
            store={menu}
          />
          <Styled.ToolbarSpacer />
        </Styled.ToolGroup>
        <Styled.ToolGroup>
          <ToolbarItem render={<LinkButton />} icon="RTELink24" store={menu} />
          <ToolbarItem
            render={<ImageButton />}
            icon="RTEImage24"
            store={menu}
          />
          <ToolbarItem render={<IframeButton />} icon="iframe24" store={menu} />
        </Styled.ToolGroup>
      </Toolbar>
      <Styled.BreadcrumbsBar $darkMode={darkMode}>
        <Styled.Breadcrumbs>
          {!isEmpty(ancestors) &&
            Object.keys(ancestors)
              .sort(
                (a, b) => ancestors[a].path.length - ancestors[b].path.length
              )
              .map((a, i) => {
                const tag = ancestors[a].label.split(".")[0].split("#")[0];
                const color = rteElements.includes(tag)
                  ? "green"
                  : inlineNodes.includes(tag)
                    ? "blue"
                    : "violet";

                return (
                  <Fragment key={a}>
                    <Styled.Breadcrumb
                      $color={color}
                      $darkMode={darkMode}
                      onMouseEnter={() => handleHoverFocus(a)}
                      onMouseLeave={clearHoverFocus}
                      onFocus={() => handleHoverFocus(a)}
                      onBlur={clearHoverFocus}
                      onClick={e => {
                        e.preventDefault();
                        setSelectedCrumb(a);
                        setEditingCrumb(true);
                      }}
                    >
                      {ancestors[a].label}
                    </Styled.Breadcrumb>
                    {i < Object.keys(ancestors).length - 1 && (
                      <Styled.Spacer icon="disclosureDown16" size={16} />
                    )}
                  </Fragment>
                );
              })}
        </Styled.Breadcrumbs>
        <Styled.ShowHideButton
          onClick={onToggleHtmlOutlines}
          aria-label={
            selectedCrumb === "all"
              ? t("editor.controls.labels.hide_html")
              : t("editor.controls.labels.show_html")
          }
        >
          <IconComposer icon="eyeball24" size={24} />
        </Styled.ShowHideButton>
      </Styled.BreadcrumbsBar>
    </>
  );
}
