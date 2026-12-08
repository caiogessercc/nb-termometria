export default {
    "*.js": ["prettier --write", "eslint --max-warnings 0 --no-warn-ignored"],
    "*.css": ["prettier --write", "stylelint"],
    "*.html": ["prettier --write", "html-validate"],
    "*.{json,md,yml,yaml,webmanifest}": "prettier --write",
};
