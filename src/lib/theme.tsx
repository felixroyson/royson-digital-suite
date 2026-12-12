import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Accent = "orange" | "green" | "blue" | "purple" | "gold" | "pink" | "cyan";
export type Mode = "dark" | "light";

export interface AccentPalette {
  hex: string;
  bright: string;
  secondary: string;
  soft: string;
  base: string;
  rgb: string;
}

export const ACCENT_PALETTES: Record<Accent, AccentPalette> = {
  green:  { hex: "#39e75f", bright: "#39ff14", secondary: "#10b981", soft: "#7dff9b", base: "#1a472a", rgb: "57, 231, 95" },
  purple: { hex: "#a970ff", bright: "#c084fc", secondary: "#7c3aed", soft: "#d8b4fe", base: "#2e1065", rgb: "169, 112, 255" },
  blue:   { hex: "#3aa2ff", bright: "#38bdf8", secondary: "#2563eb", soft: "#93c5fd", base: "#172554", rgb: "58, 162, 255" },
  orange: { hex: "#ff6a2b", bright: "#ff8a3d", secondary: "#ea580c", soft: "#fdba74", base: "#431407", rgb: "255, 106, 43" },
  gold:   { hex: "#f0c04a", bright: "#fde047", secondary: "#ca8a04", soft: "#fef08a", base: "#422006", rgb: "240, 192, 74" },
  pink:   { hex: "#ec4899", bright: "#f472b6", secondary: "#db2777", soft: "#f9a8d4", base: "#500724", rgb: "236, 72, 153" },
  cyan:   { hex: "#06b6d4", bright: "#22d3ee", secondary: "#0891b2", soft: "#67e8f9", base: "#083344", rgb: "6, 182, 212" },
};

interface ThemeCtx {
  accent: Accent;
  palette: AccentPalette;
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
        palette: ACCENT_PALETTES[accent] ?? ACCENT_PALETTES.green,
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
