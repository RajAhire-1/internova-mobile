import { View, Text, TouchableOpacity, StyleSheet, Animated, Modal } from 'react-native';
import { useState, useRef } from 'react';

interface QuickActionsMenuProps {
  visible: boolean;
  onClose: () => void;
  onExportCSV: () => void;
  onGenerateReport: () => void;
  onBulkAccept: () => void;
  onBulkReject: () => void;
  onMarkAllRead: () => void;
}

export default function QuickActionsMenu({
  visible,
  onClose,
  onExportCSV,
  onGenerateReport,
  onBulkAccept,
  onBulkReject,
  onMarkAllRead
}: QuickActionsMenuProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useState(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const actions = [
    {
      icon: '📊',
      title: 'Export CSV',
      subtitle: 'Download applications data',
      onPress: onExportCSV,
      color: '#3B82F6'
    },
    {
      icon: '📈',
      title: 'Analytics Report',
      subtitle: 'Generate insights report',
      onPress: onGenerateReport,
      color: '#8B5CF6'
    },
    {
      icon: '✅',
      title: 'Bulk Accept',
      subtitle: 'Accept all pending',
      onPress: onBulkAccept,
      color: '#10B981'
    },
    {
      icon: '❌',
      title: 'Bulk Reject',
      subtitle: 'Reject all pending',
      onPress: onBulkReject,
      color: '#EF4444'
    },
    {
      icon: '👁️',
      title: 'Mark All Read',
      subtitle: 'Clear notifications',
      onPress: onMarkAllRead,
      color: '#6B7280'
    }
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        style={styles.overlay} 
        activeOpacity={1} 
        onPress={onClose}
      >
        <Animated.View 
          style={[
            styles.menu,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >
          <Text style={styles.menuTitle}>Quick Actions</Text>
          
          {actions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={styles.actionItem}
              onPress={() => {
                action.onPress();
                onClose();
              }}
              activeOpacity={0.7}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.color + '20' }]}>
                <Text style={styles.actionEmoji}>{action.icon}</Text>
              </View>
              <View style={styles.actionText}>
                <Text style={styles.actionTitle}>{action.title}</Text>
                <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  menu: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 320,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  menuTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 20,
    textAlign: 'center',
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginBottom: 8,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionEmoji: {
    fontSize: 20,
  },
  actionText: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
});