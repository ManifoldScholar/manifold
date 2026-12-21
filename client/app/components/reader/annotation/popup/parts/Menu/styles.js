import styled from "styled-components";
import { outlineOnFocus } from "theme/styles/mixins";
import { Composite } from "@ariakit/react";

const transitionDuration = "0.3s";

export const Menu = styled(Composite)`
  position: absolute;
  top: 0;
  left: 50%;
  display: block;
  color: var(--menu-color);
  background-color: var(--menu-bg-color);
  border-radius: var(--box-border-radius);
  box-shadow: 0 12px 32px 3px rgba(0, 0, 0, 0.3);
  opacity: 0;
  pointer-events: none;
  transition:
    opacity ${transitionDuration} var(--transition-timing-function),
    transform ${transitionDuration} var(--transition-timing-function);
  transform: translateX(25%);
  min-width: 244px;

  .scheme-dark & {
    box-shadow: 0 12px 32px -6px rgba(0, 0, 0, 0.7);
  }

  &[data-direction="down"] {
    top: 0;
  }

  &[data-direction="up"] {
    top: auto;
    bottom: 0;
  }

  &[data-active="true"] {
    opacity: 1;
    pointer-events: auto;
    transform: translateX(0);
    transition:
      opacity ${transitionDuration} var(--transition-timing-function),
      transform ${transitionDuration} var(--transition-timing-function);
  }

  &:focus {
    outline: none;
  }

  &:focus-visible {
    ${outlineOnFocus("var(--menu-bg-color)")}
    outline-offset: 2px;
  }
`;
