import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'application' | 'status' | 'reminder';
  timestamp: Date;
  read: boolean;
  data?: any;
}

class NotificationService {
  private notifications: Notification[] = [];
  private listeners: ((notifications: Notification[]) => void)[] = [];

  async init() {
    try {
      const stored = await AsyncStorage.getItem('notifications');
      if (stored) {
        this.notifications = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load notifications:', error);
    }
  }

  async addNotification(notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date(),
      read: false,
    };

    this.notifications.unshift(newNotification);
    await this.saveNotifications();
    this.notifyListeners();

    // Show alert for important notifications
    if (notification.type === 'application') {
      Alert.alert(notification.title, notification.message);
    }
  }

  async markAsRead(id: string) {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      await this.saveNotifications();
      this.notifyListeners();
    }
  }

  async markAllAsRead() {
    this.notifications.forEach(n => n.read = true);
    await this.saveNotifications();
    this.notifyListeners();
  }

  async clearAll() {
    this.notifications = [];
    await this.saveNotifications();
    this.notifyListeners();
  }

  getNotifications(): Notification[] {
    return this.notifications;
  }

  getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  subscribe(listener: (notifications: Notification[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private async saveNotifications() {
    try {
      await AsyncStorage.setItem('notifications', JSON.stringify(this.notifications));
    } catch (error) {
      console.error('Failed to save notifications:', error);
    }
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.notifications));
  }

  // Smart notification generators
  async notifyNewApplication(studentName: string, internshipTitle: string) {
    await this.addNotification({
      title: '🎯 New Application',
      message: `${studentName} applied for ${internshipTitle}`,
      type: 'application',
      data: { studentName, internshipTitle }
    });
  }

  async notifyBulkAction(count: number, action: string) {
    await this.addNotification({
      title: '⚡ Bulk Action Complete',
      message: `${count} applications ${action} successfully`,
      type: 'status',
      data: { count, action }
    });
  }

  async notifyPendingReminder(count: number) {
    if (count > 5) {
      await this.addNotification({
        title: '⏰ Pending Applications',
        message: `You have ${count} applications waiting for review`,
        type: 'reminder',
        data: { count }
      });
    }
  }
}

export const notificationService = new NotificationService();