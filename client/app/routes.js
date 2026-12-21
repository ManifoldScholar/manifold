import { recursiveFlatRoutes } from "./lib/react-router/recursiveFlatRoutes";

const ignoredRouteFiles = [
  "**/styles.js",
  "**/ErrorBoundary.jsx",
  "**/filters.js",
  "**/*.test.{js,jsx}"
];

export default [
  ...(await recursiveFlatRoutes({
    rootDirectory: "routes",
    ignoredRouteFiles
  }))
];
