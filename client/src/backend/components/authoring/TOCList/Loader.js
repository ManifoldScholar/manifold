import loadable from "@loadable/component";
import { ErrorBoundary, useErrorHandler } from "react-error-boundary";
import { useTranslation } from "react-i18next";
import * as Styled from "./styles";

const Loading = ({ timedOut, retry }) => {
  const handleTimeOut = useErrorHandler();
  if (timedOut) handleTimeOut({ timeout: retry });
  return null;
};

const TOCList = loadable(() => import("./List"));

const Fallback = ({ error }) => {
  const { t } = useTranslation();

  return (
    <Styled.Error>
      {t("errors.toc_load", { message: error.message })}
    </Styled.Error>
  );
};

export default function Loader(props) {
  return (
    <ErrorBoundary FallbackComponent={Fallback}>
      <TOCList fallback={Loading} {...props} />
    </ErrorBoundary>
  );
}
