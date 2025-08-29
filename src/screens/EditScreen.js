import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { createNote, deleteNote, loadNotes, updateNote } from '../storage/notes';

export default function EditScreen({ route, navigation }) {
  const id = route.params?.id;
  const isEdit = !!id;

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => {
    (async () => {
      if (isEdit) {
        const notes = await loadNotes();
        const n = notes.find(x => x.id === id);
        if (n) {
          setTitle(n.title);
          setBody(n.body);
        }
      }
    })();
  }, [id, isEdit]);

  const onSave = async () => {
    if (isEdit) {
      await updateNote(id, { title, body });
    } else {
      await createNote({ title, body });
    }
    navigation.goBack();
  };

  const onDelete = async () => {
    Alert.alert('Xoá ghi chú', 'Bạn chắc chắn muốn xoá?', [
      { text: 'Huỷ' },
      { text: 'Xoá', style: 'destructive', onPress: async () => {
          await deleteNote(id);
          navigation.goBack();
        }
      }
    ]);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#fff' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <TextInput
          placeholder="Tiêu đề"
          value={title}
          onChangeText={setTitle}
          style={styles.title}
        />
        <TextInput
          placeholder="Nội dung..."
          value={body}
          onChangeText={setBody}
          style={styles.body}
          multiline
          textAlignVertical="top"
        />
      </View>

      <View style={styles.actions}>
        {isEdit && (
          <TouchableOpacity onPress={onDelete} style={[styles.btn, styles.btnDanger]}>
            <Text style={styles.btnText}>Xoá</Text>
          </TouchableOpacity>
        )}
        <View style={{ flex: 1 }} />
        <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.btn, styles.btnGhost]}>
          <Text style={[styles.btnText, { color: '#111' }]}>Hủy</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onSave} style={[styles.btn, styles.btnPrimary]}>
          <Text style={styles.btnText}>Lưu</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 10 },
  title: {
    fontSize: 18, fontWeight: '700',
    borderWidth: 1, borderColor: '#eee', borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10
  },
  body: {
    flex: 1,
    borderWidth: 1, borderColor: '#eee', borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 12,
    fontSize: 16
  },
  actions: {
    flexDirection: 'row', alignItems: 'center',
    padding: 12, borderTopWidth: 1, borderTopColor: '#f0f0f0', backgroundColor: '#fff'
  },
  btn: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 10, marginLeft: 10 },
  btnPrimary: { backgroundColor: '#0ea5e9' },
  btnDanger: { backgroundColor: '#ef4444' },
  btnGhost: { backgroundColor: '#f3f4f6' },
  btnText: { color: '#fff', fontWeight: '700' },
});
