import { useState, useEffect } from "react";
import { View, Switch } from "react-native";
import { useAuth } from "../context/AuthContext";
import { useColors } from "../components/Theme";
import {
  Page,
  Card,
  Label,
  Heading,
  Button,
  Input,
  row,
} from "../components/UI";
import Icon from "../components/Icon";

function Confirmation({ action, cancel, finish }) {
  const { busy, run } = useAuth();
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const change = action === "changePassword";
  const remove = action === "deleteAccount";
  const valid =
    password &&
    (!change ||
      (newPassword.length >= 12 &&
        newPassword === confirm &&
        newPassword !== password));
  async function submit() {
    if (busy || !valid) return;
    if (await run(action, change ? { password, newPassword } : { password })) {
      if (!remove)
        finish(
          change ? "Mot de passe modifié." : "Listes et tâches supprimées.",
        );
    }
  }
  return (
    <Card>
      <Label weight="700">
        {change
          ? "Modifier le mot de passe"
          : remove
            ? "Supprimer définitivement le compte ?"
            : "Vider toutes les listes ?"}
      </Label>
      <Label muted>
        {change
          ? "Choisis un mot de passe différent de 12 caractères minimum. Les autres sessions expireront."
          : remove
            ? "Ton compte, tes listes et toutes leurs tâches seront effacés sans possibilité de récupération."
            : "Toutes tes listes et leurs tâches seront définitivement supprimées. Ton compte restera actif."}
      </Label>
      <Input
        label="Mot de passe actuel"
        value={password}
        secureTextEntry
        onChangeText={setPassword}
      />
      {change && (
        <>
          <Input
            label="Nouveau mot de passe"
            value={newPassword}
            secureTextEntry
            onChangeText={setNewPassword}
          />
          <Input
            label="Confirme le nouveau mot de passe"
            value={confirm}
            secureTextEntry
            onChangeText={setConfirm}
          />
          {newPassword !== "" && newPassword === password && (
            <Label muted>Choisis un mot de passe différent.</Label>
          )}
          {!!confirm && newPassword !== confirm && (
            <Label muted>Les deux saisies diffèrent.</Label>
          )}
        </>
      )}
      <Button
        label={
          change
            ? "Enregistrer"
            : remove
              ? "Supprimer définitivement mon compte"
              : "Supprimer toutes les listes"
        }
        kind={change ? "solid" : "erase"}
        onPress={submit}
        disabled={busy || !valid}
      />
      <Button label="Annuler" kind="plain" disabled={busy} onPress={cancel} />
    </Card>
  );
}

export default function ProfileScreen({ navigation }) {
  const { data, busy, run, logout, docker, dismiss } = useAuth();
  const [action, setAction] = useState(null);
  const [notice, setNotice] = useState("");
  const c = useColors();
  useEffect(
    () =>
      navigation.addListener("blur", () => {
        setAction(null);
        setNotice("");
      }),
    [navigation],
  );
  function open(name) {
    setNotice("");
    dismiss();
    setAction(name);
  }

  return (
    <Page title="Mon profil">
      <Card>
        <View style={row}>
          <View
            style={{
              width: 46,
              height: 46,
              borderRadius: 23,
              backgroundColor: c.tint,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Label size={22} weight="700" color={c.accent}>
              {data.username[0]?.toUpperCase()}
            </Label>
          </View>
          <Label style={{ flex: 1 }} weight="700" size={20}>
            {data.username}
          </Label>
        </View>
        <View style={row}>
          <Icon name="moon" color={c.accent} />
          <Label style={{ flex: 1 }}>Thème sombre</Label>
          <Switch
            accessibilityLabel="Thème sombre"
            value={data.dark}
            disabled={busy}
            onValueChange={(dark) => run("setTheme", { dark })}
          />
        </View>
      </Card>
      {!!notice && (
        <Label color={c.green} accessibilityRole="alert">
          {notice}
        </Label>
      )}
      {!docker && (
        <Label muted>
          Le thème est conservé sur cet appareil. La gestion du mot de passe et
          du compte nécessite Docker.
        </Label>
      )}
      {action ? (
        <Confirmation
          action={action}
          cancel={() => open(null)}
          finish={(message) => {
            setAction(null);
            setNotice(message);
          }}
        />
      ) : (
        <>
          <Heading>Accès au compte</Heading>
          {docker && (
            <Button
              icon="lock"
              label="Changer le mot de passe"
              onPress={() => open("changePassword")}
              disabled={busy}
              kind="soft"
            />
          )}
          <Button
            label="Se déconnecter"
            kind="plain"
            onPress={logout}
            disabled={busy}
          />
          <Heading>Suppression des données</Heading>
          <Button
            label="Supprimer toutes mes listes"
            kind="danger"
            disabled={busy || !data.lists.length}
            onPress={() => open("clearLists")}
          />
          {docker && (
            <Button
              label="Supprimer mon compte"
              kind="danger"
              disabled={busy}
              onPress={() => open("deleteAccount")}
            />
          )}
        </>
      )}
    </Page>
  );
}
