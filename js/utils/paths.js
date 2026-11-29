/**
 * Normaliza um pathname para comparar com os links do menu.
 * "/sobre", "/sobre/" e "/sobre/index.html" viram "/sobre/".
 * Arquivos como "/404.html" são mantidos.
 * @param {string} pathname
 * @returns {string}
 */
export function normalizePath(pathname) {
    const path = pathname.replace(/\/index\.html$/, "/");
    if (path.endsWith("/") || path.includes(".")) {
        return path;
    }
    return `${path}/`;
}
