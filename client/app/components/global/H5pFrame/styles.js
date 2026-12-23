import styled from "styled-components";

// The height applies until the activity reports its own
export const Frame = styled.iframe`
  display: block;
  inline-size: 100%;
  max-inline-size: 100%;
  block-size: ${({ $height }) => $height ?? 400}px;
  background: var(--color-base-neutral-white);
  border: 0;
`;
