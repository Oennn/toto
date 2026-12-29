import { useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { useAuth } from "../context/AuthContext";
import { Input, Button, Label, row } from "./UI";
import { useColors } from "./Theme";

export function Add({ listId, onCreated }) {
  const [text, setText] = useState("");
  const { busy, run } = useAuth();
  async function save() {
    const value = text.trim();
    if (!value || busy) return;
    let success;
    if (listId) {
      success = await run("createItem", { listId, content: value });
    } else {
      success = await run("createList", { title: value });
    }
    if (success) {
      setText("");
      onCreated?.();
    }
  }
  return (
    <View style={row}>
      <Input
        label={listId ? "Nouvelle tâche" : "Nouvelle liste"}
        value={text}
        style={{ flex: 1 }}
        onChangeText={setText}
        maxLength={listId ? 300 : 80}
        editable={!busy}
        onSubmitEditing={save}
      />
      <Button
        icon="add"
        label="Ajouter"
        disabled={busy || !text.trim()}
        onPress={save}
      />
    </View>
  );
}

export function Editor({ entry, children, list = false }) {
  const { width } = useWindowDimensions();
  const [mode, setMode] = useState(null);
  const [draft, setDraft] = useState("");
  const { busy, run } = useAuth();
  const title = list ? entry.title : entry.content;
  const c = useColors();
  const { id } = entry;

  async function save() {
    const value = draft.trim();
    if (!value || busy) return;
    let success;
    if (list) {
      success = await run("renameList", { id, title: value });
    } else {
      success = await run("renameItem", { id, content: value });
    }
    if (success) {
      setMode(null);
    }
  }

  if (mode === "rename")
    return (
      <View style={{ gap: 8 }}>
        <Input
          autoFocus
          label={list ? "Nom de la liste" : "Texte de la tâche"}
          value={draft}
          maxLength={list ? 80 : 300}
          onChangeText={setDraft}
          onSubmitEditing={save}
          editable={!busy}
        />
        <View style={row}>
          <Button
            kind="plain"
            label="Annuler"
            disabled={busy}
            onPress={() => setMode(null)}
          />
          <Button
            label="Enregistrer"
            disabled={busy || !draft.trim()}
            onPress={save}
          />
        </View>
      </View>
    );

  if (mode === "delete")
    return (
      <View style={{ gap: 8 }}>
        <Label weight="600" color={c.danger}>
          Supprimer « {title} »{list ? " et toutes ses tâches" : ""} ?
        </Label>
        <Label size={14} muted>
          Cette action est irréversible.
        </Label>
        <View style={row}>
          <Button
            kind="plain"
            label="Annuler"
            disabled={busy}
            onPress={() => setMode(null)}
          />
          <Button
            kind="erase"
            label="Supprimer"
            disabled={busy}
            onPress={() => run(list ? "deleteList" : "deleteItem", { id })}
          />
        </View>
      </View>
    );

  const commands = (
    <View style={[row, { gap: 1, justifyContent: "flex-end" }]}>
      <Button
        kind="plain"
        icon="edit"
        a11y={"Modifier " + title}
        disabled={busy}
        onPress={() => {
          setDraft(title);
          setMode("rename");
        }}
      />
      <Button
        kind="danger"
        icon="trash"
        a11y={"Supprimer " + title}
        disabled={busy}
        onPress={() => setMode("delete")}
      />
    </View>
  );
  return list && width < 600 ? (
    <View>
      {children}
      {commands}
    </View>
  ) : (
    <View style={[row, { gap: 4 }]}>
      <View style={{ flex: 1 }}>{children}</View>
      {commands}
    </View>
  );
}
