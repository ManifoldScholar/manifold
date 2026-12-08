import styled from "@emotion/styled";
import { formLabelPrimary, blockLabelRound } from "theme/styles/mixins";

export const Intro = styled.p`
  font-family: var(--font-family-sans);
  color: var(--color-neutral-text-extra-light);
  margin-block-end: 24px;
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

export const LiveRegion = styled.p`
  min-block-size: 1.5em;
  margin-block: 12px 32px;
  font-family: var(--font-family-sans);
  font-size: var(--font-size-60);
`;

export const ErrorMessage = styled.p`
  color: var(--error-color);
`;

export const Section = styled.section`
  & + & {
    margin-block-start: 40px;
  }
`;

export const List = styled.dl`
  display: grid;
  grid-template-columns: minmax(14em, max-content) 1fr;
  gap: 14px 32px;
  margin-block-start: 20px;
  align-items: baseline;

  @media (max-width: 620px) {
    grid-template-columns: 1fr;
    row-gap: 4px;
  }
`;

// Groups each dt/dd pair (valid inside a dl) without affecting the grid.
export const Row = styled.div`
  display: contents;
`;

export const Label = styled.dt`
  ${formLabelPrimary}

  @media (max-width: 620px) {
    &:not(:first-of-type) {
      margin-block-start: 12px;
    }
  }
`;

export const Value = styled.dd`
  margin: 0;
  font-family: var(--font-family-heading);
  font-size: var(--font-size-60);
  color: var(--color-neutral-text-extra-light);
  overflow-wrap: anywhere;
`;

export const Status = styled.span`
  ${blockLabelRound}
  margin-inline-start: 10px;
  font-size: 10px;
  color: ${({ $status }) =>
    $status === "error" ? "var(--error-color)" : "var(--warning-color)"};
  background-color: transparent;
  border: 1px solid currentColor;
`;
