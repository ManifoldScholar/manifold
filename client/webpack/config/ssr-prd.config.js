import baseConfig from "./ssr-base.config";
import merge from "webpack-merge";

const config = merge(baseConfig, {
  devtool: "source-map",
  optimization: {
    minimize: false
  }
});

export default config;
