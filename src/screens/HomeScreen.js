import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import NoteItem from '../components/NoteItem';
import { loadNotes } from '../storage/notes';

export default function HomeScreen({ navigation }) {
  const [notes, setNotes] = useState([]);
  const [q, setQ] = useState('');

  const refresh = useCallback(async () => {
    const data = await loadNotes();
    // Ghi chú mới nhất lên đầu
    data.sort((a, b) => b.updatedAt - a.updatedAt);
    setNotes(data);
  }, []);

  useEffect(() => {
    const unsub = navigation.addListener('focus', refresh);
    refresh();
    return unsub;
  }, [navigation, refresh]);

  const filtered = notes.filter(n =>
    (n.title + ' ' + n.body).toLowerCase().includes(q.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Tìm kiếm..."
        value={q}
        onChangeText={setQ}
        style={styles.search}
        clearButtonMode="while-editing"
      />

      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ color: '#777' }}>Chưa có ghi chú nào</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 12 }}
          renderItem={({ item }) => (
            <NoteItem
              note={item}
              onPress={() => navigation.navigate('Edit', { id: item.id })}
            />
          )}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('Edit')}
        activeOpacity={0.8}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  search: {
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1, borderColor: '#eee'
  },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fab: {
    position: 'absolute', right: 20, bottom: 30,
    width: 56, height: 56, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#0ea5e9', // cyan-600
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, elevation: 6
  },
  fabText: { color: '#fff', fontSize: 32, lineHeight: 32, marginTop: -2 }
});
