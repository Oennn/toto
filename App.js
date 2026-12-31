import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { useColors } from "./components/Theme";
import Icon from "./components/Icon";
import AuthScreen from "./screens/AuthScreen";
import HomeScreen from "./screens/HomeScreen";
import TodoListsScreen from "./screens/TodoListsScreen";
import TodoItemsScreen from "./screens/TodoItemsScreen";
import ProfileScreen from "./screens/ProfileScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TodosStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TodoLists" component={TodoListsScreen} />
      <Stack.Screen
        name="TodoItems"
        component={TodoItemsScreen}
        getId={({ params }) => params?.todoListId}
      />
    </Stack.Navigator>
  );
}

function AppNavigator() {
  const { token, data, ready } = useAuth();
  const c = useColors();
  if (!ready) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: c.bg,
        }}
      >
        <ActivityIndicator color={c.accent} />
      </View>
    );
  }
  const base = data?.dark ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: {
      ...base.colors,
      background: c.bg,
      card: c.paper,
      text: c.ink,
      border: c.line,
      primary: c.accent,
    },
  };
  const icons = { Home: "home", Todos: "list", Logout: "user" };

  return (
    <>
      <StatusBar style={data?.dark ? "light" : "dark"} />
      <NavigationContainer theme={theme}>
        <Tab.Navigator
          key={token ? "connected" : "anonymous"}
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarHideOnKeyboard: true,
            tabBarActiveTintColor: c.accent,
            tabBarInactiveTintColor: c.muted,
            tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
            tabBarStyle: token
              ? { backgroundColor: c.paper, borderTopColor: c.line }
              : { display: "none" },
            tabBarIcon: ({ color }) => (
              <Icon
                name={icons[route.name] || "user"}
                color={color}
                size={22}
              />
            ),
          })}
        >
          {token == null ? (
            <>
              <Tab.Screen
                name="SignIn"
                component={AuthScreen}
                options={{ title: "Connexion" }}
              />
              <Tab.Screen
                name="SignUp"
                component={AuthScreen}
                options={{ title: "Inscription" }}
              />
            </>
          ) : (
            <>
              <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{ title: "Bilan" }}
              />
              <Tab.Screen
                name="Todos"
                component={TodosStack}
                options={{ title: "Listes", popToTopOnBlur: true }}
              />
              <Tab.Screen
                name="Logout"
                component={ProfileScreen}
                options={{ title: "Profil", animation: "none" }}
              />
            </>
          )}
        </Tab.Navigator>
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
