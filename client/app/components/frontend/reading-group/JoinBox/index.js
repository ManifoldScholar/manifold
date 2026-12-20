import { useState, useEffect, useCallback, useId, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useFetcher, useSearchParams } from "react-router";
import { useAuthentication, useConfirmation } from "hooks";
import { has, template } from "lodash-es";
import Dialog from "components/global/dialog";
import ActionBox from "components/frontend/reading-group/ActionBox";
import queryString from "query-string";
import * as Styled from "./styles";

function JoinBox({ readingGroup }) {
  const { t } = useTranslation();
  const location = useLocation();
  const [, setSearchParams] = useSearchParams();
  const { currentUser } = useAuthentication();
  const fetcher = useFetcher();
  const { confirm, confirmation } = useConfirmation();
  const [code, setCode] = useState("");
  const id = useId();
  const handledJoinCode = useRef(null);
  // Looks a group up by its code. Fetchers reload after every action, so
  // only answers to a lookup we asked for are acted on.
  const lookup = useFetcher();
  const lookingUp = useRef(false);

  const messages = t("messages.reading_group.join", {
    name: readingGroup,
    returnObjects: true
  });

  const handleFailure = useCallback(() => {
    const heading = messages.join_failure_heading;
    const message = messages.join_failure_message;
    confirm({
      heading,
      message
    });
  }, [messages, confirm]);

  // Removes the invitation code from the URL so the join prompt does not
  // reappear on remount or reload.
  const clearJoinParam = useCallback(() => {
    setSearchParams(
      prev => {
        const next = new URLSearchParams(prev);
        next.delete("join");
        return next;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  const doJoin = useCallback(
    readingGroupData => {
      fetcher.submit(
        JSON.stringify({
          intent: "join",
          userId: currentUser.id,
          readingGroupId: readingGroupData.id
        }),
        {
          method: "post",
          encType: "application/json",
          action: "/actions/reading-group-membership"
        }
      );
    },
    [currentUser, fetcher]
  );

  useEffect(() => {
    if (fetcher.data?.success) {
      setCode("");
      clearJoinParam();
    }
    if (fetcher.data?.errors) {
      handleFailure();
    }
  }, [fetcher.data]); // eslint-disable-line react-hooks/exhaustive-deps -- respond once per response

  const openConfirmation = useCallback(
    readingGroupData => {
      const heading = messages.heading;
      const message = messages.message;
      const compiledMessage = template(message)({
        readingGroup: readingGroupData
      });
      confirm({
        heading,
        message: compiledMessage,
        callback: closeDialog => {
          doJoin(readingGroupData);
          closeDialog();
        }
      });
    },
    [messages, confirm, doJoin]
  );

  const openNotFound = useCallback(() => {
    const heading = messages.join_not_found_heading;
    const message = messages.join_not_found_message;
    confirm({
      heading,
      message,
      rejectLabel: t("common.okay")
    });
  }, [messages, confirm, t]);

  const { load: loadGroup } = lookup;
  const findGroup = useCallback(
    joinCode => {
      lookingUp.current = true;
      loadGroup(`/data/reading-groups/${encodeURIComponent(joinCode)}/details`);
    },
    [loadGroup]
  );

  useEffect(() => {
    if (!lookingUp.current || lookup.state !== "idle" || !lookup.data) return;
    lookingUp.current = false;
    if (lookup.data.data) openConfirmation(lookup.data.data);
    else openNotFound();
  }, [lookup.state, lookup.data]); // eslint-disable-line react-hooks/exhaustive-deps -- respond once per lookup

  useEffect(() => {
    const query = queryString.parse(location.search);
    if (!has(query, "join")) return;

    const joinCode = query.join;
    // The callbacks in the dependency array change identity on every render,
    // so this ref ensures each join code from the URL is looked up only once.
    if (handledJoinCode.current === joinCode) return;
    handledJoinCode.current = joinCode;

    setCode(joinCode);
    findGroup(joinCode);
  }, [location.search, findGroup]);

  const updateCode = event => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopImmediatePropagation();
    }
    const newCode = event.target.value;
    setCode(newCode);
  };

  const handleSubmit = (event = null) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopImmediatePropagation();
    }
    findGroup(code);
  };

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <ActionBox
        title={t("forms.join_group.title")}
        instructions={t("forms.join_group.instructions")}
        actions={
          <Styled.Form onSubmit={handleSubmit}>
            <Styled.Label htmlFor={id}>
              <span className="screen-reader-text">
                {t("forms.join_group.join_code")}
              </span>
              <Styled.Input
                id={id}
                value={code}
                onChange={updateCode}
                placeholder={t("forms.join_group.code_placeholder")}
                required
              />
            </Styled.Label>
            <Styled.Button type="submit">
              {t("forms.join_group.button_label")}
            </Styled.Button>
          </Styled.Form>
        }
      />
    </>
  );
}

export default JoinBox;
