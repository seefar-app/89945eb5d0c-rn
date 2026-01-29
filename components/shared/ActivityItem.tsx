import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format, formatDistanceToNow } from 'date-fns';
import { useTheme } from '@/hooks/useTheme';
import { InventoryLog } from '@/types';
import { Avatar } from '../ui/Avatar';

interface ActivityItemProps {
  log: InventoryLog;
}

export function ActivityItem({ log }: ActivityItemProps) {
  const { colors } = useTheme();
  
  const getActionIcon = (action: InventoryLog['action']) => {
    switch (action) {
      case 'add': return 'add-circle';
      case 'remove': return 'remove-circle';
      case 'adjust': return 'sync';
      case 'scan': return 'qr-code';
      default: return 'ellipse';
    }
  };
  
  const getActionColor = (action: InventoryLog['action']) => {
    switch (action) {
      case 'add': return colors.success;
      case 'remove': return colors.error;
      case 'adjust': return colors.info;
      case 'scan': return colors.primary;
      default: return colors.textMuted;
    }
  };
  
  const getActionText = (log: InventoryLog) => {
    switch (log.action) {
      case 'add': return `Added ${log.quantity} units`;
      case 'remove': return `Removed ${log.quantity} units`;
      case 'adjust': return `Adjusted quantity to ${log.newQty}`;
      case 'scan': return `Scanned ${log.quantity} units`;
      default: return 'Updated inventory';
    }
  };
  
  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <View style={[
        styles.iconContainer, 
        { backgroundColor: getActionColor(log.action) + '20' }
      ]}>
        <Ionicons 
          name={getActionIcon(log.action)} 
          size={20} 
          color={getActionColor(log.action)} 
        />
      </View>
      <View style={styles.content}>
        <Text style={[styles.productName, { color: colors.text }]} numberOfLines={1}>
          {log.productName}
        </Text>
        <Text style={[styles.action, { color: colors.textSecondary }]}>
          {getActionText(log)}
        </Text>
        <View style={styles.meta}>
          <Avatar name={log.scannedByName} size="sm" />
          <Text style={[styles.user, { color: colors.textMuted }]}>
            {log.scannedByName}
          </Text>
          <Text style={[styles.time, { color: colors.textMuted }]}>
            • {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 16,
    marginBottom: 8,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    marginLeft: 12,
  },
  productName: {
    fontSize: 15,
    fontWeight: '600',
  },
  action: {
    fontSize: 13,
    marginTop: 2,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  user: {
    fontSize: 12,
    marginLeft: 6,
  },
  time: {
    fontSize: 12,
    marginLeft: 4,
  },
});