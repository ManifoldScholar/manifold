import { useEffect, useRef } from "react";

const MAX_HEIGHT = 20000;

const isHeight = value =>
  Number.isFinite(value) && value > 0 && value <= MAX_HEIGHT;

/**
 * Keeps an iframe as tall as the H5P activity in it. Returns a ref for the
 * iframe.
 *
 * Manifold's own H5P service sends `h5p:resize`. Other sites that host H5P, such
 * as h5p.org, use the protocol of H5P's h5p-resizer.js, which this replaces.
 */
export default function useFrameHeight() {
  const ref = useRef(null);

  useEffect(() => {
    const frame = ref.current;
    let stopWatching = null;

    const setHeight = height => {
      if (isHeight(height)) frame.style.height = `${height}px`;
    };

    const onMessage = ({ source, data, origin }) => {
      if (!frame || source !== frame.contentWindow || !data) return;

      if (data.type === "h5p:resize") {
        setHeight(data.height);
        return;
      }

      if (data.context !== "h5p") return;
      const reply = action =>
        source.postMessage({ context: "h5p", action }, origin);

      if (data.action === "hello") {
        reply("hello");
        if (!stopWatching) {
          const onResize = () => reply("resize");
          window.addEventListener("resize", onResize);
          stopWatching = () => window.removeEventListener("resize", onResize);
        }
      } else if (data.action === "prepareResize") {
        // Shrink the frame first, or the content can't report that it's shorter
        if (
          frame.clientHeight !== data.scrollHeight ||
          data.scrollHeight !== data.clientHeight
        ) {
          setHeight(data.clientHeight);
          reply("resizePrepared");
        }
      } else if (data.action === "resize") {
        setHeight(data.scrollHeight);
      }
    };

    window.addEventListener("message", onMessage);
    // The frame is in the server's HTML, so an activity can load, and report its
    // height, before this runs. Any site may see this message: it says nothing.
    frame?.contentWindow?.postMessage({ type: "h5p:measure" }, "*");

    return () => {
      window.removeEventListener("message", onMessage);
      stopWatching?.();
    };
  }, []);

  return ref;
}
