import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Accent = "orange" | "green" | "blue" | "purple" | "gold" | "pink" | "cyan";
export type Mode = "dark" | "light";

interface ThemeCtx {
  accent: Accent;
  mode: Mode;
  setAccent: (a: Accent) => void;
  setMode: (m: Mode) => void;
  toggleMode: () => void;
}

const Ctx = createContext<ThemeCtx | null>(null);

export const ACCENTS: { key: Accent; hex: string }[] = [
  { key: "orange", hex: "#ff6a2b" },
  { key: "green", hex: "#22e07a" },
  { key: "blue", hex: "#3aa2ff" },
  { key: "purple", hex: "#a970ff" },
  { key: "gold", hex: "#f0c04a" },
  { key: "pink", hex: "#ec4899" },
  { key: "cyan", hex: "#06b6d4" },
];

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [accent, setAccentState] = useState<Accent>("green");
  const [mode, setModeState] = useState<Mode>("dark");

  useEffect(() => {
    const a = (localStorage.getItem("fr-accent-pkmn") as Accent) || "green";
    const m = (localStorage.getItem("fr-mode") as Mode) || "dark";
    setAccentState(a);
    setModeState(m);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-accent", accent);
    localStorage.setItem("fr-accent-pkmn", accent);
  }, [accent]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("light", mode === "light");
    root.classList.toggle("dark", mode === "dark");
    localStorage.setItem("fr-mode", mode);
  }, [mode]);

  return (
    <Ctx.Provider
      value={{
        accent,
        mode,
        setAccent: setAccentState,
        setMode: setModeState,
        toggleMode: () => setModeState((m) => (m === "dark" ? "light" : "dark")),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useTheme() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useTheme must be used within ThemeProvider");
  return c;
}
