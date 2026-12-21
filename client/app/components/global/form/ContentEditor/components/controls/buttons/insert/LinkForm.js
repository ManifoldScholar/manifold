import React, { useId, useState } from "react";
import { FormBaseInput as Input } from "../../../../../BaseInput";
import { useTranslation } from "react-i18next";
import * as Styled from "./styles";

export default function InsertLinkForm({ urlRef, textRef, defaultValues }) {
  const { t } = useTranslation();
  const uid = useId();

  const [formValues, setFormValues] = useState({
    text: defaultValues?.text || "",
    url: defaultValues?.url || ""
  });

  return (
    <Styled.Fields>
      <Input
        value={formValues.text}
        ref={textRef}
        id={`${uid}-text`}
        name="text"
        label={t("editor.forms.link_text_label")}
        onChange={e => setFormValues({ ...formValues, text: e.target.value })}
      />
      <Input
        value={formValues.url}
        ref={urlRef}
        id={`${uid}-url`}
        required
        name="url"
        label={t("editor.forms.link_url_label")}
        onChange={e => setFormValues({ ...formValues, url: e.target.value })}
      />
    </Styled.Fields>
  );
}
