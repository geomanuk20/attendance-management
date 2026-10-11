import { isRunningInExpoGo } from 'expo';

let Notifications: any = null;

// Remote push notifications were deprecated and removed from the Expo Go sandbox in SDK 53+.
// Only load expo-notifications when NOT running in Expo Go (e.g. custom dev client or production build)
// to avoid unsuppressable Android console errors from Expo Go.
if (!isRunningInExpoGo()) {
  try {
    Notifications = require('expo-notifications');
    if (Notifications && typeof Notifications.setNotificationHandler === 'function') {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
    }
  } catch (e) {}
}

export const requestNotificationPermission = async () => {
  if (!Notifications || typeof Notifications.getPermissionsAsync !== 'function') return true;
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted' && typeof Notifications.requestPermissionsAsync === 'function') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  } catch (error) {
    return true;
  }
};

export const triggerTestNotification = async (title: string, body: string) => {
  if (!Notifications || typeof Notifications.scheduleNotificationAsync !== 'function') return;
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: null,
    });
  } catch (error) {}
};

export default Notifications;
