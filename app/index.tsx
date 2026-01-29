import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Text,
  TextInput,
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Student = {
  id: number;
  name: string;
  kelas: string;
  jurusan: string;
  favorite?: boolean;
};

export default function IndexPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [form, setForm] = useState({ name: "", kelas: "", jurusan: "" });
  const [search, setSearch] = useState(""); 
  const [sortAZ, setSortAZ] = useState(true);
  const [filterKelas, setFilterKelas] = useState<string>("");
  const [editId, setEditId] = useState<number | null>(null);

  const STORAGE_KEY = "students";

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (data) setStudents(JSON.parse(data));
  }

  async function save(data: Student[]) {
    setStudents(data);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function handleChange(key: keyof typeof form, value: string) {
    setForm({ ...form, [key]: value });
  }

  function addStudent() {
    if (!form.name || !form.kelas || !form.jurusan) return;

    if (editId) {
      const updated = students.map((s) =>
        s.id === editId ? { ...s, ...form } : s,
      );
      save(updated);
      setEditId(null);
    } else {
      const newStudent: Student = {
        id: Date.now(),
        ...form,
        favorite: false,
      };
      save([...students, newStudent]);
    }

    setForm({ name: "", kelas: "", jurusan: "" });
  }

  function toggleFavorite(id: number) {
    const student = students.find((s) => s.id === id);
    if (!student) return;

    setForm({
      name: student.name,
      kelas: student.kelas,
      jurusan: student.jurusan,
    });
    setEditId(id);
  }

  function deleteStudent(id: number) {
    const updated = students.filter((s) => s.id !== id);
    save(updated);
  }

  const filteredStudents = students
    .filter((s) => (filterKelas ? s.kelas === filterKelas : true))
    .sort((a, b) =>
      sortAZ ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name),
    );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pendataan Siswa</Text>
        <Text style={styles.headerSubtitle}>
          Total siswa: {students.length}
        </Text>
      </View>

      <View style={styles.form}>
        <TextInput
          placeholder="Nama"
          value={form.name}
          onChangeText={(v) => handleChange("name", v)}
          style={styles.input}
          placeholderTextColor="#7aaad9"
        />
        <TextInput
          placeholder="Kelas"
          value={form.kelas}
          onChangeText={(v) => handleChange("kelas", v)}
          style={styles.input}
          placeholderTextColor="#7aaad9"
        />
        <TextInput
          placeholder="Jurusan"
          value={form.jurusan}
          onChangeText={(v) => handleChange("jurusan", v)}
          style={styles.input}
          placeholderTextColor="#7aaad9"
        />

        <TouchableOpacity style={styles.saveButton} onPress={addStudent}>
          <Text style={styles.saveText}>
            {editId ? "Update Siswa" : "Tambah Siswa"}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {filteredStudents.map((item) => (
          <View key={item.id} style={styles.card}>
            <Text style={styles.cardName}>{item.name}</Text>

            <View style={styles.row}>
              <Text style={styles.label}>Kelas</Text>
              <Text style={styles.value}>{item.kelas}</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Jurusan</Text>
              <Text style={styles.value}>{item.jurusan}</Text>
            </View>

            <View style={{ flexDirection: "row", marginTop: 10 }}>
              <TouchableOpacity
                style={{ marginRight: 12 }}
                onPress={() => toggleFavorite(item.id)}
              >
                <Text style={{ color: "#5fa8ff", fontWeight: "bold" }}>
                  Edit
                </Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => deleteStudent(item.id)}>
                <Text style={{ color: "#ff7ab8", fontWeight: "bold" }}>
                  Hapus
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#eaf4ff",
    paddingHorizontal: 16,
  },
  header: {
    marginTop: 10,
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#5fa8ff",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#ff8fc4",
    marginTop: 4,
  },
  form: {
    backgroundColor: "#ffe6f1",
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
    elevation: 4,
  },
  input: {
    backgroundColor: "#f4f9ff",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#9ecbff",
    marginBottom: 12,
    color: "#4a90e2",
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: "#7db7ff",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  saveText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 14,
  },
  card: {
    backgroundColor: "#ffd6e8",
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    elevation: 2,
  },
  cardName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4a90e2",
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  label: {
    color: "#7db7ff",
    fontWeight: "500",
  },
  value: {
    fontWeight: "600",
    color: "#ff7ab8",
  },
});
