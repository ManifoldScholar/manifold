import { recursiveFlatRoutes } from "./lib/react-router/recursiveFlatRoutes";

const ignoredRouteFiles = [
  "**/styles.{js,ts}",
  "**/ErrorBoundary.{jsx,tsx}",
  "**/filters.{js,ts}",
  "**/*.test.{js,jsx,ts,tsx}"
];

export default [
  ...(await recursiveFlatRoutes({
    rootDirectory: "routes",
    ignoredRouteFiles
  }))
];
