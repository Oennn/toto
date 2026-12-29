import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "@/context/AuthContext";
import { DataProvider } from "@/context/DataContext";
import { ThemeProvider, useAppTheme } from "@/context/ThemeContext";

function Navigator() { const { colors, scheme } = useAppTheme(); return <><StatusBar style={scheme === "dark" ? "light" : "dark"} /><Stack screenOptions={{ headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.text, headerShadowVisible: false, contentStyle: { backgroundColor: colors.background } }}><Stack.Screen name="index" options={{ headerShown: false }} /><Stack.Screen name="auth" options={{ headerShown: false }} /><Stack.Screen name="(tabs)" options={{ headerShown: false }} /><Stack.Screen name="list/[id]" options={{ title: "Tâches" }} /></Stack></>; }
export default function RootLayout() { return <ThemeProvider><AuthProvider><DataProvider><Navigator /></DataProvider></AuthProvider></ThemeProvider>; }
