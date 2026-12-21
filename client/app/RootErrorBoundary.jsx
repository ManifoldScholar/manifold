import {
  useRouteError,
  useLoaderData,
  Scripts,
  Meta,
  useLocation
} from "react-router";
import { rawCss as globalRawCss } from "theme/styles/globalStyles";
import { get } from "lodash-es";
import { browserConfigScript } from "lib/config";
import formatError from "lib/react-router/helpers/formatError";
import useReattachStyleTag from "lib/styled-components/useReattachStyleTag";
import FatalError from "components/global/FatalError";

// Root ErrorBoundary - catches loader errors and uncaught render errors
export function ErrorBoundary() {
  const error = useRouteError();
  const location = useLocation();
  // Get loaderData for settings (typekit, etc.) - may be undefined if error in root loader
  const loaderData = useLoaderData();
  const settings = loaderData?.settings;
  const typekitId = settings
    ? get(settings, "attributes.theme.typekitId")
    : null;

  const errorProps = formatError(error, location.pathname);

  useReattachStyleTag();

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script dangerouslySetInnerHTML={{ __html: browserConfigScript }} />
        {typekitId && (
          <>
            <link
              rel="preconnect"
              href="https://use.typekit.net"
              crossOrigin=""
            />
            <link
              rel="preconnect"
              href="https://p.typekit.net"
              crossOrigin=""
            />
            <link
              rel="stylesheet"
              href={`https://use.typekit.net/${typekitId}.css`}
            />
          </>
        )}
        {/* Global CSS as a virtual-DOM <style> element — survives React's
            singleton head reconciliation, which can strip imperatively
            injected <style> tags that the render tree didn't author.
            dangerouslySetInnerHTML bypasses React's text escaping; without
            it, characters like `"` get HTML-encoded to `&quot;` inside the
            <style>, which the browser does not decode for CSS — invalidating
            the entire stylesheet. */}
        <style dangerouslySetInnerHTML={{ __html: globalRawCss }} />
        <Meta />
      </head>
      <body className="browse">
        <div id="content">
          <FatalError {...errorProps} />
        </div>
        <Scripts />
      </body>
    </html>
  );
}
