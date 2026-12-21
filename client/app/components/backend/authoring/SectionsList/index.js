import { useState } from "react";
import PropTypes from "prop-types";
import EntitiesList from "components/backend/list/EntitiesList";
import Section from "./SectionListItem";
import useActionSubmit from "hooks/useActionSubmit";
import { useFocusAfterRemoval } from "hooks";
import { useTranslation } from "react-i18next";
import * as Styled from "./styles";
import withScreenReaderStatus from "components/hoc/withScreenReaderStatus";

function SectionsList({
  sections = [],
  textId,
  startSectionId,
  confirm,
  renderLiveRegion,
  setScreenReaderStatus
}) {
  const { t } = useTranslation();
  const { submit } = useActionSubmit("/actions/text-sections");
  const [error, setError] = useState(null);

  const { listRef, rememberRemoval } = useFocusAfterRemoval(sections);

  const errorMessage =
    error === "reorder"
      ? t("errors.section_reorder")
      : Array.isArray(error)
        ? error.map(e => e.detail).join(". ")
        : error;

  const onReorder = async ({ id, title, position, ...rest }) => {
    setError(null);
    // Resolves once the page has reloaded: drag reorders update the list
    // locally, keyboard reorders rely on the reloaded order to move the item.
    try {
      await submit("update", { id, attributes: { position } });
      setScreenReaderStatus(
        t("actions.dnd.moved_to_position", { title, position })
      );
    } catch {
      setError("reorder");
    }

    if (typeof rest.callback === "function") rest.callback();
  };

  return (
    <Styled.Wrapper
      className="full-width"
      ref={listRef}
      tabIndex={-1}
      aria-label={t("glossary.section_title_case_other")}
    >
      {sections.length > 0 && (
        <EntitiesList
          entities={sections}
          entityComponent={Section}
          entityComponentProps={{
            startSectionId,
            textId,
            confirm,
            setError,
            sectionCount: sections.length,
            onReorder,
            onBeforeDestroy: rememberRemoval
          }}
          listStyle="bare"
          callbacks={{ onReorder }}
          error={errorMessage}
        />
      )}
      {renderLiveRegion("alert")}
    </Styled.Wrapper>
  );
}

SectionsList.displayName = "Text.Sections.List";

SectionsList.propTypes = {
  textId: PropTypes.string.isRequired,
  sections: PropTypes.array,
  startSectionId: PropTypes.string,
  revalidate: PropTypes.func,
  confirm: PropTypes.func
};

export default withScreenReaderStatus(SectionsList, false);
