import AsyncStorage from '@react-native-async-storage/async-storage';
import { cancelReminder, scheduleNoteReminder } from '../notify';

const KEY = 'NOTES_V1';

export async function loadNotes() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveNotes(notes) {
  await AsyncStorage.setItem(KEY, JSON.stringify(notes));
}

export async function createNote({ title, body, remindAt }) {
  const notes = await loadNotes();
  const now = Date.now();

  let notifId = null;
  if (remindAt && remindAt > now) {
    notifId = await scheduleNoteReminder({ title, body, when: remindAt });
  }
  const newNote = {
    id: String(now),
    title: title?.trim() || 'Không tiêu đề',
    body: body || '',
    updatedAt: now,
    remindAt: remindAt || null,
    notifId: notifId || null,
  };

  const updated = [newNote, ...notes];
  await saveNotes(updated);
  return newNote;
}

export async function updateNote(id, { title, body, remindAt }) {
  const notes = await loadNotes();
  const updated = [];
  for (const n of notes) {
    if (n.id !== id) { updated.push(n); continue; }
    // Nếu đổi hẹn giờ: hủy cái cũ
    if (n.notifId && (remindAt !== n.remindAt)) {
      await cancelReminder(n.notifId);
    }
    let notifId = n.notifId || null;
    if (remindAt && remindAt > Date.now()) {
      // đặt lại lịch mới
      notifId = await scheduleNoteReminder({ title, body, when: remindAt });
    } else {
      notifId = null;
    }
    updated.push({
      ...n,
      title: title?.trim() || 'Không tiêu đề',
      body: body || '',
      updatedAt: Date.now(),
      remindAt: remindAt || null,
      notifId,
    });
  }
  await saveNotes(updated);
}

export async function deleteNote(id) {
  const notes = await loadNotes();
  for (const n of notes) {
    if (n.id === id && n.notifId) {
      await cancelReminder(n.notifId);
    }
  }
  const updated = notes.filter(n => n.id !== id);
  await saveNotes(updated);
}
