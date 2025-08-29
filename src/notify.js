// src/notify.js
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,  // bật popup
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensurePermission() {
  if (Platform.OS === 'web') return { granted: false }; // web: không dùng
  const settings = await Notifications.getPermissionsAsync();
  if (settings.status !== 'granted') {
    const req = await Notifications.requestPermissionsAsync();
    return { granted: req.status === 'granted' };
  }
  return { granted: true };
}

export async function scheduleNoteReminder({ title, body, when }) {
  if (Platform.OS === 'web') return null; // bỏ qua web
  if (!when || when <= Date.now()) return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Default',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const id = await Notifications.scheduleNotificationAsync({
    content: { title: title || 'Ghi chú', body: body || '' },
    trigger: new Date(when), // lịch 1 lần
  });
  return id;
}

export async function cancelReminder(id) {
  if (!id || Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {}
}
