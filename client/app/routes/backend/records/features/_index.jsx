import { useTranslation } from "react-i18next";
import { featuresAPI } from "api";
import loadList from "lib/react-router/loaders/loadList";
import EntitiesList, {
  Button,
  FeatureRow
} from "components/backend/list/EntitiesList";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const loader = async ({ url, context }) => {
  return loadList({ url, context, fetchFn: featuresAPI.index });
};

export const action = intentAction({
  togglePublished: ({ data }) =>
    featuresAPI.update(data.id, { attributes: { live: data.live } })
});

export default function FeaturesListRoute({ loaderData }) {
  const { t } = useTranslation();
  const { submit } = useActionSubmit();

  const togglePublished = async feature => {
    if (!feature) return;
    await submit("togglePublished", {
      id: feature.id,
      live: !feature.attributes.live
    });
  };

  const { data: features } = loaderData;

  return (
    <EntitiesList
      title={t("records.features.header")}
      titleStyle="bar"
      entityComponent={FeatureRow}
      entityComponentProps={{
        onTogglePublish: togglePublished
      }}
      entities={features}
      buttons={[
        <Button
          key="new"
          path="/backend/records/features/new"
          type="add"
          text={t("records.features.button_label")}
          authorizedFor="feature"
        />
      ]}
    />
  );
}
