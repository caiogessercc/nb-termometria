export default {
    "*.js": ["prettier --write", "eslint --max-warnings 0 --no-warn-ignored"],
    "*.{astro,ts}": ["prettier --write", "eslint --max-warnings 0 --no-warn-ignored"],
    "*.css": ["prettier --write", "stylelint"],
    "*.{json,md,yml,yaml,webmanifest}": "prettier --write",
};
