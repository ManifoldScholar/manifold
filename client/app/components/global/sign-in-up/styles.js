import styled from "styled-components";
import GlobalForm from "components/global/form/Container";
import { buttonUnstyled } from "theme/styles/mixins";

export const Form = styled(GlobalForm.Form)`
  --Form-row-gap: 0;

  input {
    color: var(--color-neutral-text-extra-dark);
    border-color: var(--input-border-color);
    width: 100%;
  }

  input[type="text"],
  input[type="password"],
  input[type="email"] {
    color: var(--color-neutral-text-dark);

    &:disabled {
      color: hsl(from var(--color-neutral-text-dark) h s l / 70%);
      pointer-events: none;
    }
  }

  .button-secondary {
    display: flex;
    margin-top: 30px;
  }

  .button-secondary,
  input[type="text"],
  input[type="password"],
  input[type="email"] {
    &:focus-visible {
      outline: var(--outline-width) solid var(--focus-color);
      outline-offset: 2.5px;
    }
  }
`;

export const LinksWrapper = styled.div`
  margin-block-start: 25px;
`;

export const ViewLink = styled.button`
  ${buttonUnstyled}
  display: block;
  font-style: italic;
  text-decoration: underline;
  font-family: var(--font-family-copy);

  & + & {
    margin-block-start: 14px;
    margin-left: 0;
  }

  &:focus-visible {
    color: var(--hover-color);
  }
`;
