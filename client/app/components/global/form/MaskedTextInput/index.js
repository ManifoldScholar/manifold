import { useId } from "react";
import PropTypes from "prop-types";
import { isString } from "lodash-es";
import { useFormField } from "hooks";
import Instructions from "../Instructions";
import FieldWrapper from "../FieldWrapper";
import BaseLabel from "../BaseLabel";
import normalizeDoi from "./normalizeDoi";
import * as Styled from "../BaseInput/styles";

const NORMALIZERS = { doi: normalizeDoi };

/**
 * A text input that reformats what's typed, such as a DOI. `mask` names the
 * format.
 */
export default function FormMaskedTextInput({
  name,
  mask,
  placeholder,
  label,
  instructions,
  onClick,
  wide,
  autoComplete = "off"
}) {
  const id = useId();
  const { value, onChange } = useFormField(name, {
    transformValue: NORMALIZERS[mask]
  });

  return (
    <FieldWrapper className={wide ? "wide" : undefined}>
      <BaseLabel
        id={`masked-text-${id}`}
        hasInstructions={isString(instructions)}
        label={label}
      />
      <Styled.SecondaryInput
        onChange={onChange}
        value={value ?? ""}
        id={`masked-text-${id}`}
        type="text"
        placeholder={placeholder}
        onClick={onClick}
        aria-describedby={`masked-text-instructions-${id}`}
        autoComplete={autoComplete}
      />
      <Instructions
        instructions={instructions}
        id={`masked-text-instructions-${id}`}
      />
    </FieldWrapper>
  );
}

FormMaskedTextInput.displayName = "Form.MaskedTextInput";

FormMaskedTextInput.propTypes = {
  name: PropTypes.string.isRequired,
  mask: PropTypes.oneOf(Object.keys(NORMALIZERS)).isRequired,
  placeholder: PropTypes.string,
  label: PropTypes.string,
  instructions: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  onClick: PropTypes.func,
  wide: PropTypes.bool,
  autoComplete: PropTypes.string
};
