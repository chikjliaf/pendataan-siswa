import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import {
  Appbar,
  Button,
  Checkbox,
  Dialog,
  List,
  Portal,
  Surface,
  Text,
  TextInput,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

type Todo = {
  id: string;
  title: string;
  completed: boolean;
};

export default function TodoPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);

  const [visible, setVisible] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editInput, setEditInput] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);
  const [inputEdit, setInputEdit] = useState("");   

  async function loadTodos() {
    const storedTodos = await AsyncStorage.getItem("todos");
    if (storedTodos) {
      setTodos(JSON.parse(storedTodos));
    }
    setLoading(false);
  }

  useEffect(() => {
    loadTodos();
  }, []);

  async function addTodo() {
    if (!input.trim()) return;

    const newTodo: Todo = {
      id: Math.random().toString(),
      title: input,
      completed: false,
    };
    const updatedTodos = [...todos, newTodo];
    setTodos(updatedTodos);
    setInput("");
    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));
  }

  async function deleteTodo(id: string) {
    const updatedTodos = todos.filter((todo) => todo.id !== id);
    setTodos(updatedTodos);
    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));
  }

  async function toggleTodo(id: string) {
    const updatedTodos = todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo,
    );
    setTodos(updatedTodos);
    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));
  }

  async function saveEdit() {
    if (editId === null) return;

  const updatedTodos = todos.map((todo) =>
  todo.id === editId ? { ...todo, title: editInput } : todo,
  );

  setTodos(updatedTodos);
  setVisible(false);
  setEditId(null);
  setEditInput("");
  }

  if (loading) {
    return (
      <View
        style={{
          backgroundColor: "#f5f5f5",
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Appbar.Header>
        <Appbar.BackAction />
        <Appbar.Content title="Todo" />
      </Appbar.Header>

      <View style={{ padding: 16, gap: 16, flex: 1 }}>
        <Surface style={{ padding: 16, elevation: 4, borderRadius: 12 }}>
          <TextInput
            value={input}
            label="Add Todo"
            onChangeText={setInput}
            mode="outlined"
            onSubmitEditing={addTodo}
            returnKeyType="done"
            right={
              <TextInput.Icon
                icon="plus"
                onPress={addTodo}
                disabled={!input.trim()}
              />
            }
          />
        </Surface>

        <ScrollView style={{ flex: 1 }}>
          {todos.length === 0 ? (
            <Surface
              style={{
                padding: 20,
                borderRadius: 8,
                elevation: 1,
                alignItems: "center",
              }}
            >
              <Text>No todos yet. Add one above!</Text>
            </Surface>
          ) : (
            todos.map((todo) => (
              <Surface
                key={todo.id}
                style={{ marginBottom: 12, borderRadius: 8, elevation: 1 }}
              >
                <List.Item
                  title={todo.title}
                  titleStyle={{
                    color: todo.completed ? "gray" : "black",
                    textDecorationLine: todo.completed
                      ? "line-through"
                      : "none",
                  }}
                  left={(props) => (
                    <Checkbox
                      status={todo.completed ? "checked" : "unchecked"}
                      onPress={() => toggleTodo(todo.id)}
                    />
                  )}
                  right={(props) => (
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <Button
                        mode="text"
                        compact
                        onPress={() => {setEditId(todo.id); setVisible(true);}}
                        style={{ marginRight: 8 }}
                      >
                        Delete
                      </Button>
                      <Button
                        onPress={() => {
                          setVisible(true);
                          setEditId(todo.id);
                          setEditInput(todo.title);
                          
                        }}
                      >
                        Edit
                      </Button>
                    </View>
                  )}
                />
              </Surface>
            ))
          )}
        </ScrollView>
      </View>

    <Portal>
    <Dialog visible={visible} onDismiss={() => setVisible(false)}>
       <Dialog.Title>Edit Todo</Dialog.Title>
        <Dialog.Content>
          <TextInput label="Todo" mode="outlined" onChangeText={setEditInput} value={editInput} />
          </Dialog.Content>

        <Dialog.Actions>
          <Button onPress={() => setVisible(false)}>Cancel</Button>
          <Button onPress={saveEdit} >Save</Button>
        </Dialog.Actions>
     </Dialog>
    </Portal>

    </SafeAreaView>
  );
}