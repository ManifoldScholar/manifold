import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Layout from "backend/components/layout";
import PageHeader from "backend/components/layout/PageHeader";
import Form from "global/components/form";
import { diagnosticsAPI } from "api";
import { useApiCallback } from "hooks";
import * as Styled from "./styles";

// TODO: Localize this page before release. The UI strings below should move
// to a "diagnostics" block and use t(). The section and item labels and values
// come from the API (Diagnostics::Report) in English too, we need to 
// decide whether the API should return translation keys if the client maps 
// keys to strings. The copied Markdown should probably stay in English.
const STRINGS = {
  intro:
    "Information about this Manifold instance to include when you report a bug on GitHub or the Manifold forum. Secret values are never shown.",
  copy: "Copy as Markdown",
  refresh: "Refresh",
  refreshing: "Refreshing…",
  copied: "Copied diagnostics to the clipboard.",
  copyFailed: "Could not copy. Select the text on this page instead.",
  loadFailed: "Could not load diagnostics. Try refreshing.",
  markdownHeading: "Manifold diagnostics"
};

const STATUS_LABELS = {
  warning: "Warning",
  error: "Error"
};

const BUTTON_CLASS =
  "button-secondary button-secondary--dull button-secondary--outlined";

function toMarkdown(sections) {
  const lines = [`## ${STRINGS.markdownHeading}`, ""];

  sections.forEach(section => {
    lines.push(`### ${section.label}`);
    section.items.forEach(item => {
      const status = STATUS_LABELS[item.status];
      lines.push(
        `- ${item.label}: ${item.value}${status ? ` (${status})` : ""}`
      );
    });
    lines.push("");
  });

  return lines.join("\n").trim();
}

export default function SettingsDiagnosticsContainer() {
  const { t } = useTranslation();
  const fetchDiagnostics = useApiCallback(diagnosticsAPI.show);

  const [sections, setSections] = useState(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await fetchDiagnostics();
      setSections(response?.data?.attributes?.sections ?? []);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [fetchDiagnostics]);

  useEffect(() => {
    load();
    // Load once on mount; the Refresh button reloads on demand.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopy = useCallback(async () => {
    if (!sections) return;
    try {
      await navigator.clipboard.writeText(toMarkdown(sections));
      setCopyMessage(STRINGS.copied);
    } catch {
      setCopyMessage(STRINGS.copyFailed);
    }
    setTimeout(() => setCopyMessage(""), 4000);
  }, [sections]);

  return (
    <section>
      <PageHeader title={t("titles.diagnostics")} type="settings" />
      <Layout.BackendPanel>
        <Styled.Intro>{STRINGS.intro}</Styled.Intro>
        <Styled.Actions>
          <button
            type="button"
            className={BUTTON_CLASS}
            onClick={handleCopy}
            disabled={!sections?.length}
          >
            {STRINGS.copy}
          </button>
          <button
            type="button"
            className={BUTTON_CLASS}
            onClick={load}
            disabled={loading}
          >
            {loading ? STRINGS.refreshing : STRINGS.refresh}
          </button>
        </Styled.Actions>
        <Styled.LiveRegion role="status" aria-live="polite">
          {copyMessage}
        </Styled.LiveRegion>
        {error && (
          <Styled.ErrorMessage role="alert">
            {STRINGS.loadFailed}
          </Styled.ErrorMessage>
        )}
        {sections?.map(section => {
          const headingId = `diagnostics-${section.key}`;

          return (
            <Styled.Section key={section.key} aria-labelledby={headingId}>
              <Form.SectionLabel label={section.label} id={headingId} />
              <Styled.List>
                {section.items.map(item => (
                  <Styled.Row key={item.label}>
                    <Styled.Label>{item.label}</Styled.Label>
                    <Styled.Value>
                      {item.value}
                      {STATUS_LABELS[item.status] && (
                        <Styled.Status $status={item.status}>
                          {STATUS_LABELS[item.status]}
                        </Styled.Status>
                      )}
                    </Styled.Value>
                  </Styled.Row>
                ))}
              </Styled.List>
            </Styled.Section>
          );
        })}
      </Layout.BackendPanel>
    </section>
  );
}
