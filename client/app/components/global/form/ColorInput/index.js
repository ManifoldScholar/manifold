import { lazy, Suspense } from "react";
import ClientOnly from "components/global/utility/ClientOnly";

// Coloris uses `window` as soon as it is imported.
const ColorInput = lazy(() => import("./ColorInput"));

export default function LazyColorInput(props) {
  return (
    <ClientOnly>
      <Suspense fallback={null}>
        <ColorInput {...props} />
      </Suspense>
    </ClientOnly>
  );
}
