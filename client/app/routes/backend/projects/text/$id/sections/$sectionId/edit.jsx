import { useContext, useMemo, useState } from "react";
import { redirect, useOutletContext, useFetcher } from "react-router";
import { sectionsAPI, sectionDraftsAPI, queryApi } from "api";
import { AppContext } from "app/contexts";
import loadEntity from "lib/react-router/loaders/loadEntity";
import handleActionError from "lib/react-router/helpers/handleActionError";
import EditSectionForm from "components/backend/authoring/EditSectionForm";

export const handle = { drawer: "editor" };

export const loader = async ({ params, context, url }) => {
  const [section, draft] = await Promise.all([
    loadEntity({
      context,
      fetchFn: () => sectionsAPI.show(params.sectionId, params.id),
      url
    }),
    // Don't let a missing draft keep anyone from the section
    queryApi(sectionDraftsAPI.show(params.sectionId), context).then(
      response => response?.data ?? null,
      () => null
    )
  ]);
  return { section, draft };
};

export async function action({ request, context, params }) {
  const data = await request.json();
  const { intent, ...sectionData } = data;
  try {
    const result = await queryApi(
      sectionsAPI.update(params.sectionId, sectionData),
      context
    );
    if (result?.errors) return { errors: result.errors };
    if (intent === "close") {
      throw redirect(`/backend/projects/text/${params.id}/sections`);
    }
    return { success: true };
  } catch (error) {
    return handleActionError(error);
  }
}

export default function EditSection({ loaderData }) {
  const { draft } = loaderData;
  const { name, body } = loaderData.section.attributes;
  // The form drops unsaved changes when its model is replaced, and React Router
  // reloads the section even after a save that failed
  const section = useMemo(() => loaderData.section, [name, body]); // eslint-disable-line react-hooks/exhaustive-deps
  const { auth } = useContext(AppContext);
  const fetcher = useFetcher();
  const text = useOutletContext();

  // Slate only reads its value once, so replacing its text needs a new editor
  const [resets, setResets] = useState(0);

  const appliesToAllStylesheets = text.relationships.stylesheets
    ?.filter(s => s.attributes.appliesToAllTextSections)
    .map(s => s.id);

  const appliedStylesheets =
    text?.relationships?.stylesheets?.filter(s =>
      appliesToAllStylesheets?.includes(s.id)
    ) ?? [];

  const stylesheets = Array.isArray(section?.relationships?.stylesheets)
    ? [...section.relationships.stylesheets, ...appliedStylesheets]
    : [...appliedStylesheets];

  return (
    <EditSectionForm
      key={resets}
      onReset={() => setResets(count => count + 1)}
      section={section}
      draft={draft}
      userId={auth.user.id}
      textId={text.id}
      fetcher={fetcher}
      stylesheets={stylesheets}
    />
  );
}
