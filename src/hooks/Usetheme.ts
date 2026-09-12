/* ==========================================================================
   1. INLINE SCRIPT — paste this directly inside <head>, BEFORE any CSS
   loads, as a raw <script> tag (not a module import). This must run
   synchronously before first paint, or you get a flash of the wrong theme
   (e.g. white flash before dark mode kicks in). This is the one exception
   to "don't inline scripts" — it's required for this specific problem.
   ========================================================================== */

/*
<script>
  (function () {
    const stored = localStorage.getItem("teamflow-theme"); // "light" | "dark" | null
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = stored === "dark" || (!stored && systemPrefersDark);
    document.documentElement.classList.toggle("dark", isDark);
  })();
</script>
*/

/* ==========================================================================
   2. REACT HOOK — src/hooks/useTheme.ts
   Use this in your Settings page / theme toggle component. Handles all
   three states (light / dark / system) and keeps localStorage + the
   <html> class in sync.
   ========================================================================== */

import { useEffect, useState, useCallback } from "react";

type Theme = "light" | "dark" | "system";
const STORAGE_KEY = "teamflow-theme";

function applyTheme(theme: Theme) {
  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = theme === "dark" || (theme === "system" && systemPrefersDark);
  document.documentElement.classList.toggle("dark", isDark);
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(
    () => (localStorage.getItem(STORAGE_KEY) as Theme) || "system"
  );

  // Apply on mount and whenever theme changes
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // If the user picked "system", keep listening for OS-level changes
  useEffect(() => {
    if (theme !== "system") return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme("system");
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    if (next === "system") {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, next);
    }
  }, []);

  return { theme, setTheme };
}

/* ==========================================================================
   3. EXAMPLE USAGE — Settings page theme switcher
   ==========================================================================

   function ThemeToggle() {
     const { theme, setTheme } = useTheme();
     return (
       <div className="flex gap-2">
         {(["light", "dark", "system"] as const).map((option) => (
           <button
             key={option}
             onClick={() => setTheme(option)}
             className={`px-3 py-1.5 rounded-md text-sm capitalize
               ${theme === option
                 ? "bg-primary text-white"
                 : "bg-surface-1 text-ink-subtle hover:bg-surface-2"}`}
           >
             {option}
           </button>
         ))}
       </div>
     );
   }
   ========================================================================== */