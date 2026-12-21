import { Trans } from "react-i18next";
import { useAuthentication, useSignInUpOverlay } from "hooks";
import * as Styled from "./styles";

/**
 * Banner shown in the reader annotation drawers to signed-in users whose
 * account is neither trusted nor established. Such users cannot comment,
 * annotate publicly, or see public reading groups in the picker until they
 * verify their email.
 */
export default function UnverifiedWarning() {
  const { authenticated, currentUser } = useAuthentication();
  const overlay = useSignInUpOverlay();

  if (!authenticated) return null;

  const { trusted, established } = currentUser.attributes;

  if (trusted || established) return null;

  return (
    <Styled.Wrapper>
      <Trans
        i18nKey="messages.unverified_to_comment"
        components={[
          <Styled.ProfileButton type="button" onClick={() => overlay?.show()} />
        ]}
      />
    </Styled.Wrapper>
  );
}

UnverifiedWarning.displayName = "Annotation.UnverifiedWarning";
