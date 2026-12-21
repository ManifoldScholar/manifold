import { useRef, useCallback, useEffect, useState } from "react";
import { useFetcher, useRevalidator } from "react-router";
import { resourcePath } from "hooks/useResourceLoader";

/*
 * While an ingestion runs, polls its log messages every second and its state
 * every three, through fetchers. Once it finishes, polling stops a few seconds
 * later and the page reloads its data.
 */
export default function useFetchIngestionMessages(id, setLog) {
  const { revalidate } = useRevalidator();
  const messagesFetcher = useFetcher();
  const ingestionFetcher = useFetcher();

  const intervalRef = useRef(null);
  const ingestionIntervalRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const logIds = useRef([]);
  const startTime = useRef(null);

  // Intervals outlive renders, so they call the latest load functions
  const loadMessages = useRef(messagesFetcher.load);
  loadMessages.current = messagesFetcher.load;
  const loadIngestion = useRef(ingestionFetcher.load);
  loadIngestion.current = ingestionFetcher.load;

  const stopPollingIngestion = () => {
    clearInterval(ingestionIntervalRef.current);
    ingestionIntervalRef.current = null;
  };

  const endPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setLoading(false);
    logIds.current = [];
    revalidate();
  }, [revalidate]);

  const messages = messagesFetcher.data?.data;
  useEffect(() => {
    if (!messages) return;
    messages.forEach(({ attributes: message }) => {
      if (!message?.id || !message.payload) return;
      if (logIds.current.includes(message.id)) return;
      logIds.current = [...logIds.current, message.id];
      if (message.kind === "log" && message.payload[0] !== "DEBUG")
        setLog(log => log.concat("\n").concat(message.payload[1]));
    });
  }, [messages, setLog]);

  const ingestionState = ingestionFetcher.data?.data?.attributes?.state;
  useEffect(() => {
    if (ingestionState !== "finished" || !ingestionIntervalRef.current) return;
    stopPollingIngestion();
    setTimeout(endPolling, 8000);
  }, [ingestionState, endPolling]);

  const startPolling = useCallback(() => {
    if (intervalRef.current) return;

    if (!ingestionIntervalRef.current)
      ingestionIntervalRef.current = setInterval(
        () => loadIngestion.current(`/data/ingestions/${id}/state`),
        3000
      );

    setLoading(true);

    const now = new Date();
    now.setSeconds(now.getSeconds() - 5);
    startTime.current = now.toISOString();

    intervalRef.current = setInterval(
      () =>
        loadMessages.current(
          resourcePath(`/data/ingestions/${id}/messages`, {
            since: startTime.current
          })
        ),
      1000
    );
  }, [id]);

  useEffect(() => {
    return () => {
      stopPollingIngestion();
      endPolling();
    };
    /* eslint-disable-next-line react-hooks/exhaustive-deps -- stop polling only on unmount */
  }, []);

  return { startPolling, loading };
}
