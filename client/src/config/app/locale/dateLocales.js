import { de } from "date-fns/locale/de";
import { enUS } from "date-fns/locale/en-US";
import { es } from "date-fns/locale/es";
import { fr } from "date-fns/locale/fr";
import { it } from "date-fns/locale/it";

// The date-fns locale for each language folder. date-fns has about 100 locales, so
// we import only the ones we use. `yarn check-locales` reports a missing entry.
export default {
  "de-DE": de,
  "en-US": enUS,
  "es-ES": es,
  "fr-FR": fr,
  "it-IT": it
};
