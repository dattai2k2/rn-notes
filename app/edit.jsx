import DateTimePicker from '@react-native-community/datetimepicker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { createNote, deleteNote, loadNotes, updateNote } from '../src/storage/notes';

export default function Edit() {
    const router = useRouter();
    const { id: rawId } = useLocalSearchParams();
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    const isEdit = !!id;

    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');

    const [enableReminder, setEnableReminder] = useState(false);
    const [remindAt, setRemindAt] = useState(null); // number (ms)

    useEffect(() => {
        (async () => {
            if (isEdit) {
                const notes = await loadNotes();
                const n = notes.find(x => x.id === id);
                if (n) {
                    setTitle(n.title);
                    setBody(n.body);
                }
                if (n.remindAt) { setEnableReminder(true); setRemindAt(n.remindAt); }
            }
        })();
    }, [id, isEdit]);

    const [saving, setSaving] = useState(false);

    const onSave = async () => {
        try {
            setSaving(true);
            const payload = { title, body, remindAt: enableReminder ? remindAt : null };
            if (isEdit) await updateNote(id, payload);
            else await createNote(payload);
            router.back();
        } catch (e) {
            Alert.alert('Lỗi', 'Không thể lưu ghi chú. ' + (e?.message ?? ''));
        } finally {
            setSaving(false);
        }
    };

    const onDelete = async () => {
        const ok = await confirmAsync({ title: 'Xoá ghi chú', message: 'Bạn chắc chắn muốn xoá?' });
        if (!ok) return;
        await deleteNote(id);
        router.back();
    };

    const confirmAsync = ({ title = '', message = '', okText = 'Xoá', cancelText = 'Huỷ' }) => {
        if (Platform.OS === 'web') {
            return Promise.resolve(window.confirm(`${title}\n${message}`));
        }
        return new Promise(resolve => {
            Alert.alert(title, message, [
                { text: cancelText, style: 'cancel', onPress: () => resolve(false) },
                { text: okText, style: 'destructive', onPress: () => resolve(true) },
            ]);
        });
    };

    return (
        <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#fff' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={styles.container}>
                <TextInput placeholder="Tiêu đề" value={title} onChangeText={setTitle} style={styles.title} />
                <TextInput placeholder="Nội dung..." value={body} onChangeText={setBody} style={styles.body} multiline textAlignVertical="top" />
                <View style={{ marginTop: 8 }}>
                    <TouchableOpacity
                        onPress={() => setEnableReminder(v => !v)}
                        style={{ padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#eee', backgroundColor: enableReminder ? '#e6fffb' : '#fff' }}>
                        <Text style={{ fontWeight: '700' }}>
                            {enableReminder ? '⏰ Đang bật hẹn giờ' : 'Bật hẹn giờ'}
                        </Text>
                        {Platform.OS === 'web' && enableReminder && (
                            <Text style={{ marginTop: 6, color: '#b45309' }}>
                                * Nhắc giờ chỉ hoạt động trên Android/iOS (trình duyệt web không hỗ trợ).
                            </Text>
                        )}
                    </TouchableOpacity>

                    {enableReminder && Platform.OS !== 'web' && (
                        <View style={{ marginTop: 10 }}>
                            <DateTimePicker
                                mode="datetime"
                                value={remindAt ? new Date(remindAt) : new Date(Date.now() + 5 * 60 * 1000)}
                                minimumDate={new Date(Date.now() + 60 * 1000)}
                                onChange={(e, d) => {
                                    if (d) setRemindAt(d.getTime());
                                }}
                            />
                        </View>
                    )}
                </View>
            </View>
            <View style={styles.actions}>
                {isEdit && (<TouchableOpacity onPress={onDelete} style={[styles.btn, styles.btnDanger]}><Text style={styles.btnText}>Xoá</Text></TouchableOpacity>)}
                <View style={{ flex: 1 }} />
                <TouchableOpacity onPress={() => router.back()} style={[styles.btn, styles.btnGhost]}><Text style={[styles.btnText, { color: '#111' }]}>Hủy</Text></TouchableOpacity>
                <TouchableOpacity disabled={saving} onPress={onSave} style={[styles.btn, styles.btnPrimary, saving && { opacity: .6 }]}>
                    <Text style={styles.btnText}>{saving ? 'Đang lưu…' : 'Lưu'}</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, gap: 10 },
    title: { fontSize: 18, fontWeight: '700', borderWidth: 1, borderColor: '#eee', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
    body: { flex: 1, borderWidth: 1, borderColor: '#eee', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, fontSize: 16 },
    actions: { flexDirection: 'row', alignItems: 'center', padding: 12, borderTopWidth: 1, borderTopColor: '#f0f0f0', backgroundColor: '#fff' },
    btn: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 10, marginLeft: 10 },
    btnPrimary: { backgroundColor: '#0ea5e9' },
    btnDanger: { backgroundColor: '#ef4444' },
    btnGhost: { backgroundColor: '#f3f4f6' },
    btnText: { color: '#fff', fontWeight: '700' },
});
