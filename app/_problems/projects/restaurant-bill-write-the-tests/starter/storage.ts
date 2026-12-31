export type Stars = Record<string, true>;
export type Theme = "light" | "dark";

const STARS_KEY = "rb-stars";
const THEME_COOKIE = "rb-theme";

export function loadStars(): Stars {
   try {
      const raw = localStorage.getItem(STARS_KEY);
      return raw ? (JSON.parse(raw) as Stars) : {};
   } catch {
      return {};
   }
}

export function saveStars(stars: Stars) {
   try {
      localStorage.setItem(STARS_KEY, JSON.stringify(stars));
   } catch {
      // storage can be full or blocked, stars just will not persist
   }
}

export function loadTheme(): Theme {
   const match = document.cookie.split("; ").find((c) => c.startsWith(`${THEME_COOKIE}=`));
   return match?.split("=")[1] === "dark" ? "dark" : "light";
}

export function saveTheme(theme: Theme) {
   document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; samesite=lax`;
}
