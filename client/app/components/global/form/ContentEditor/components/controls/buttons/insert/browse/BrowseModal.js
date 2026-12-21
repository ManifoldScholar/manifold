import { useId, useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { usePaginationState } from "hooks";
import useResourceLoader, { resourcePath } from "hooks/useResourceLoader";
import Button from "components/global/atomic/Button";
import BrowseList from "./BrowseList";
import * as Styled from "./styles";

export default function BrowseModal(props) {
  const { icon, addLabel, closeModal, onSelect, format } = props;
  const headingId = useId();
  const { t } = useTranslation();

  const [active, setActive] = useState(null);

  const onCancel = e => {
    e.preventDefault();
    closeModal();
  };

  const onAdd = e => {
    e.preventDefault();
    if (!active) return;
    onSelect(active);
    closeModal();
  };

  const { id } = useParams();

  const [pagination, setPageNumber] = usePaginationState(1, 8);

  const filters = useMemo(() => ({ format }), [format]);

  const {
    data: assets,
    meta: assetsMeta,
    loaded
  } = useResourceLoader(
    resourcePath(`/data/texts/${id}/ingestion-sources`, {
      filters,
      pagination
    }),
    { enabled: !!id }
  );

  return loaded ? (
    <Styled.Dialog onClose={closeModal} labelledBy={headingId} maxWidth={1000}>
      <Styled.Content>
        <Styled.ModalHeader className="dialog__header">
          <Styled.Heading>
            <Styled.HeaderIcon icon={icon} size={32} />
            <h2 id={headingId}>Browse Assets</h2>
          </Styled.Heading>
          <Styled.CloseButton type="button" onClick={onCancel} tabIndex={0}>
            <Styled.CloseText>{t("actions.close")}</Styled.CloseText>
            <Styled.CloseIcon icon="close24" size={24} />
          </Styled.CloseButton>
        </Styled.ModalHeader>
        <BrowseList
          assets={assets}
          assetsMeta={assetsMeta}
          setPageNumber={setPageNumber}
          active={active}
          setActive={setActive}
          format={format}
        />
        <Styled.ButtonGroup>
          <Button
            type="button"
            onClick={onAdd}
            data-id="accept"
            label={addLabel}
            disabled={!active}
            size="md"
            background="outline-accent"
          />
          <Button
            type="button"
            onClick={onCancel}
            data-id="reject"
            label={t("actions.cancel")}
            size="md"
            background="outline"
          />
        </Styled.ButtonGroup>
      </Styled.Content>
    </Styled.Dialog>
  ) : null;
}
