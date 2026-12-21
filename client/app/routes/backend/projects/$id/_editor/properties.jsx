import { useCallback } from "react";
import { useFetcher, useOutletContext } from "react-router";
import { useTranslation } from "react-i18next";
import mergeImageAltText from "lib/react-router/helpers/mergeImageAltText";
import Project from "components/backend/project";
import Form from "components/global/form";
import FormContainer from "components/global/form/Container";
import { subjectsAPI, journalVolumesAPI, projectsAPI, tagsAPI } from "api";
import formAction from "lib/react-router/helpers/formAction";
import { useSettings } from "hooks";
import useActionSubmit from "hooks/useActionSubmit";

export const action = formAction({
  mutation: ({ data, params }) => projectsAPI.update(params.id, data)
});

export default function ProjectProperties() {
  const project = useOutletContext();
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

  const { journal, journalIssue } = project.relationships;

  const createSubjectFromValue = name => {
    return submitSubject("create", {
      subject: { type: "subject", attributes: { name } }
    }).then(({ result }) => result);
  };

  const fetchJournalVolumes = useCallback(() => {
    if (!journal) return [];
    return journalVolumesAPI.index(journal.id);
  }, [journal]);

  const formatData = data => {
    const { avatar, ...rest } = mergeImageAltText(data?.attributes, "avatar");
    const { subjects, journalVolume } = data.relationships ?? {};

    const relationships = {
      ...(subjects && { subjects: { data: subjects } }),
      ...(journalVolume && {
        journalVolume: {
          data: journalVolume
        }
      })
    };

    return {
      relationships,
      attributes: { ...(avatar ? { avatar } : {}), ...rest }
    };
  };

  return (
    <section>
      <FormContainer.Form
        model={project}
        fetcher={fetcher}
        className="form-secondary"
        formatData={formatData}
        notifyOnSuccess
      >
        {getModelValue => (
          <>
            <Form.FieldGroup label={t("projects.forms.properties.header")}>
              <Form.TextInput
                wide
                validation={["required"]}
                focusOnMount
                label={t("projects.forms.title_label")}
                name="attributes[title]"
                placeholder={t("projects.forms.title_placeholder")}
              />
              <Form.TextInput
                wide
                label={t("projects.forms.subtitle_label")}
                name="attributes[subtitle]"
                placeholder={t("projects.forms.subtitle_placeholder")}
              />
              {journalIssue && (
                <>
                  <Form.TextInput
                    label={t("issues.forms.number_label")}
                    wide
                    name="attributes[journalIssueNumber]"
                  />
                  <Form.NumberInput
                    label={t("issues.forms.sort_number_label")}
                    wide
                    name="attributes[journalIssuePendingSortTitle]"
                    placeholder={t("issues.forms.sort_number_placeholder")}
                    instructions={t("issues.forms.sort_number_instructions")}
                  />
                  <Form.Picker
                    instructions={t("issues.forms.volume_instructions")}
                    wide
                    belongsTo
                    label={t("issues.forms.volume_label")}
                    name="relationships[journalVolume]"
                    optionToLabel={volume => volume.attributes.number}
                    predictive
                    listStyle={"rows"}
                    options={fetchJournalVolumes}
                  />
                </>
              )}
              <Form.DatePicker
                label={t("projects.forms.properties.pub_date_label")}
                name="attributes[publicationDate]"
              />
              <Form.TextInput
                wide
                label={t("projects.forms.properties.slug_label")}
                name="attributes[pendingSlug]"
                placeholder={t("projects.forms.properties.slug_placeholder")}
              />
              {showExternalId && (
                <Form.TextInput
                  wide
                  label={t("projects.forms.properties.external_id_label")}
                  name="attributes[externalIdentifier]"
                  placeholder={t(
                    "projects.forms.properties.external_id_placeholder"
                  )}
                  instructions={t(
                    "projects.forms.properties.external_id_instructions"
                  )}
                />
              )}
              <Project.Form.AvatarBuilder wide />
            </Form.FieldGroup>
            <Form.FieldGroup
              label={t("projects.forms.properties.taxonomy_header")}
            >
              <Form.Picker
                label={t("projects.forms.properties.subjects_label")}
                listStyle={"well"}
                name="relationships[subjects]"
                options={subjectsAPI.index}
                optionToLabel={subject => subject.attributes.name}
                newToValue={createSubjectFromValue}
                placeholder={t(
                  "projects.forms.properties.subjects_placeholder"
                )}
                listRowComponent="SubjectRow"
              />

              <Form.Picker
                label={t("projects.forms.properties.tags_label")}
                listStyle="well"
                listRowComponent="StringRow"
                name="attributes[tagList]"
                placeholder={t("projects.forms.properties.tags_placeholder")}
                options={tagsAPI.index}
                optionToLabel={tag => tag.attributes.name}
                optionToValue={tag => tag.attributes.name}
                allowNew
              />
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
                  "projects.forms.properties.social_image_instructions"
                )}
              />
            </Form.FieldGroup>
            <Form.FieldGroup
              label={t("projects.forms.properties.visibility_header")}
            >
              <Form.Switch
                wide
                label={t("projects.forms.properties.draft_mode_label")}
                name="attributes[draft]"
                instructions={t(
                  "projects.forms.properties.draft_mode_instructions"
                )}
              />
              {!getModelValue("attributes[draft]") && (
                <>
                  <Form.Switch
                    wide
                    label={t(
                      "projects.forms.properties.exclude_from_oai_label"
                    )}
                    name="attributes[excludeFromOAI]"
                    instructions={t(
                      "projects.forms.properties.exclude_from_oai_instructions"
                    )}
                  />
                  {!getModelValue("attributes[excludeFromOAI]") &&
                    !journalIssue && (
                      <Form.Switch
                        wide
                        label={t(
                          "projects.forms.properties.exclude_from_directory_label"
                        )}
                        name="attributes[excludeFromDirectory]"
                        instructions={t(
                          "projects.forms.properties.exclude_from_directory_instructions"
                        )}
                      />
                    )}
                </>
              )}
            </Form.FieldGroup>
            <Form.FieldGroup
              label={t("projects.forms.properties.presentation_header")}
            >
              <Form.Switch
                wide
                label={t("projects.forms.properties.featured_label")}
                name="attributes[featured]"
                instructions={t(
                  "projects.forms.properties.featured_instructions"
                )}
              />
              <Form.Switch
                wide
                label={t("projects.forms.properties.finished_label")}
                name="attributes[finished]"
                instructions={t(
                  "projects.forms.properties.finished_instructions"
                )}
              />
              <Form.Select
                label={t("projects.forms.properties.standalone_label")}
                wide
                name="attributes[standaloneMode]"
                options={[
                  {
                    value: "disabled",
                    label: t(
                      "projects.forms.properties.standalone_options.disabled"
                    )
                  },
                  {
                    value: "enabled",
                    label: t(
                      "projects.forms.properties.standalone_options.enabled"
                    )
                  },
                  {
                    value: "enforced",
                    label: t(
                      "projects.forms.properties.standalone_options.enforced"
                    )
                  }
                ]}
                instructions={t(
                  "projects.forms.properties.standalone_instructions"
                )}
              />
              <Form.TextInput
                label={t("projects.forms.properties.top_bar_text_label")}
                name="attributes[standaloneModePressBarText]"
                instructions={t(
                  "projects.forms.properties.top_bar_text_instructions"
                )}
              />
              <Form.TextInput
                label={t("projects.forms.properties.top_bar_url_label")}
                name="attributes[standaloneModePressBarUrl]"
                instructions={t(
                  "projects.forms.properties.top_bar_url_instructions"
                )}
              />
            </Form.FieldGroup>
            <Form.FieldGroup
              label={t("projects.forms.properties.restrictions_header")}
            >
              <Form.Switch
                wide
                label={t("projects.forms.properties.disable_public_label")}
                name="attributes[disableEngagement]"
                instructions={t(
                  "projects.forms.properties.disable_public_instructions"
                )}
              />
            </Form.FieldGroup>
            <Form.Save text={t("projects.forms.properties.save")} />
          </>
        )}
      </FormContainer.Form>
    </section>
  );
}
