import React, { PureComponent } from "react";
import PropTypes from "prop-types";
import { Translation } from "react-i18next";
import TextList from "frontend/components/text-list/List";
import pick from "lodash/pick";

export default class ProjectContentBlockTextsBlock extends PureComponent {
  static displayName = "Project.Content.Block.Texts";

  static propTypes = {
    block: PropTypes.object.isRequired,
    entity: PropTypes.object.isRequired
  };

  static get title() {
    return "layout.texts_block_title";
  }

  static get icon() {
    return "textsStacked64";
  }

  get texts() {
    return this.props.entity.relationships.texts;
  }

  get includedCategories() {
    return this.props.block.relationships.includedCategories;
  }

  get textCategories() {
    return this.props.entity.relationships.textCategories;
  }

  get categories() {
    if (this.includedCategories.length > 0) return this.includedCategories;
    return this.textCategories;
  }

  get uncategorizedTexts() {
    return this.filteredOrderedTexts(
      text => !text.relationships || !text.relationships.category
    );
  }

  filteredOrderedTexts(filter) {
    const texts = this.texts.filter(filter).sort((textA, textB) => {
      return textB.attributes.position > textA.attributes.position ? -1 : 1;
    });
    return texts;
  }

  get visibility() {
    return pick(this.props.block.attributes, [
      "showAuthors",
      "showCategoryLabels",
      "showCovers",
      "showDates",
      "showDescriptions",
      "showSubtitles",
      "showUncategorized"
    ]);
  }

  textsForCategory(category) {
    return this.filteredOrderedTexts(text => {
      if (!text.relationships || !text.relationships.category) return false;
      return text.relationships.category.id === category.id;
    });
  }

  render() {
    return (
      <>
        {this.categories.map(category => (
          <TextList
            label={
              this.visibility.showCategoryLabels
                ? category.attributes.title
                : null
            }
            texts={this.textsForCategory(category)}
            key={category.id}
            {...this.visibility}
          />
        ))}
        {this.visibility.showUncategorized && (
          <Translation>
            {t => (
              <TextList
                label={
                  this.visibility.showCategoryLabels
                    ? t("common.uncategorized_title_case")
                    : null
                }
                texts={this.uncategorizedTexts}
                {...this.visibility}
              />
            )}
          </Translation>
        )}
      </>
    );
  }
}
