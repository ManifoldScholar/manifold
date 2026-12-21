import { useCallback, useEffect, useRef, useState } from "react";

function getDisplayName(WrappedComponent) {
  return WrappedComponent.displayName || WrappedComponent.name || "Component";
}

/**
 * Gives a component `setScreenReaderStatus(message)`, which announces a
 * message to screen readers for a second.
 *
 * With `renderLiveRegion` false, the wrapped component places the live region
 * itself: it also receives `renderLiveRegion(role)` and
 * `currentScreenReaderStatus`.
 */
export default function withScreenReaderStatus(
  WrappedComponent,
  renderLiveRegion = true
) {
  function WithScreenReaderStatus(props) {
    const [message, setMessage] = useState(null);
    const timeout = useRef(null);

    useEffect(() => () => clearTimeout(timeout.current), []);

    const setScreenReaderStatus = useCallback(nextMessage => {
      setMessage(nextMessage);
      clearTimeout(timeout.current);
      timeout.current = setTimeout(() => setMessage(null), 1000);
    }, []);

    const liveRegion = useCallback(
      (role = "status") => {
        const roleProps =
          role === "alert"
            ? { role: "alert" }
            : { role: "status", "aria-live": "polite" };
        return (
          <div {...roleProps} aria-atomic className="screen-reader-text">
            {message}
          </div>
        );
      },
      [message]
    );

    const childProps = renderLiveRegion
      ? { setScreenReaderStatus }
      : {
          setScreenReaderStatus,
          renderLiveRegion: liveRegion,
          currentScreenReaderStatus: message
        };

    return (
      <>
        {renderLiveRegion && liveRegion()}
        <WrappedComponent {...props} {...childProps} />
      </>
    );
  }

  WithScreenReaderStatus.displayName = `WithScreenReaderStatus('${getDisplayName(
    WrappedComponent
  )})`;
  WithScreenReaderStatus.WrappedComponent = WrappedComponent;

  return WithScreenReaderStatus;
}
