import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import NoteItem from '../src/components/NoteItem';
import { loadNotes } from '../src/storage/notes';

export default function Home() {
    const router = useRouter();
    const [notes, setNotes] = useState([]);
    const [q, setQ] = useState('');

    const refresh = useCallback(async () => {
        const data = await loadNotes();
        data.sort((a, b) => b.updatedAt - a.updatedAt);
        setNotes(data);
    }, []);

    // Luôn refresh khi màn hình Home được focus
    useEffect(() => { refresh(); }, [refresh]);
    useFocusEffect(React.useCallback(() => {
        refresh();
    }, [refresh]));

    const filtered = notes.filter(n => (n.title + ' ' + n.body).toLowerCase().includes(q.toLowerCase()));

    return (
        <View style={styles.container}>
            <TextInput placeholder="Tìm kiếm..." value={q} onChangeText={setQ} style={styles.search} />
            {filtered.length === 0 ? (
                <View style={styles.empty}><Text style={{ color: '#777' }}>Chưa có ghi chú nào</Text></View>
            ) : (
                <FlatList
                    data={filtered}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={{ padding: 12 }}
                    renderItem={({ item }) => (
                        <NoteItem note={item} onPress={() => router.push({ pathname: '/edit', params: { id: item.id } })} />
                    )}
                />
            )}
            <TouchableOpacity style={styles.fab} onPress={() => router.push('/edit')} activeOpacity={0.8}>
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fafafa' },
    search: { backgroundColor: '#fff', margin: 12, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: '#eee' },
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    fab: { position: 'absolute', right: 20, bottom: 30, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0ea5e9', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, elevation: 6 },
    fabText: { color: '#fff', fontSize: 32, lineHeight: 32, marginTop: -2 }
});
