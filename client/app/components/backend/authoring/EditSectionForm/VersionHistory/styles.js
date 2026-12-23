import styled from "styled-components";

export const List = styled.ul`
  max-height: 50vh;
  margin-block-start: 20px;
  overflow-y: auto;
`;

export const Item = styled.li`
  display: flex;
  gap: 20px;
  align-items: center;
  justify-content: space-between;
  padding-block: 12px;
  border-block-start: 1px solid var(--color-base-neutral30);
`;

export const Details = styled.span`
  display: block;
  font-size: 14px;
`;

export const Current = styled.span`
  font-style: italic;
`;

export const Error = styled.p`
  color: var(--error-color);
`;
