import { useFetcher, useOutletContext } from "react-router";
import { useTranslation } from "react-i18next";
import mergeImageAltText from "lib/react-router/helpers/mergeImageAltText";
import Project from "components/backend/project";
import Form from "components/global/form";
import FormContainer from "components/global/form/Container";
import { subjectsAPI, tagsAPI, journalsAPI } from "api";
import formAction from "lib/react-router/helpers/formAction";
import { useSettings } from "hooks";
import useActionSubmit from "hooks/useActionSubmit";

export const action = formAction({
  mutation: ({ data, params }) => journalsAPI.update(params.id, data)
});

export default function JournalProperties() {
  const journal = useOutletContext();
  const { t } = useTranslation();
  const fetcher = useFetcher();
  // Creating a subject changes nothing else on the page, so loaders stay put
  // and the form keeps its unsaved changes.
  const { submit: submitSubject } = useActionSubmit("/actions/subjects", {
    revalidate: false
  });
  const settings = useSettings();

  // Maybe extract to a global setting in the future when set of features is enabled/disabled
  // based on the instance's external IDP
  const showExternalId =
    !!settings?.attributes?.authentication?.identityProviders?.length;

  const createSubjectFromValue = name => {
    return submitSubject("create", {
      subject: { type: "subject", attributes: { name } }
    }).then(({ result }) => result);
  };

  const formatData = data => {
    const relationships = data.relationships?.subjects
      ? { subjects: { data: data.relationships?.subjects } }
      : {};

    return {
      relationships,
      attributes: mergeImageAltText(data?.attributes, "avatar")
    };
  };

  return (
    <section>
      <FormContainer.Form
        model={journal}
        fetcher={fetcher}
        className="form-secondary"
        formatData={formatData}
        notifyOnSuccess
      >
        {getModelValue => (
          <>
            <Form.FieldGroup label={t("journals.forms.properties.header")}>
              <Form.TextInput
                wide
                validation={["required"]}
                focusOnMount
                label={t("journals.forms.title_label")}
                name="attributes[title]"
                placeholder={t("journals.forms.title_placeholder")}
              />
              <Form.TextInput
                wide
                label={t("journals.forms.subtitle_label")}
                name="attributes[subtitle]"
                placeholder={t("journals.forms.subtitle_placeholder")}
              />
              <Form.TextInput
                wide
                label={t("journals.forms.properties.slug_label")}
                name="attributes[pendingSlug]"
                placeholder={t("journals.forms.properties.slug_placeholder")}
              />
              {showExternalId && (
                <Form.TextInput
                  wide
                  label={t("journals.forms.properties.external_id_label")}
                  name="attributes[externalIdentifier]"
                  placeholder={t(
                    "journals.forms.properties.external_id_placeholder"
                  )}
                  instructions={t(
                    "journals.forms.properties.external_id_instructions"
                  )}
                />
              )}
              <Project.Form.AvatarBuilder wide />
            </Form.FieldGroup>
            <Form.FieldGroup
              label={t("journals.forms.properties.presentation_header")}
            >
              <Form.Switch
                wide
                label={t("journals.forms.properties.draft_mode_label")}
                name="attributes[draft]"
                instructions={t(
                  "journals.forms.properties.draft_mode_instructions"
                )}
              />
              {!getModelValue("attributes[draft]") && (
                <>
                  <Form.Switch
                    wide
                    label={t(
                      "journals.forms.properties.exclude_from_oai_label"
                    )}
                    name="attributes[excludeFromOAI]"
                    instructions={t(
                      "journals.forms.properties.exclude_from_oai_instructions"
                    )}
                  />
                  {!getModelValue("attributes[excludeFromOAI]") && (
                    <Form.Switch
                      wide
                      label={t(
                        "journals.forms.properties.exclude_from_directory_label"
                      )}
                      name="attributes[excludeFromDirectory]"
                      instructions={t(
                        "journals.forms.properties.exclude_from_directory_instructions"
                      )}
                    />
                  )}
                </>
              )}
              <Form.Switch
                wide
                label={t("journals.forms.properties.show_home_label")}
                name="attributes[showOnHomepage]"
                instructions={t(
                  "journals.forms.properties.show_home_instructions"
                )}
              />
              {getModelValue("attributes[showOnHomepage]") && (
                <Form.NumberInput
                  wide
                  label={t("journals.forms.properties.homepage_priority_label")}
                  name="attributes[homePagePriority]"
                  placeholder="0"
                  instructions={t(
                    "journals.forms.properties.homepage_priority_instructions"
                  )}
                />
              )}
            </Form.FieldGroup>
            <Form.FieldGroup
              label={t("journals.forms.properties.social_header")}
            >
              <Form.TextInput
                label={t("journals.forms.properties.social_card_label")}
                name="attributes[socialTitle]"
                placeholder={t(
                  "journals.forms.properties.social_card_placeholder"
                )}
                instructions={t(
                  "journals.forms.properties.social_card_instructions"
                )}
              />
              <Form.TextArea
                wide
                label={t("journals.forms.properties.social_description_label")}
                name="attributes[socialDescription]"
                placeholder={t(
                  "journals.forms.properties.social_description_placeholder"
                )}
                instructions={t(
                  "journals.forms.properties.social_description_instructions"
                )}
                instructionsPosition="below"
              />
              <Form.Upload
                layout="portrait"
                label={t("journals.forms.properties.social_image_label")}
                accepts="images"
                readFrom="attributes[socialImageStyles][small]"
                name="attributes[socialImage]"
                remove="attributes[removeSocialImage]"
                instructions={t(
                  "journals.forms.properties.social_image_instructions"
                )}
              />
            </Form.FieldGroup>
            <Form.FieldGroup
              label={t("journals.forms.properties.taxonomy_header")}
            >
              <Form.Picker
                label={t("journals.forms.properties.subjects_label")}
                listStyle={"well"}
                name="relationships[subjects]"
                options={subjectsAPI.index}
                optionToLabel={subject => subject.attributes.name}
                newToValue={createSubjectFromValue}
                placeholder={t(
                  "journals.forms.properties.subjects_placeholder"
                )}
                listRowComponent="SubjectRow"
              />
              <Form.Picker
                label={t("journals.forms.properties.tags_label")}
                listStyle="well"
                listRowComponent="StringRow"
                name="attributes[tagList]"
                placeholder={t("journals.forms.properties.tags_placeholder")}
                options={tagsAPI.index}
                optionToLabel={tag => tag.attributes.name}
                optionToValue={tag => tag.attributes.name}
                allowNew
              />
            </Form.FieldGroup>
            <Form.Save text={t("journals.forms.properties.save")} />
          </>
        )}
      </FormContainer.Form>
    </section>
  );
}
