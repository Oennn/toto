import { Columns } from "../components/UI";
import { useState } from "react";
import { View, Pressable } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { useAuth } from "../context/AuthContext";
import { stats, findTasks } from "../model/tasks.mjs";
import {
  Input,
  Bar,
  Button,
  Card,
  Heading,
  Label,
  Page,
  row,
} from "../components/UI";
import { useColors } from "../components/Theme";
import Icon from "../components/Icon";

export function Summary({ items }) {
  const { done, total, percent } = stats(items);
  return (
    <View
      style={{
        backgroundColor: "#453ABA",
        borderRadius: 23,
        padding: 20,
        gap: 14,
        overflow: "hidden",
      }}
    >
      <View style={{ position: "absolute", right: -15, top: -20 }}>
        <Svg width={160} height={138} viewBox="0 0 160 138" fill="none">
          {[60, 47, 34].map((r) => (
            <Circle
              key={r}
              cx={94}
              cy={62}
              r={r}
              stroke="#7066DA"
              strokeWidth={2}
            />
          ))}
          <Circle
            cx={94}
            cy={62}
            r={34}
            stroke="#91E7CC"
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={[
              (2 * Math.PI * 34 * percent) / 100,
              2 * Math.PI * 34,
            ]}
            transform="rotate(-90 94 62)"
          />
          <Path
            d="M81 63l9 9 18-21"
            stroke="#fff"
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
      <View style={{ gap: 4, paddingRight: 75 }}>
        <Label color="#E4E1FF" weight="600" size={14}>
          Progression
        </Label>
        <Label color="white" weight="800" size={36}>
          {percent} %
        </Label>
      </View>
      <Bar percent={percent} color="#94EDD0" hero />
      <Label color="white" size={15} weight="600">
        {done} / {total} {total === 1 ? "tâche réalisée" : "tâches réalisées"}
      </Label>
    </View>
  );
}

export function ListRow({ list, open }) {
  const { total, done, percent } = stats(list.items);
  const c = useColors();
  const finished = total > 0 && done === total;
  return (
    <Pressable
      onPress={open}
      accessibilityRole="button"
      accessibilityLabel={"Ouvrir " + list.title}
      style={({ pressed }) => [
        row,
        { paddingVertical: 6, opacity: pressed ? 0.65 : 1, gap: 12 },
      ]}
    >
      <View style={{ borderRadius: 13, backgroundColor: c.tint, padding: 11 }}>
        <Icon
          name={finished ? "check" : "folder"}
          color={finished ? c.green : c.accent}
        />
      </View>
      <View style={{ flex: 1, gap: 8 }}>
        <Label size={16} weight="600">
          {list.title}
        </Label>
        <Bar percent={percent} color={finished ? c.green : c.accent} />
      </View>
      <Label size={14} weight="600" muted>
        {done}/{total}
      </Label>
      <Icon name="next" size={15} color={c.muted} />
    </Pressable>
  );
}

