import React from "react";
import { useTranslation } from "react-i18next";
import * as Styled from "../Navigation/styles";

export default function FooterPartsSocials({ links }) {
  const { t } = useTranslation();

  return (
    <Styled.Nav aria-label={t("navigation.footer_label")}>
      <Styled.List>
        <li>
          <Styled.Group>
            {links.map(link => (
              <Styled.Item key={`${link.to}${link.title}`}>
                <Styled.Link item={link} />
              </Styled.Item>
            ))}
          </Styled.Group>
        </li>
      </Styled.List>
    </Styled.Nav>
  );
}
