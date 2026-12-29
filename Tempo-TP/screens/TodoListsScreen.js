import { Summary } from "./HomeScreen";
import { Columns } from "../components/UI";
import { useAuth } from "../context/AuthContext";
import { Page, Card, Label, Heading } from "../components/UI";
import { Add, Editor } from "../components/Editor";
import { ListRow } from "./HomeScreen";

export default function TodoListsScreen({ navigation }) {
  const { data } = useAuth();
  return (
    <Page wide title="Mes listes">
      <Columns
        overview={
          <>
            <Summary items={data.lists.flatMap((list) => list.items)} />
            <Heading>Créer une liste</Heading>
            <Add />
          </>
        }
      >
        <Heading>Listes ({data.lists.length})</Heading>
        {!data.lists.length && (
          <Card>
            <Label muted>
              Donne un nom à ta première liste, puis appuie sur Ajouter.
            </Label>
          </Card>
        )}
        {data.lists.map((list) => (
          <Card key={list.id} style={{ paddingVertical: 11 }}>
            <Editor entry={list} list>
              <ListRow
                list={list}
                open={() =>
                  navigation.push("TodoItems", { todoListId: list.id })
                }
              />
            </Editor>
          </Card>
        ))}
      </Columns>
    </Page>
  );
}
