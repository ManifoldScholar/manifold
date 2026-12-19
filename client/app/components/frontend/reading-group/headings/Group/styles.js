import styled from "styled-components";

const containerGap = "30px";

export const GroupHeader = styled("header")`
  ${({ $canUpdate }) =>
    $canUpdate &&
    `
    & + * {
      margin-block-start: 60px;
    }
  `}
`;

export const Container = styled.div`
  &:not(:last-child):not(:empty) {
    padding-block-end: ${containerGap};
  }
`;

export const Flex = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
`;

export const ManageGroupContainer = styled(Flex)`
  justify-content: flex-start;
`;

export const NavContainer = styled(Container)`
  &:not(:empty) {
    padding-block-start: 20px;
  }
`;

export const Summary = styled(Container)`
  padding-block-end: ${containerGap};

  &:focus {
    outline: none;
  }
`;

export const MembershipActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  row-gap: 8px;
  max-height: none;
  margin-block-start: 20px;

  .utility-button__text {
    display: block;
  }
`;
