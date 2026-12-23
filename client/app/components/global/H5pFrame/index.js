import { useCallback, useState } from "react";
import PropTypes from "prop-types";
import useFrameHeight from "./useFrameHeight";
import * as Styled from "./styles";

/** An H5P activity, in an iframe that's as tall as the activity. */
export default function H5pFrame({ src, title, height, ref, ...frameProps }) {
  // The address of an activity that isn't public contains a token, which is
  // different each time the page's data reloads. A new one would restart the
  // activity, so keep the first for as long as the activity is the same.
  const [current, setCurrent] = useState(src);
  const activity = url => url?.split("?")[0];
  if (activity(src) !== activity(current)) setCurrent(src);

  const frameRef = useFrameHeight();
  const setRefs = useCallback(
    el => {
      frameRef.current = el;
      if (typeof ref === "function") ref(el);
    },
    [frameRef, ref]
  );

  return (
    <Styled.Frame
      {...frameProps}
      ref={setRefs}
      src={current}
      title={title}
      $height={height}
      allowFullScreen
    />
  );
}

H5pFrame.displayName = "Global.H5pFrame";

H5pFrame.propTypes = {
  src: PropTypes.string,
  title: PropTypes.string,
  height: PropTypes.number,
  allow: PropTypes.string,
  ref: PropTypes.func
};
