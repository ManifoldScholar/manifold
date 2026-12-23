import styled from "styled-components";

export const Editor = styled.div`
  grid-column: 1 / -1;
`;

export const Error = styled.p`
  margin-block-end: 12px;
  font-family: var(--font-family-sans);
  color: var(--error-color);
`;

export const Share = styled.div`
  display: grid;
  gap: 16px;
  font-family: var(--font-family-sans);
  font-size: 16px;
`;

export const CopyField = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px 12px;
  align-items: center;

  label {
    grid-column: 1 / -1;
  }

  input {
    min-inline-size: 0;
    padding: 10px;
    font-family: var(--font-family-mono, monospace);
    font-size: 14px;
    color: inherit;
    background: transparent;
    border: 1px solid currentColor;
  }
`;
