// Tema de la web: automático (según el sistema), claro u oscuro. Vive en localStorage.

// Sin hooks de React acá: este módulo también lo importa layout.tsx, que corre en el servidor.

export type Theme = "auto" | "light" | "dark";

export const THEMES: readonly Theme[] = ["auto", "light", "dark"];

const STORAGE_KEY = "termalab.theme";
const THEME_EVENT = "termalab:theme";

// Color de la barra del navegador: tiene que coincidir con --surface de globals.css.
export const THEME_COLORS = { light: "#ffffff", dark: "#141414" } as const;

/* Se ejecuta en el <head>, antes de pintar, para que la página no parpadee en claro.
   Tiene que hacer lo mismo que applyTheme. */
export const THEME_BOOT_SCRIPT = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");if(t!=="light"&&t!=="dark")return;document.documentElement.dataset.theme=t;var c=t==="dark"?"${THEME_COLORS.dark}":"${THEME_COLORS.light}";document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute("content",c)})}catch(e){}})();`;

export function subscribeTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

export function readTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : "auto";
  } catch {
    return "auto";
  }
}

export function storeTheme(theme: Theme) {
  try {
    if (theme === "auto") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* almacenamiento no disponible: el tema vuelve a automático al recargar */
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "auto") delete root.dataset.theme;
  else root.dataset.theme = theme;
  // Hay un <meta name="theme-color"> por esquema del sistema; con tema fijo los dos valen lo mismo.
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    const own = meta.media.includes("dark") ? "dark" : "light";
    meta.content = THEME_COLORS[theme === "auto" ? own : theme];
  });
}
