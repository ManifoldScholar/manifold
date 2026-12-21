import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import NavigationBlocker from "components/global/router/NavigationBlocker";
import Heading from "./Heading";
import Actions from "./Actions";
import Log from "./Log";
import { useNotifications } from "hooks";
import useActionSubmit from "hooks/useActionSubmit";
import useFetchIngestionMessages from "./useFetchIngestionMessages";

export default function IngestContainer({ ingestion, section }) {
  const { ingestionId } = useParams();
  const { t } = useTranslation();

  const [log, setLog] = useState("Ready to ingest...");

  const { loading, startPolling } = useFetchIngestionMessages(
    ingestionId,
    setLog
  );

  const { submit } = useActionSubmit("/actions/ingestions");

  const { addNotification } = useNotifications();

  const notifyError = error =>
    addNotification({
      level: 0,
      id: `INGESTION_ERROR`,
      heading: t("texts.ingestion.error.heading"),
      body: error.message,
      expiration: 0,
      scope: ingestion.attributes.state !== "sleeping" ? "global" : "drawer"
    });

  const onReset = async () => {
    if (loading) return;
    try {
      await submit("reset", { id: ingestionId });
      setLog("Ready to ingest...");
    } catch (error) {
      notifyError(error);
    }
  };

  const onStart = async () => {
    if (loading) return;
    try {
      await submit("process", { id: ingestionId });
      setLog(log.concat("\n").concat("Starting ingestion..."));
      startPolling();
    } catch (error) {
      notifyError(error);
    }
  };

  if (!ingestion) return null;

  const {
    attributes: { state, availableEvents }
  } = ingestion;

  return (
    <>
      <NavigationBlocker
        message={t("messages.unsaved_changes")}
        when={loading}
      />
      <div className="ingestion-output">
        <Heading
          ingestion={ingestion}
          reingestion={state !== "sleeping"}
          sectionIngest={section}
          loading={loading}
        />
        <Actions
          ingestion={ingestion}
          onStart={onStart}
          isSection={section}
          loading={loading}
        />
        <Log
          log={log}
          onReset={onReset}
          canReset={!loading && availableEvents.includes("reset")}
        />
      </div>
    </>
  );
}

IngestContainer.displayName = "Ingestion.Container";
