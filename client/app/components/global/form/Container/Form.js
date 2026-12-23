import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import Developer from "components/global/developer";
import { get, has, isFunction, isPlainObject, set, unset } from "lodash-es";
import { brackets2dots } from "utils/string";
import NavigationBlocker from "components/global/router/NavigationBlocker";
import { FormContext } from "contexts";
import { useNotifications } from "hooks";
import { areValuesEqualish, hasChanges, adjustRelationships } from "./helpers";
import * as Styled from "./styles";

export default function FormContainer({
  model,
  children,
  fetcher,
  submit,
  action,
  errors: errorsProp = [],
  onDirty,
  formatData,
  notifyOnSuccess = false,
  doNotWarn = false,
  debug = false,
  groupErrors = false,
  groupErrorsStyle,
  className = "form-secondary",
  style = {},
  formRef,
  notificationScope
}) {
  const { t } = useTranslation();
  const { addNotification } = useNotifications();

  const defaultModel = useMemo(
    () => ({ attributes: {}, relationships: {} }),
    []
  );
  const initialModel = model || defaultModel;

  const [source, setSource] = useState(initialModel);
  const [dirty, setDirty] = useState({ attributes: {}, relationships: {} });
  const [changed, setChanged] = useState(false);

  // Reset form when model changes
  useEffect(() => {
    setSource(initialModel);
    setDirty({ attributes: {}, relationships: {} });
    setChanged(false);
  }, [initialModel]);

  // Notify parent of dirty state changes
  useEffect(() => {
    if (onDirty) onDirty(dirty);
  }, [dirty, onDirty]);

  // Show success notification after form submission
  useEffect(() => {
    if (
      !notifyOnSuccess ||
      !fetcher?.data?.success ||
      fetcher?.state !== "idle"
    )
      return;

    const title = source?.attributes?.title || source?.attributes?.name;
    const defaultNotification = {
      level: 0,
      heading: t("notifications.form_save_success_heading"),
      body: title
        ? t("notifications.form_save_success_body", { title })
        : undefined,
      expiration: 5000
    };

    const notification =
      typeof notifyOnSuccess === "object"
        ? { ...defaultNotification, ...notifyOnSuccess }
        : defaultNotification;

    addNotification({
      id: `FORM_SUCCESS_${Date.now()}`,
      ...notification,
      ...(notificationScope ? { scope: notificationScope } : {})
    });
  }, [fetcher?.data?.success, fetcher?.state]); // eslint-disable-line react-hooks/exhaustive-deps -- notify once per successful response

  const setValue = useCallback(
    (path, value, triggersDirty = true) => {
      if (value === undefined) return;

      const sourceValue = get(source, path);

      setDirty(prevDirty => {
        const newDirty = { ...prevDirty };

        // If new value matches source value, unset from dirty
        if (areValuesEqualish(value, sourceValue)) {
          unset(newDirty, path);
          // Handle nested hash cleanup
          const depth = path.split(".").length;
          if (depth > 2) {
            const parentPath = path.substr(0, path.lastIndexOf("."));
            const parent = get(newDirty, parentPath);
            if (isPlainObject(parent) && Object.keys(parent).length === 0) {
              unset(newDirty, parentPath);
            }
          }
        } else {
          set(newDirty, path, value);
        }

        // Update changed state if this triggers dirty
        if (triggersDirty) {
          setChanged(hasChanges(newDirty, source));
        }

        return newDirty;
      });
    },
    [source]
  );

  const getModelValue = useCallback(
    inputName => {
      const path = brackets2dots(inputName);
      if (has(dirty, path)) return get(dirty, path);
      if (has(source, path)) return get(source, path);
      return null;
    },
    [dirty, source]
  );

  // Work that fields do before the form is sent: see useBeforeSubmit
  const tasks = useRef(new Set());
  const runningTasks = useRef(false);
  const [taskUnsaved, setTaskUnsaved] = useState(false);
  const registerTask = useCallback(task => {
    tasks.current.add(task);
    return () => tasks.current.delete(task);
  }, []);

  const send = useCallback(() => {
    const data = formatData
      ? formatData(dirty, source)
      : {
          attributes: { ...source.attributes, ...dirty.attributes },
          relationships: adjustRelationships(dirty.relationships)
        };

    const json = JSON.stringify(data);

    if (fetcher) {
      fetcher.submit(json, {
        method: "post",
        encType: "application/json",
        ...(action ? { action } : {})
      });
    } else if (submit) {
      submit(json, {
        method: "post",
        encType: "application/json"
      });
    }
  }, [dirty, source, formatData, fetcher, submit, action]);

  // The values can change while tasks run, so send the latest
  const latestSend = useRef(send);
  useEffect(() => {
    latestSend.current = send;
  }, [send]);

  const handleSubmit = useCallback(
    async event => {
      if (event) event.preventDefault();
      if (tasks.current.size === 0) {
        send();
        return;
      }

      if (runningTasks.current) return;
      runningTasks.current = true;
      try {
        await Promise.all([...tasks.current].map(task => task()));
      } catch {
        // The field that failed says so
        return;
      } finally {
        runningTasks.current = false;
      }
      latestSend.current();
    },
    [send]
  );

  // Errors from fetcher.data or passed prop (from actionData)
  const errors = fetcher?.data?.errors || errorsProp;
  const globalErrors = errors?.filter(e => !e?.source?.pointer) ?? null;

  const contextValue = useMemo(
    () => ({
      actions: { setValue },
      dirtyModel: dirty,
      sourceModel: source,
      getModelValue,
      triggerSubmit: handleSubmit,
      registerTask,
      setTaskUnsaved,
      isSubmitting: fetcher?.state === "submitting",
      styleType: className.includes("form-secondary") ? "secondary" : "primary",
      ...(groupErrors ? {} : { errors })
    }),
    [
      setValue,
      dirty,
      source,
      getModelValue,
      handleSubmit,
      registerTask,
      className,
      groupErrors,
      errors,
      fetcher?.state
    ]
  );

  const isBlocking =
    !doNotWarn && ((!fetcher?.data?.success && changed) || taskUnsaved);

  const errorsToRender = errors?.length
    ? groupErrors
      ? errors
      : globalErrors
    : null;

  return (
    <>
      {debug && <Developer.Debugger object={{ source, dirty, errors }} />}
      <NavigationBlocker
        when={isBlocking}
        message={t("messages.unsaved_changes")}
      />
      {!!errorsToRender && (
        <Styled.ErrorGroup
          containerStyle={groupErrorsStyle}
          name="*"
          errors={errorsToRender}
        />
      )}
      <Styled.Form
        ref={formRef}
        style={style}
        onSubmit={handleSubmit}
        className={className}
        data-id="submit"
      >
        <FormContext.Provider value={contextValue}>
          {isFunction(children) ? children(getModelValue) : children}
        </FormContext.Provider>
      </Styled.Form>
    </>
  );
}

FormContainer.displayName = "Form.Form";

FormContainer.propTypes = {
  model: PropTypes.object,
  children: PropTypes.oneOfType([
    PropTypes.func,
    PropTypes.array,
    PropTypes.element
  ]),
  fetcher: PropTypes.shape({
    submit: PropTypes.func.isRequired,
    state: PropTypes.string,
    data: PropTypes.object
  }),
  submit: PropTypes.func,
  action: PropTypes.string,
  errors: PropTypes.array,
  onDirty: PropTypes.func,
  formatData: PropTypes.func,
  notifyOnSuccess: PropTypes.oneOfType([PropTypes.bool, PropTypes.object]),
  doNotWarn: PropTypes.bool,
  debug: PropTypes.bool,
  groupErrors: PropTypes.bool,
  groupErrorsStyle: PropTypes.object,
  className: PropTypes.string,
  style: PropTypes.object,
  formRef: PropTypes.oneOfType([
    PropTypes.func,
    PropTypes.shape({ current: PropTypes.any })
  ]),
  notificationScope: PropTypes.string
};
