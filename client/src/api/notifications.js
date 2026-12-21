import { t } from "i18next";
import r from "./requests";

const defaultExpiration = 5000;

export default {
  [r.beProjectDestroy]: payloadIgnored => {
    return {
      level: 0,
      heading: t("notifications.project_delete"),
      body: t("notifications.project_delete_body"),
      expiration: defaultExpiration
    };
  },
  [r.beUserUpdate]: payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.user_update_body", {
        name: payload.data.attributes.fullName
      }),
      expiration: defaultExpiration
    };
  },
  [r.gPasswordReset]: payloadIgnored => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.password_reset_body"),
      expiration: defaultExpiration
    };
  },
  [r.beMakerUpdate]: payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.entity_update_body", {
        name: payload.data.attributes.fullName
      })
    };
  },
  [r.beMakerCreate]: payload => {
    return {
      level: 0,
      heading: t("notifications.maker_create"),
      body: t("notifications.maker_create_body", {
        name: payload.data.attributes.fullName
      }),
      expiration: defaultExpiration
    };
  },
  "backend-settings": payloadIgnored => {
    return {
      level: 0,
      id: "SETTINGS_UPDATED",
      heading: t("notifications.settings_update"),
      body: t("notifications.settings_update_body"),
      expiration: defaultExpiration
    };
  },
  "update-creators": payloadIgnored => {
    return {
      level: 0,
      heading: t("notifications.collaborators_update"),
      expiration: defaultExpiration
    };
  },
  "create-creators": payload => {
    return {
      level: 0,
      heading: t("notifications.maker_create"),
      body: t("notifications.maker_create_body", {
        name: payload.data.attributes.fullName
      }),
      expiration: defaultExpiration
    };
  },
  "update-contributors": payloadIgnored => {
    return {
      level: 0,
      heading: t("notifications.contributors_update"),
      expiration: defaultExpiration
    };
  },
  "create-contributors": payload => {
    return {
      level: 0,
      heading: t("notifications.maker_create"),
      body: t("notifications.maker_create_body", {
        name: payload.data.attributes.fullName
      }),
      expiration: defaultExpiration
    };
  },
  [r.beTextCategoryDestroy]: () => {
    return {
      level: 0,
      heading: t("notifications.category_delete"),
      body: t("notifications.category_delete_body"),
      expiration: defaultExpiration
    };
  },
  [r.beMakerDestroy]: () => {
    return {
      level: 0,
      heading: t("notifications.maker_delete"),
      body: t("notifications.person_delete_body"),
      expiration: defaultExpiration
    };
  },
  [r.beUserCreate]: payload => {
    return {
      level: 0,
      heading: t("notifications.user_create"),
      body: t("notifications.user_create_body", {
        name: payload.data.attributes.fullName
      }),
      expiration: defaultExpiration
    };
  },
  [r.beUserDestroy]: () => {
    return {
      level: 0,
      heading: t("notifications.user_delete_heading"),
      body: t("notifications.person_delete_body"),
      expiration: defaultExpiration
    };
  },
  "backend-user-update": payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.user_update_body", {
        name: payload.data.attributes.fullName
      }),
      expiration: defaultExpiration
    };
  },
  "backend-create-project": () => {
    return {
      level: 0,
      heading: t("notifications.project_create"),
      body: t("notifications.project_create_body"),
      expiration: defaultExpiration
    };
  },
  "backend-project-update": payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.entity_update_body", {
        name: payload.data.attributes.title
      }),
      expiration: defaultExpiration
    };
  },
  "backend-resource-create": payloadIgnored => {
    return {
      level: 0,
      heading: t("notifications.resource_create"),
      body: t("notifications.resource_create_body"),
      expiration: defaultExpiration
    };
  },
  "backend-maker-update": payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.entity_update_body", {
        name: payload.data.attributes.fullName
      }),
      expiration: defaultExpiration
    };
  },
  "backend-resource-update": payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.entity_update_body", {
        name: payload.data.attributes.title
      }),
      expiration: defaultExpiration
    };
  },
  [r.beResourceCollectionCreate]: payloadIgnored => {
    return {
      level: 0,
      heading: t("notifications.resource_collection_create"),
      body: t("notifications.resource_collection_create_body"),
      expiration: defaultExpiration
    };
  },
  [r.beResourceCollectionUpdate]: payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.entity_update_body", {
        name: payload.data.attributes.title
      }),
      expiration: defaultExpiration
    };
  },
  [r.bePermissionCreate]: payloadIgnored => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.permissions_create_body"),
      expiration: defaultExpiration
    };
  },
  [r.bePermissionDestroy]: payloadIgnored => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.permissions_delete_body"),
      expiration: defaultExpiration
    };
  },
  [r.bePermissionUpdate]: payloadIgnored => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.permissions_update_body"),
      expiration: defaultExpiration
    };
  },
  [r.beStylesheetUpdate]: payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.entity_update_body", {
        name: payload.data.attributes.name
      }),
      expiration: defaultExpiration
    };
  },
  [r.beStylesheetCreate]: payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.entity_create_body", {
        name: payload.data.attributes.name
      }),
      expiration: defaultExpiration
    };
  },
  [r.gContactForm]: payloadIgnored => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.contact_body"),
      expiration: defaultExpiration
    };
  },
  [r.beTextCategoryCreate]: payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.entity_create_body", {
        name: payload.data.attributes.title
      }),
      expiration: defaultExpiration
    };
  },
  [r.beTextCategoryUpdate]: payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.entity_update_body", {
        name: payload.data.attributes.title
      }),
      expiration: defaultExpiration
    };
  },
  [r.gAuthenticatedUserNotificationsUpdate]: payloadIgnored => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.preferences_update_body"),
      expiration: defaultExpiration
    };
  },
  [r.feUnsubscribe]: payloadIgnored => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.unsubscribe_body"),
      expiration: defaultExpiration
    };
  },
  [`${r.feUnsubscribe}-error`]: payloadIgnored => {
    return {
      level: 0,
      heading: t("notifications.unsubscribe_failure"),
      body: t("notifications.unsubscribe_failure_body"),
      expiration: defaultExpiration
    };
  },
  [r.beStylesheetDestroy]: payloadIgnored => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.stylesheet_delete_body")
    };
  },
  [r.beContentBlockUpdate]: payloadIgnored => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.content_block_update_body"),
      expiration: defaultExpiration
    };
  },
  "backend-create-journal": payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.entity_create_body", {
        name: payload.data.attributes.title
      }),
      expiration: defaultExpiration
    };
  },
  "backend-journal-update": payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.entity_update_body", {
        name: payload.data.attributes.title
      }),
      expiration: defaultExpiration
    };
  },
  "create-journal-issue": payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.issue_create_body", {
        number: payload.data.attributes.number
      }),
      expiration: defaultExpiration
    };
  },
  "update-journal-issue": payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.issue_update_body", {
        number: payload.data.attributes.number
      }),
      expiration: defaultExpiration
    };
  },
  "create-journal-volume": payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.volume_create_body", {
        number: payload.data.attributes.number
      }),
      expiration: defaultExpiration
    };
  },
  "update-journal-volume": payload => {
    return {
      level: 0,
      heading: t("notifications.success"),
      body: t("notifications.volume_update_body", {
        number: payload.data.attributes.number
      }),
      expiration: defaultExpiration
    };
  }
};
