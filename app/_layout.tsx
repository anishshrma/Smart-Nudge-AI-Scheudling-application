import { useColorScheme } from "@/hooks/use-color-scheme";

import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider
} from "@react-navigation/native";

import { Stack } from "expo-router";

import { StatusBar } from "expo-status-bar";

import {
  useEffect,
  useState
} from "react";

import {
  ActivityIndicator,
  Platform,
  View
} from "react-native";

import { ThemeProvider as AppThemeProvider, useTheme } from "../context/ThemeContext";

function RootLayoutInner() {
  const { theme } = useTheme();
  const colorScheme = useColorScheme();

  const [loading, setLoading] =
    useState(true);

  const [loggedIn, setLoggedIn] =
    useState<boolean | null>(null);

  // =========================
  // AUTH CHECK
  // =========================
  const checkAuth = async () => {

    try {

      let token = null;

      // WEB
      if (
        Platform.OS === "web" &&
        typeof window !== "undefined"
      ) {

        token =
          localStorage.getItem(
            "token"
          );
      }

      // MOBILE
      else {

        token =
          await AsyncStorage.getItem(
            "token"
          );
      }

      setLoggedIn(!!token);

    } catch (err) {

      console.log(
        "AUTH ERROR:",
        err
      );

      setLoggedIn(false);

    } finally {

      setLoading(false);
    }
  };

  // =========================
  // INITIAL CHECK
  // =========================
  useEffect(() => {

    checkAuth();

  }, []);

  // =========================
  // AUTO RECHECK
  // =========================
  useEffect(() => {

    const interval =
      setInterval(() => {

        checkAuth();

      }, 1000);

    return () =>
      clearInterval(interval);

  }, []);

  // =========================
  // LOADING
  // =========================
  if (
    loading ||
    loggedIn === null
  ) {

    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#5c7cff"
        }}
      >
        <ActivityIndicator
          size="large"
          color="#fff"
        />
      </View>
    );
  }

  return (
    <ThemeProvider
      value={
        theme === "dark"
          ? DarkTheme
          : DefaultTheme
      }
    >

      <Stack
        screenOptions={{
          headerShown: false
        }}
      >

        {/* SUCCESS ROUTE */}
        <Stack.Screen
          name="auth/success"
        />

        {/* LOGIN FLOW */}
        {!loggedIn && (
          <Stack.Screen
            name="auth/login"
          />
        )}

        {/* APP FLOW */}
        {loggedIn && (
          <Stack.Screen
            name="(tabs)"
          />
        )}

      </Stack>

      <StatusBar style={theme === "dark" ? "light" : "dark"} />

    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AppThemeProvider>
      <RootLayoutInner />
    </AppThemeProvider>
  );
}