import { useEffect, useState } from "react";
import Dialog from "components/global/NativeDialog";
import ResourcePreview from "components/frontend/resource/Preview";
import ResourceCollectionSlideshow from "components/frontend/resource-list/SlideShow/Fetcher";
import useLoaderCollection from "hooks/useLoaderCollection";

const EXIT_TRANSITION_MS = 200;

export default function ResourceAnnotationDialog({
  resource,
  textId,
  destroyAnnotation,
  open,
  ...dialog
}) {
  const resources = useLoaderCollection("resources");
  const resourceCollections = useLoaderCollection("resource_collections");

  const resourceEntity =
    resource.type === "resourceCollection"
      ? resourceCollections.find(c => c.id === resource.id)
      : resources.find(r => r.id === resource.id);

  const [renderContent, setRenderContent] = useState(open);

  useEffect(() => {
    if (open) {
      setRenderContent(true);
      return undefined;
    }

    const timer = setTimeout(() => setRenderContent(false), EXIT_TRANSITION_MS);
    return () => clearTimeout(timer);
  }, [open]);

  if (!resourceEntity) return null;

  const renderPreview =
    resource.type === "resourceCollection" ? (
      <ResourceCollectionSlideshow resourceCollection={resourceEntity} />
    ) : (
      <ResourcePreview
        resource={resourceEntity}
        textId={textId}
        destroyAnnotation={destroyAnnotation}
      />
    );

  return (
    <Dialog
      title={
        resourceEntity?.attributes.titlePlaintext ??
        resourceEntity?.attributes.title
      }
      open={open}
      {...dialog}
    >
      {(open || renderContent) && renderPreview}
    </Dialog>
  );
}