function TaskFinder({ lists, open }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("À faire");
  const [expanded, setExpanded] = useState(false);
  const colors = useColors();
  const matches = findTasks(lists, filter, search);
  const displayed = expanded ? matches : matches.slice(0, 3);
  return (
    <>
      <View style={[row, { justifyContent: "space-between" }]}>
        <Heading>Mes tâches</Heading>
        <Label muted>
          {matches.length} résultat{matches.length > 1 ? "s" : ""}
        </Label>
      </View>
      <Card>
        <View style={row}>
          <Input
            label="Rechercher dans toutes les listes"
            value={search}
            style={{ flex: 1 }}
            onChangeText={(text) => {
              setSearch(text);
              setExpanded(false);
            }}
          />
          {search.length > 0 && (
            <Button
              icon="close"
              a11y="Effacer la recherche"
              kind="soft"
              onPress={() => {
                setSearch("");
                setExpanded(false);
              }}
            />
          )}
        </View>
        <View style={row}>
          {["Toutes", "À faire", "Faites"].map((label) => (
            <Button
              key={label}
              label={label}
              selected={filter === label}
              kind={filter === label ? "solid" : "soft"}
              style={{ flex: 1, paddingHorizontal: 3 }}
              onPress={() => {
                setFilter(label);
                setExpanded(false);
              }}
            />
          ))}
        </View>
        {displayed.map(({ list, task }) => (
          <Pressable
            key={task.id}
            accessibilityRole="button"
            accessibilityLabel={task.content + " · Ouvrir " + list.title}
            onPress={() => open(list)}
            style={({ pressed }) => [
              row,
              {
                borderTopWidth: 1,
                borderColor: colors.line,
                paddingTop: 12,
                minHeight: 52,
                opacity: pressed ? 0.65 : 1,
              },
            ]}
          >
            <View
              style={{
                width: 9,
                height: 9,
                borderRadius: 5,
                backgroundColor: task.done ? colors.green : colors.accent,
              }}
            />
            <View style={{ flex: 1 }}>
              <Label
                weight="600"
                style={{
                  textDecorationLine: task.done ? "line-through" : "none",
                }}
              >
                {task.content}
              </Label>
              <Label muted size={13}>
                {list.title} · {task.done ? "Faite" : "À faire"}
              </Label>
            </View>
            <Icon name="next" size={15} color={colors.muted} />
          </Pressable>
        ))}
        {matches.length === 0 && (
          <Label muted>
            {search.trim()
              ? "Aucune tâche ne correspond à cette recherche."
              : filter === "À faire"
                ? "Toutes les tâches sont terminées."
                : "Aucune tâche terminée pour le moment."}
          </Label>
        )}
        {matches.length > 3 && (
          <Button
            kind="soft"
            label={
              expanded ? "Réduire" : "Voir les " + matches.length + " résultats"
            }
            onPress={() => setExpanded(!expanded)}
          />
        )}
      </Card>
    </>
  );
}

export default function HomeScreen({ navigation }) {
  const { data } = useAuth();
  const { lists, username } = data;
  function openList(list) {
    navigation.navigate("Todos", {
      screen: "TodoItems",
      params: { todoListId: list.id },
      initial: false,
    });
  }
  const tasks = lists.flatMap((l) => l.items);
  const { done, remaining } = stats(tasks);
  const c = useColors();
  return (
    <Page wide>
      <Columns
        overview={
          <>
            <View>
              <Label weight="800" size={27}>
                Bonjour {username}
              </Label>
              <Label muted>
                {!tasks.length
                  ? "Crée une liste ou ouvre une liste pour ajouter une tâche."
                  : remaining
                    ? "Retrouve les tâches à finir dans toutes tes listes."
                    : "Toutes tes tâches sont terminées !"}
              </Label>
            </View>
            <Summary items={tasks} />
            <View style={row}>
              {[
                [remaining, "À faire", c.accent],
                [done, "Faites", c.green],
                [lists.length, "Listes", c.ink],
              ].map(([n, label, color]) => (
                <Card key={label} style={{ flex: 1, padding: 12, gap: 3 }}>
                  <Label size={25} weight="800" color={color}>
                    {n}
                  </Label>
                  <Label size={14} muted>
                    {label}
                  </Label>
                </Card>
              ))}
            </View>
          </>
        }
      >
        {tasks.length > 0 && <TaskFinder lists={lists} open={openList} />}
        <View style={[row, { justifyContent: "space-between" }]}>
          <Heading>Par liste</Heading>
          <Button
            label="Gérer les listes"
            kind="soft"
            onPress={() =>
              navigation.navigate("Todos", { screen: "TodoLists" })
            }
          />
        </View>
        {lists.length ? (
          <Card>
            {lists.map((list) => (
              <ListRow key={list.id} list={list} open={() => openList(list)} />
            ))}
          </Card>
        ) : (
          <Card>
            <Label muted>
              Crée une liste pour regrouper tes tâches par projet.
            </Label>
          </Card>
        )}
      </Columns>
    </Page>
  );
}
