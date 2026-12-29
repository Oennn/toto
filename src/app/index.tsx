import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
export default function Index() { const { ready, token } = useAuth(); const { colors } = useAppTheme(); if (!ready) return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}><ActivityIndicator size="large" color={colors.primary} /></View>; return <Redirect href={token ? "/(tabs)" : "/auth"} />; }
