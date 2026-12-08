import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["node_modules/", "coverage/", "dashboard/", "test-results/", ".superpowers/"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
);
