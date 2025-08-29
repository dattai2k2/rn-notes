import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function NoteItem({ note, onPress }) {
  const date = new Date(note.updatedAt);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.item, pressed && { opacity: 0.7 }]}>
      <Text style={styles.title} numberOfLines={1}>{note.title}</Text>
      <Text style={styles.body} numberOfLines={2}>{note.body || '...'}</Text>
      <View style={styles.meta}>
        <Text style={styles.date}>
          {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee'
  },
  title: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  body: { color: '#555' },
  meta: { marginTop: 8, alignItems: 'flex-end' },
  date: { fontSize: 12, color: '#999' },
});
