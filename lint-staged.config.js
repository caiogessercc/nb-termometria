export default {
    "*.js": ["prettier --write", "eslint --max-warnings 0 --no-warn-ignored"],
    "*.css": ["prettier --write", "stylelint"],
    "*.{astro,ts}": "prettier --write",
    "*.{json,md,yml,yaml,webmanifest}": "prettier --write",
};
