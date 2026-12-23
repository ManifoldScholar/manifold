import { PureComponent } from "react";
import PropTypes from "prop-types";
import Utility from "components/global/utility";
import { withTranslation } from "react-i18next";
import blockName from "../../../helpers/blockName";

class ProjectContentBlockVisibilityToggle extends PureComponent {
  static displayName = "Project.Content.Block.Parts.VisibilityToggle";

  static propTypes = {
    visible: PropTypes.bool.isRequired,
    entity: PropTypes.object.isRequired,
    entityCallbacks: PropTypes.object.isRequired,
    blockTitle: PropTypes.string,
    t: PropTypes.func
  };

  get entity() {
    return this.props.entity;
  }

  get isVisible() {
    return this.entity.attributes.visible;
  }

  render() {
    const baseClass = "backend-content-block";
    const translatedTitle = blockName(
      this.props.t,
      this.props.blockTitle,
      this.entity.attributes.adminTitle
    );

    if (!this.props.visible) return null;

    if (this.isVisible)
      return (
        <button
          className={`${baseClass}__button`}
          aria-label={this.props.t("layout.hide_block", {
            blockTitle: translatedTitle
          })}
          onClick={this.props.entityCallbacks.hideBlock}
        >
          <Utility.IconComposer
            icon="eyeClosed32"
            size={26}
            className={`${baseClass}__icon ${baseClass}__icon--light`}
          />
        </button>
      );

    return (
      <button
        className={`${baseClass}__button`}
        aria-label={this.props.t("layout.show_block", {
          blockTitle: translatedTitle
        })}
        onClick={this.props.entityCallbacks.showBlock}
      >
        <Utility.IconComposer
          icon="eyeOpen32"
          size={26}
          className={`${baseClass}__icon ${baseClass}__icon--light`}
        />
      </button>
    );
  }
}

export default withTranslation()(ProjectContentBlockVisibilityToggle);
