// Reports English text that belongs in src/config/app/locale/en-US.

const message =
  "Move this text to the en-US locale files and translate it with t().";

// Attributes, properties, and variables that usually hold text
const names = [
  "altTextLabel",
  "announcement",
  "ariaLabel",
  "body",
  "buttonText",
  "caption",
  "confirmLabel",
  "description",
  "emptyMessage",
  "header",
  "heading",
  "instructions",
  "label",
  "message",
  "placeholder",
  "srLabel",
  "srTitle",
  "subtitle",
  "title",
  "tooltip"
].join("|");

// What they can hold besides text
const allowed = [
  "[a-z0-9_]+([.][a-zA-Z0-9_]+)*", // translation keys and other identifiers
  "Manifold|Markdown|Mac|Windows|Youtube|Vimeo", // names
  "[dmyDMY]+(.[dmyDMY]+)+|0em|[^ ]+@[^ ]+" // examples of a format
].join("|");

const words = "/[A-Za-z]{2}/";
const text = `/^(?!(${allowed})$).*[A-Za-z]{2}/`;
const templateText = "/[A-Z][a-z]|[a-z]{2} | [a-z]{2}/";

// Text can be the value itself, or part of a template, a ternary, or a fallback.
const holdsText = parent => [
  `${parent} > Literal[value=${text}]`,
  `${parent} > TemplateLiteral > TemplateElement[value.raw=${templateText}]`,
  `${parent} > :matches(ConditionalExpression, LogicalExpression) > Literal[value=${text}]`
];

const element = ":matches(JSXElement, JSXFragment)";
const attribute = `JSXAttribute[name.name=/^(aria-label|alt|${names})$/]`;

const selectors = [
  // babel-eslint turns JSXText into Literal
  `${element} > :matches(JSXText, Literal)[value=${words}]`,
  ...holdsText(`${element} > JSXExpressionContainer`),
  `${attribute} > Literal[value=${text}]`,
  ...holdsText(`${attribute} > JSXExpressionContainer`),
  ...holdsText(`Property[key.name=/^(${names})$/]`),
  ...holdsText(`VariableDeclarator[id.name=/^(${names})$/]`)
];

module.exports = {
  rules: {
    "no-restricted-syntax": [
      "error",
      // From airbnb, whose setting for this rule is replaced by this one
      "ForInStatement",
      "ForOfStatement",
      "LabeledStatement",
      "WithStatement",
      ...selectors.map(selector => ({ selector, message }))
    ]
  },
  overrides: [
    {
      // Text that isn't translated: messages for developers, sample data, documentation
      // of the API, and components that nothing uses
      files: [
        "src/backend/components/dashboard/Notifications.js",
        "src/backend/containers/project/ProjectPage.js",
        "src/backend/containers/settings/Placeholder.js",
        "src/frontend/components/ApiDocs/**",
        "src/frontend/containers/Api/**",
        "src/global/components/FatalError/{Api,Client,Component}Trace.js",
        "src/global/components/developer/**",
        "src/helpers/{exceptionRenderer,fakeData}.js"
      ],
      rules: { "no-restricted-syntax": "off" }
    }
  ]
};
