import {
  useWindowDimensions,
  Text,
  View,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";
import { useColors } from "./Theme";
import Icon from "./Icon";

export const row = { flexDirection: "row", alignItems: "center", gap: 8 };
export function Label({
  children,
  size = 15,
  weight = "400",
  muted,
  color,
  style,
  ...rest
}) {
  const c = useColors();
  return (
    <Text
      {...rest}
      style={[
        {
          color: color || (muted ? c.muted : c.ink),
          fontSize: size,
          fontWeight: weight,
          lineHeight: Math.round(size * 1.34),
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Heading({ children }) {
  return (
    <Label weight="700" size={19} style={{ marginTop: 6 }}>
      {children}
    </Label>
  );
}
export function Button({
  label,
  icon,
  onPress,
  kind = "solid",
  disabled,
  style,
  a11y,
  selected,
}) {
  const c = useColors();
  const [backgroundColor, color] = {
    solid: ["#5446D8", "#fff"],
    soft: [c.tint, c.accent],
    plain: ["transparent", c.muted],
    danger: [c.warn, c.danger],
    erase: ["#BA324B", "#fff"],
    white: ["#fff", "#393099"],
  }[kind];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={a11y || label}
      accessibilityState={{ disabled: !!disabled, selected }}
      style={({ pressed }) => [
        row,
        {
          justifyContent: "center",
          backgroundColor,
          borderRadius: 13,
          minHeight: 44,
          minWidth: 42,
          paddingHorizontal: label ? 12 : 4,
          paddingVertical: 8,
          opacity: disabled ? 0.48 : pressed ? 0.68 : 1,
        },
        style,
      ]}
    >
      {icon && <Icon name={icon} color={color} size={20} />}
      {label && (
        <Label
          weight="600"
          size={14}
          color={color}
          style={{ textAlign: "center", flexShrink: 1 }}
        >
          {label}
        </Label>
      )}
    </Pressable>
  );
}
export function Input({ label, style, ...rest }) {
  const c = useColors();
  return (
    <TextInput
      placeholder={label}
      accessibilityLabel={label}
      placeholderTextColor={c.muted}
      autoCapitalize="none"
      style={[
        {
          minWidth: 0,
          borderWidth: 1,
          borderColor: c.line,
          backgroundColor: c.paper,
          color: c.ink,
          fontSize: 16,
          minHeight: 48,
          borderRadius: 13,
          paddingHorizontal: 13,
        },
        style,
      ]}
      {...rest}
    />
  );
}
export function Card({ children, style }) {
  const c = useColors();
  return (
    <View
      style={[
        {
          backgroundColor: c.paper,
          borderRadius: 20,
          gap: 12,
          borderWidth: 1,
          borderColor: c.line,
          padding: 16,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
export function Bar({ percent, color, hero }) {
  const c = useColors();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={{
        backgroundColor: hero ? "#706AD3" : c.line,
        height: hero ? 10 : 7,
        borderRadius: 10,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          backgroundColor: color || c.accent,
          width: percent + "%",
          height: "100%",
          borderRadius: 10,
        }}
      />
    </View>
  );
}
export function Feedback() {
  const { busy, error, dismiss } = useAuth();
  const c = useColors();
  if (busy)
    return (
      <View style={row}>
        <ActivityIndicator color={c.accent} />
        <Label muted>Opération en cours…</Label>
      </View>
    );
  return error ? (
    <View
      style={[row, { backgroundColor: c.warn, padding: 9, borderRadius: 14 }]}
    >
      <Label accessibilityRole="alert" style={{ flex: 1 }} color={c.danger}>
        {error}
      </Label>
      <Button
        kind="plain"
        icon="close"
        a11y="Fermer le message"
        onPress={dismiss}
      />
    </View>
  ) : null;
}
export function Page({ children, title, back, refresh = true, wide = false }) {
  const { run, busy, docker, token, error } = useAuth();
  const c = useColors();
  return (
    <SafeAreaView
      edges={["top", "right", "left"]}
      style={{ flex: 1, backgroundColor: c.bg }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {!!error && (
          <View
            style={{
              padding: 12,
              maxWidth: wide ? 1120 : 690,
              width: "100%",
              alignSelf: "center",
            }}
          >
            <Feedback />
          </View>
        )}
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            width: "100%",
            maxWidth: wide ? 1120 : 690,
            alignSelf: "center",
            paddingHorizontal: 18,
            paddingTop: 14,
            paddingBottom: 40,
            gap: 14,
          }}
        >
          <View style={row}>
            {back ? (
              <Button
                icon="back"
                a11y="Retour aux listes"
                onPress={back}
                kind="soft"
              />
            ) : (
              <View
                style={{
                  padding: 6,
                  backgroundColor: "#584BDE",
                  borderRadius: 11,
                }}
              >
                <Icon name="check" color="#fff" size={20} />
              </View>
            )}
            <Label
              size={22}
              weight="800"
              style={{ flex: 1, letterSpacing: -0.6 }}
            >
              {title || "Tempo"}
            </Label>
            <Label size={12} color={c.accent} weight="700">
              {docker ? "Docker" : "Unicaen"}
            </Label>
            {refresh && token && (
              <Button
                icon="reload"
                kind="plain"
                a11y="Actualiser"
                disabled={busy}
                onPress={() => run("workspace")}
              />
            )}
          </View>
          {busy && <Feedback />}
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Garder les mêmes composants lorsque la fenêtre change de taille préserve les saisies.
export function Columns({ overview, children }) {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  return (
    <View
      style={{
        flexDirection: desktop ? "row" : "column",
        gap: desktop ? 28 : 16,
      }}
    >
      <View style={{ width: desktop ? "38%" : "100%", gap: 14 }}>
        {overview}
      </View>
      <View style={[{ gap: 14, minWidth: 0 }, desktop && { flex: 1 }]}>
        {children}
      </View>
    </View>
  );
}
