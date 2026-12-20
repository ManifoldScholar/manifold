import { useTranslation } from "react-i18next";
import { Link, useOutletContext } from "react-router";
import classNames from "classnames";
import { stylesheetsAPI } from "api";
import IconComposer from "components/global/utility/IconComposer";
import Stylesheet from "components/backend/stylesheet";
import Dialog from "components/global/dialog";
import useConfirmation from "hooks/useConfirmation";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction({
  move: ({ data }) =>
    stylesheetsAPI.update(data.id, { attributes: { position: data.position } }),
  destroy: ({ data }) => stylesheetsAPI.destroy(data.id)
});

export default function TextStylesIndex() {
  const { t } = useTranslation();
  const text = useOutletContext();
  const { confirm, confirmation } = useConfirmation();

  const { submit } = useActionSubmit();

  const confirmDestroy = stylesheet => {
    confirm({
      heading: t("modals.delete_text"),
      message: t("modals.delete_text_body"),
      callback: async closeDialog => {
        await submit("destroy", { id: stylesheet.id });
        closeDialog();
      }
    });
  };

  const updatePosition = async (stylesheet, newPos, callback) => {
    // The page reloads afterwards, so a failed move snaps back
    await submit("move", { id: stylesheet.id, position: newPos }).catch(
      () => {}
    );
    if (callback && typeof callback === "function") {
      callback();
    }
  };

  const stylesheets = text.relationships.stylesheets;
  const callbacks = {
    updatePosition,
    confirmDestroy
  };

  return (
    <section className="text-category-list-secondary">
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <div className="instructional-copy">
        <p>{t("texts.stylesheets.instructions")}</p>
      </div>

      <div
        className="entity-list__button-set-flex full-width"
        style={{ marginBlockEnd: "16px" }}
      >
        <Link
          className="entity-list__button button-lozenge-secondary"
          to={`/backend/projects/text/${text.id}/styles/new`}
        >
          <IconComposer
            icon="circlePlus32"
            size={18}
            className={classNames(
              "button-icon-secondary__icon",
              "button-icon-secondary__icon--large"
            )}
          />
          <span>{t("texts.stylesheets.add_button_label")}</span>
        </Link>
      </div>

      <Stylesheet.List
        stylesheets={stylesheets}
        text={text}
        callbacks={callbacks}
      />
    </section>
  );
}
