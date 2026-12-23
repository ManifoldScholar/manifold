import { useContext, useEffect, useRef } from "react";
import { FormContext } from "contexts";

/**
 * Runs `task` when the surrounding form is submitted, before it's sent. For a
 * field that saves something of its own. If the task's promise rejects, the form
 * isn't sent; showing why is up to the field.
 *
 * Set `unsaved` while the field holds changes that leaving the page would lose.
 */
export default function useBeforeSubmit(task, { unsaved = false } = {}) {
  const { registerTask, setTaskUnsaved } = useContext(FormContext);
  const latest = useRef(task);

  useEffect(() => {
    latest.current = task;
  });

  useEffect(() => registerTask(() => latest.current()), [registerTask]);

  useEffect(() => {
    setTaskUnsaved(unsaved);
    return () => setTaskUnsaved(false);
  }, [setTaskUnsaved, unsaved]);
}
