import isPropValid from "@emotion/is-prop-valid";

// Native Popover API attributes, not yet in @emotion/is-prop-valid.
const ALLOWED_PROPS = ["popover", "popovertarget"];

export function shouldForwardProp(prop, target) {
  if (prop.startsWith("$")) return false;
  if (typeof target !== "string") return true;
  return ALLOWED_PROPS.includes(prop) || isPropValid(prop);
}
