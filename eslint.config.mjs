import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

// Attributes that hold words a visitor hears or reads. String literals in
// them are banned: every visible word comes from content/ or data/.
const wordAttributes = ["alt", "title", "aria-label", "aria-description", "placeholder"];

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      // Text typed straight into JSX fails. Expressions ({variable}) pass,
      // which is how words from content/ and data/ reach the page.
      "react/jsx-no-literals": [
        "error",
        {
          noStrings: false,
          allowedStrings: [],
          ignoreProps: true,
          noAttributeStrings: false,
        },
      ],
      "no-restricted-syntax": [
        "error",
        ...wordAttributes.map((attr) => ({
          selector: `JSXAttribute[name.name='${attr}'] > Literal[value=/\\S/]`,
          message: `A string literal in ${attr} is a visible word. It must come from content/ or data/ through a slot or label.`,
        })),
        ...wordAttributes.map((attr) => ({
          selector: `JSXAttribute[name.name='${attr}'] > JSXExpressionContainer > Literal[value=/\\S/]`,
          message: `A string literal in ${attr} is a visible word. It must come from content/ or data/ through a slot or label.`,
        })),
        ...wordAttributes.map((attr) => ({
          selector: `JSXAttribute[name.name='${attr}'] > JSXExpressionContainer > TemplateLiteral`,
          message: `A template literal in ${attr} is a visible word. It must come from content/ or data/ through a slot or label.`,
        })),
      ],
    },
  },
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "next-env.d.ts",
      "playwright-report/**",
      "test-results/**",
    ],
  },
];

export default eslintConfig;
