import React, { createContext, useState, useEffect, useContext } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme as RNUseColorScheme } from "react-native";

const ThemeContext = createContext();

export const themeColors = {
  dark: {
    background: "#121214",
    card: "#171821",
    input: "#1C1D26",
    text: "#ffffff",
    mutedText: "#8E8E93",
    border: "#232530",
    headerBg: "#0A0D14",
    headerBorder: "#1E2230",
    statusBar: "light",
  },
  light: {
    background: "#F4F5F7",
    card: "#ffffff",
    input: "#ffffff",
    text: "#1A1D24",
    mutedText: "#64748B",
    border: "#E2E8F0",
    headerBg: "#ffffff",
    headerBorder: "#E2E8F0",
    statusBar: "dark",
  }
};

export function ThemeProvider({ children }) {
  const systemScheme = RNUseColorScheme();
  const [theme, setTheme] = useState("dark"); // Default to dark theme as it was original

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem("user_theme");
        if (savedTheme) {
          setTheme(savedTheme);
        } else if (systemScheme) {
          setTheme(systemScheme);
        }
      } catch (e) {
        console.log("Error loading theme:", e);
      }
    };
    loadTheme();
  }, [systemScheme]);

  const toggleTheme = async () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    try {
      await AsyncStorage.setItem("user_theme", nextTheme);
    } catch (e) {
      console.log("Error saving theme:", e);
    }
  };

  const colors = themeColors[theme];

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    // Return safe fallbacks in case context is not ready/mounted yet
    return {
      theme: "dark",
      toggleTheme: () => {},
      colors: themeColors.dark
    };
  }
  return context;
}
