import { useState } from "react";
import { View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { Page, Card, Input, Label, Button } from "../components/UI";

export default function AuthScreen({ route, navigation }) {
  const signup = route.name === "SignUp";
  const { run, busy, dismiss } = useAuth();
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const mismatch = signup && password !== confirm;
  const disabled =
    busy ||
    !user.trim() ||
    !password ||
    mismatch ||
    (signup && (user.trim().length < 3 || password.length < 12));

  function submit() {
    if (!disabled)
      run(signup ? "signUp" : "signIn", { username: user.trim(), password });
  }
  function changeMode() {
    dismiss();
    setPassword("");
    setConfirm("");
    setShow(false);
    navigation.navigate(signup ? "SignIn" : "SignUp");
  }

  return (
    <Page>
      <View style={{ marginTop: 22, marginBottom: 6, gap: 6 }}>
        <Label size={30} weight="800">
          {signup ? "Créer un compte" : "Bon retour !"}
        </Label>
        <Label muted>
          {signup
            ? "Organise tes listes et suis tes progrès."
            : "Connecte-toi pour retrouver tes listes."}
        </Label>
      </View>
      <Card>
        <Label weight="600">Nom d’utilisateur</Label>
        <Input
          label="Ton identifiant"
          autoComplete="username"
          value={user}
          onChangeText={setUser}
          maxLength={80}
        />
        <Label weight="600">Mot de passe</Label>
        <Input
          label="Mot de passe"
          value={password}
          secureTextEntry={!show}
          onChangeText={setPassword}
          autoComplete={signup ? "new-password" : "current-password"}
          onSubmitEditing={submit}
        />
        {signup && (
          <>
            <Label muted size={13}>
              Identifiant de 3 caractères minimum et mot de passe de 12
              caractères minimum.
            </Label>
            <Input
              label="Confirme le mot de passe"
              secureTextEntry={!show}
              value={confirm}
              onChangeText={setConfirm}
              onSubmitEditing={submit}
            />
            {!!confirm && mismatch && (
              <Label muted>Les mots de passe diffèrent.</Label>
            )}
          </>
        )}
        <Button
          kind="plain"
          label={show ? "Masquer la saisie" : "Afficher la saisie"}
          onPress={() => setShow(!show)}
        />
        <Button
          label={signup ? "Créer mon compte" : "Se connecter"}
          onPress={submit}
          disabled={disabled}
        />
      </Card>
      <Button
        label={
          signup ? "Déjà un compte ? Se connecter" : "Nouveau ? Créer un compte"
        }
        kind="soft"
        onPress={changeMode}
        disabled={busy}
      />
    </Page>
  );
}
