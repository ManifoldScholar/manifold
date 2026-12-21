import React, { Component } from "react";
import PropTypes from "prop-types";
import { withTranslation } from "react-i18next";

class H5p extends Component {
  static propTypes = {
    title: PropTypes.string,
    src: PropTypes.string,
    frameBorder: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    allowFullScreen: PropTypes.bool,
    t: PropTypes.func
  };

  static defaultProps = {
    allowFullScreen: true
  };

  render() {
    return (
      <>
        <div style={{ maxWidth: "100%" }}>
          <iframe
            title={this.props.title ?? this.props.t("reader.h5p_title")}
            src={this.props.src}
            width="100%"
            height="3000"
            allowFullScreen={this.props.allowFullScreen}
          />
          <script src="https://h5p.org/sites/all/modules/h5p/library/js/h5p-resizer.js" />
        </div>
      </>
    );
  }
}

export default withTranslation()(H5p);
