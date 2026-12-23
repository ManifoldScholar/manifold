/**
 * Names a content block in button labels and announcements: its type, followed
 * by its admin title if it has one, such as "Markdown: Course schedule".
 */
export default function blockName(t, typeTitle, adminTitle) {
  // Only the type's title is a translation key; the admin title is the user's
  // own text, which i18next would misread if it contained a colon.
  const type = t(typeTitle);
  return adminTitle ? `${type}: ${adminTitle}` : type;
}
