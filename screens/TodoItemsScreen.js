import { Columns } from "../components/UI";
import { useState } from "react";
import { View, Pressable } from "react-native";
import { useAuth } from "../context/AuthContext";
import { useColors } from "../components/Theme";
import { Page, Card, Label, Button, Input, row } from "../components/UI";
import { Add, Editor } from "../components/Editor";
import Icon from "../components/Icon";
import { Summary } from "./HomeScreen";
import { visible, stats } from "../model/tasks.mjs";

export default function TodoItemsScreen({ route, navigation }) {
  const { data, run, busy } = useAuth();
  const listId = route.params.todoListId;
  const list = data.lists.find((l) => l.id === listId);
  const [filter, setFilter] = useState("Toutes");
  const [search, setSearch] = useState("");
  const c = useColors();
  const back = () => navigation.popToTop();

  if (!list)
    return (
      <Page title="Liste indisponible" back={back}>
        <Label>Cette liste a été supprimée.</Label>
      </Page>
    );

  const shown = visible(list.items, filter, search);
  const { done, remaining } = stats(list.items);
  return (
    <Page wide title={list.title} back={back}>
      <Columns
        overview={
          <>
            <Summary items={list.items} />
            <Add
              key={listId}
              listId={listId}
              onCreated={() => {
                if (filter === "Faites") setFilter("Toutes");
                setSearch("");
              }}
            />
          </>
        }
      >
        <View style={row}>
          <Input
            label="Rechercher une tâche"
            value={search}
            style={{ flex: 1 }}
            onChangeText={setSearch}
          />
          {!!search && (
            <Button
              icon="close"
              kind="soft"
              a11y="Effacer la recherche"
              onPress={() => setSearch("")}
            />
          )}
        </View>
        <View style={row}>
          {["Toutes", "À faire", "Faites"].map((label) => (
            <Button
              key={label}
              label={
                label +
                " · " +
                (label === "Toutes"
                  ? list.items.length
                  : label === "Faites"
                    ? done
                    : remaining)
              }
              style={{ flex: 1, paddingHorizontal: 3 }}
              selected={filter === label}
              kind={filter === label ? "solid" : "soft"}
              onPress={() => setFilter(label)}
            />
          ))}
        </View>
        <Card style={{ padding: 12, gap: 8 }}>
          <Label size={13} muted>
            {shown.length} affichée{shown.length !== 1 ? "s" : ""} sur{" "}
            {list.items.length}
          </Label>
          {shown.map((item) => (
            <Editor entry={item} key={item.id}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel={item.content}
                accessibilityState={{ checked: item.done, disabled: busy }}
                disabled={busy}
                style={[row, { minHeight: 48 }]}
                onPress={() =>
                  run("setDone", { id: item.id, done: !item.done })
                }
              >
                <View
                  style={{
                    borderColor: item.done ? c.green : c.muted,
                    borderWidth: 1.5,
                    width: 24,
                    height: 24,
                    borderRadius: 8,
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: item.done ? c.green : c.paper,
                  }}
                >
                  {item.done && <Icon name="check" color={c.paper} size={16} />}
                </View>
                <Label
                  muted={item.done}
                  style={{
                    flex: 1,
                    textDecorationLine: item.done ? "line-through" : "none",
                  }}
                >
                  {item.content}
                </Label>
              </Pressable>
            </Editor>
          ))}
          {!shown.length && list.items.length > 0 && (
            <Button
              kind="soft"
              label="Réinitialiser les filtres"
              onPress={() => {
                setFilter("Toutes");
                setSearch("");
              }}
            />
          )}
          {!shown.length && (
            <Label muted>
              {list.items.length
                ? "Aucun résultat avec ces filtres."
                : "Ajoute ta première tâche."}
            </Label>
          )}
        </Card>
        <Label muted size={13}>
          Actions sur toute la liste, même les tâches masquées
        </Label>
        <View style={row}>
          <Button
            label="Tout cocher"
            style={{ flex: 1 }}
            kind="soft"
            disabled={busy || !remaining}
            onPress={() => run("setAll", { listId, done: true })}
          />
          <Button
            label="Tout décocher"
            style={{ flex: 1 }}
            kind="soft"
            disabled={busy || !done}
            onPress={() => run("setAll", { listId, done: false })}
          />
        </View>
      </Columns>
    </Page>
  );
}
