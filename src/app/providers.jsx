// src/app/providers.jsx
'use client';

import { SessionProvider } from "next-auth/react";
import { createContext, useContext, useState, useEffect } from "react";

// Contexto del tema
const ThemeContext = createContext({
  theme: "light",
  toggleTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

// Provider del tema
function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const [mounted, setMounted] = useState(false);

  // Cargar tema guardado en localStorage
  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem("mirlo-theme") || "light";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("mirlo-theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  // Evitar flash de tema incorrecto
  if (!mounted) {
    return null;
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function Providers({ children }) {
  return (
    <SessionProvider
      refetchInterval={5 * 60}
      refetchOnWindowFocus={true}
    >
      <ThemeProvider>
        {children}
      </ThemeProvider>
    </SessionProvider>
  );
}
