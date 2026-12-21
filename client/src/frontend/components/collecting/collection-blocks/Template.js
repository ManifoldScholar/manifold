import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import EntityCollection from "frontend/components/entity/Collection/EntityCollection";
import DeferredCollectable from "frontend/components/collecting/collection-blocks/DeferredCollectable";

function getTitleKeyForType(type) {
  switch (type) {
    case "projects":
      return "glossary.project_title_case_other";
    case "resourceCollections":
      return "glossary.resource_collection_title_case_other";
    case "resources":
      return "glossary.resource_title_case_other";
    case "texts":
      return "glossary.text_title_case_other";
    case "textSections":
      return "glossary.text_section_title_case_other";
    case "journalIssues":
      return "glossary.issue_title_case_other";
    default:
      return null;
  }
}

function getIconForType(type) {
  switch (type) {
    case "projects":
      return "projects64";
    case "resourceCollections":
      return "resourceCollection64";
    case "resources":
      return "resources64";
    case "texts":
      return "textsStacked64";
    case "textSections":
      return "toc64";
    case "journalIssues":
      return "journals64";
    default:
      return null;
  }
}

function CollectionBlockTemplate({
  type,
  collectedIds,
  responses,
  ListComponent,
  ResponseComponent,
  ...passThroughProps
}) {
  const { t } = useTranslation();

  if (!collectedIds?.length) return null;

  const titleKey = getTitleKeyForType(type);
  const icon = getIconForType(type);

  return (
    <EntityCollection
      title={titleKey && t(titleKey)}
      icon={icon}
      BodyComponent={() => (
        <ListComponent>
          {props =>
            collectedIds.map(id => (
              <li key={id}>
                <DeferredCollectable
                  id={id}
                  type={type}
                  responses={responses}
                  {...props}
                >
                  {response => (
                    <ResponseComponent response={response} {...props} />
                  )}
                </DeferredCollectable>
              </li>
            ))
          }
        </ListComponent>
      )}
      {...passThroughProps}
    />
  );
}

CollectionBlockTemplate.displayName = "Collecting.CollectionBlock.Template";

CollectionBlockTemplate.propTypes = {
  type: PropTypes.string.isRequired,
  collectedIds: PropTypes.array.isRequired,
  responses: PropTypes.array.isRequired,
  ListComponent: PropTypes.func.isRequired,
  ResponseComponent: PropTypes.func.isRequired,
  nested: PropTypes.bool
};

export default CollectionBlockTemplate;
