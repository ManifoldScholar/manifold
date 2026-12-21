import { Component } from "react";
import PropTypes from "prop-types";
import { attributesToProps } from "html-react-parser";
import humps from "utils/humps";
import smoothScroll from "utils/smoothScroll";

export default RenderComponent => {
  class ValidatedNode extends Component {
    static propTypes = {
      children: PropTypes.array,
      attributes: PropTypes.object,
      tag: PropTypes.string,
      textDigest: PropTypes.string,
      nodeUuid: PropTypes.string,
      openAnnotations: PropTypes.object,
      scrollToView: PropTypes.bool,
      scrollKey: PropTypes.string
    };

    componentDidMount() {
      if (this.props.scrollToView) {
        this.scrollToEl();
      }
    }

    componentDidUpdate(prevProps) {
      if (
        this.props.scrollToView &&
        this.props.scrollKey !== prevProps.scrollKey
      ) {
        this.scrollToEl();
      }
    }

    // The ref is set on the node's own element, except for embeds that render
    // a component of their own (H5P). Those aren't scrolled to.
    scrollToEl() {
      if (this.el instanceof Element) {
        smoothScroll(this.el, 100);
        this.el.focus({ preventScroll: true });
      }
    }

    styleStringToObject(stylesString) {
      const declarations = stylesString.split(";");
      const object = declarations.reduce((previous, value) => {
        const parts = value.split(":");
        const styleProp = humps.camelize(parts[0]);
        previous[styleProp] = parts[1];
        return previous;
      }, {});
      return object;
    }

    render() {
      const attributes = attributesToProps(this.props.attributes);

      // We need to keep track of the child's dom element so that we can scroll to it.
      attributes.ref = el => (this.el = el);

      return (
        <RenderComponent
          attributes={attributes}
          tag={this.props.tag}
          textDigest={this.props.textDigest}
          nodeUuid={this.props.nodeUuid}
          openAnnotations={this.props.openAnnotations}
          {...this.state}
        >
          {this.props.children}
        </RenderComponent>
      );
    }
  }

  return ValidatedNode;
};
